import React, { useMemo, useState } from 'react';
import { Award, Plus, Printer, Save, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { Course, Examination, MarkEntry, Student, UserRole } from '../types.ts';

interface ExaminationManagementProps {
  examinations: Examination[];
  marks: MarkEntry[];
  students: Student[];
  courses: Course[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

export const ExaminationManagement: React.FC<ExaminationManagementProps> = ({
  examinations,
  marks,
  students,
  courses,
  userRole,
  onRefresh,
}) => {
  const [selectedExamId, setSelectedExamId] = useState(examinations[0]?.id ?? '');
  const [newExamOpen, setNewExamOpen] = useState(false);
  const [marksModalStudent, setMarksModalStudent] = useState<Student | null>(null);
  const [reportEntry, setReportEntry] = useState<MarkEntry | null>(null);
  const [subjectScores, setSubjectScores] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // New exam form
  const [examTitle, setExamTitle] = useState('');
  const [examCourseId, setExamCourseId] = useState(courses[0]?.id ?? '');
  const [examSemester, setExamSemester] = useState(3);
  const [examDate, setExamDate] = useState('2026-12-18');
  const [examMaxMarks, setExamMaxMarks] = useState(100);
  const [examSubjectsCsv, setExamSubjectsCsv] = useState('');

  const canManage = userRole === 'admin' || userRole === 'teacher';
  const activeExam = examinations.find((e) => e.id === selectedExamId) ?? examinations[0] ?? null;

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

  const eligibleStudents = useMemo(() => {
    if (!activeExam) return [];
    return students.filter((s) => s.courseId === activeExam.courseId);
  }, [students, activeExam]);

  const examMarksMap = useMemo(() => {
    const m = new Map<string, MarkEntry>();
    if (!activeExam) return m;
    for (const entry of marks) {
      if (entry.examId === activeExam.id) {
        m.set(entry.studentId, entry);
      }
    }
    return m;
  }, [marks, activeExam]);

  function openMarksEntry(student: Student) {
    if (!activeExam) return;
    const existing = examMarksMap.get(student.id);
    const initial: Record<string, number> = {};
    for (const subj of activeExam.subjects) {
      initial[subj] = existing?.subjectMarks[subj] ?? 75;
    }
    setSubjectScores(initial);
    setMarksModalStudent(student);
    setError('');
  }

  const livePreview = useMemo(() => {
    if (!activeExam) return { total: 0, max: 100, pct: 0, grade: 'F', result: 'Fail' };
    let total = 0;
    let passedAll = true;
    const passMark = activeExam.maxMarksPerSubject * 0.4;
    for (const subj of activeExam.subjects) {
      const val = Number(subjectScores[subj] ?? 0);
      total += val;
      if (val < passMark) passedAll = false;
    }
    const max = Math.max(1, activeExam.subjects.length * activeExam.maxMarksPerSubject);
    const pct = Number(((total / max) * 100).toFixed(2));
    let grade = 'F';
    if (!passedAll || pct < 40) grade = 'F';
    else if (pct >= 90) grade = 'A+';
    else if (pct >= 80) grade = 'A';
    else if (pct >= 70) grade = 'B+';
    else if (pct >= 60) grade = 'B';
    else if (pct >= 50) grade = 'C';
    else grade = 'D';
    return { total, max, pct, grade, result: grade === 'F' ? 'Fail' : 'Pass' };
  }, [activeExam, subjectScores]);

  async function handleSaveMarks(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExam || !marksModalStudent) return;
    setSaving(true);
    setError('');
    try {
      await api.saveMarks({
        examId: activeExam.id,
        studentId: marksModalStudent.id,
        subjectMarks: subjectScores,
      });
      await onRefresh();
      setMarksModalStudent(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save marks.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const course = courseMap.get(examCourseId);
      const subjects = examSubjectsCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const created = await api.createExamination({
        title: examTitle,
        courseId: examCourseId,
        semester: examSemester,
        examDate,
        maxMarksPerSubject: examMaxMarks,
        subjects: subjects.length > 0 ? subjects : course?.subjects ?? ['Subject 1', 'Subject 2'],
      });
      await onRefresh();
      setSelectedExamId(created.id);
      setNewExamOpen(false);
      setExamTitle('');
      setExamSubjectsCsv('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create examination.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Examination Selector & Create Button */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <select
            value={activeExam?.id ?? ''}
            onChange={(e) => setSelectedExamId(e.target.value)}
            aria-label="Select examination"
            className="px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-lg bg-white min-w-[260px]"
          >
            {examinations.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({courseMap.get(ex.courseId)?.code ?? ''})
              </option>
            ))}
          </select>

          {activeExam && (
            <div className="text-xs text-slate-500">
              Date: <span className="font-mono text-slate-800">{activeExam.examDate}</span> · Sem{' '}
              <span className="font-mono text-slate-800">{activeExam.semester}</span> ·{' '}
              <span className="font-semibold text-blue-700">{activeExam.status}</span>
            </div>
          )}
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              const firstCourse = courses[0];
              setExamCourseId(firstCourse?.id ?? '');
              setExamSubjectsCsv(firstCourse?.subjects.join(', ') ?? '');
              setNewExamOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Examination</span>
          </button>
        )}
      </div>

      {/* Results & Marks Table */}
      {activeExam && (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-display font-semibold text-base text-slate-900">{activeExam.title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Subjects: {activeExam.subjects.join(' · ')} (Max {activeExam.maxMarksPerSubject} each)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4 text-right">Total Marks</th>
                  <th className="py-3 px-4 text-right">Percentage</th>
                  <th className="py-3 px-4 text-center">Grade</th>
                  <th className="py-3 px-4 text-center">Result</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eligibleStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                      No students enrolled in this course yet.
                    </td>
                  </tr>
                ) : (
                  eligibleStudents.map((stu) => {
                    const entry = examMarksMap.get(stu.id);
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">{stu.studentCode}</td>
                        <td className="py-3 px-4 font-medium text-slate-900">{stu.fullName}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                          {entry ? `${entry.totalMarks} / ${entry.maxTotalMarks}` : 'Pending'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                          {entry ? `${entry.percentage}%` : '—'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-blue-700">
                          {entry?.grade ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {entry ? (
                            <span
                              className={`text-xs font-semibold ${
                                entry.result === 'Pass' ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {entry.result}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Not Graded</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => openMarksEntry(stu)}
                                className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                              >
                                {entry ? 'Edit Marks' : 'Enter Marks'}
                              </button>
                            )}
                            {entry && (
                              <button
                                type="button"
                                onClick={() => setReportEntry(entry)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Marksheet</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enter Marks Modal */}
      {marksModalStudent && activeExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-display font-bold text-slate-900">Enter Subject Marks</h3>
                <p className="text-xs text-slate-500">
                  {marksModalStudent.fullName} · {activeExam.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMarksModalStudent(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMarks} className="p-6 space-y-4">
              {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>}

              <div className="space-y-3">
                {activeExam.subjects.map((subj) => (
                  <div key={subj} className="flex items-center justify-between gap-4">
                    <label className="text-sm font-medium text-slate-800">{subj}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={activeExam.maxMarksPerSubject}
                        required
                        value={subjectScores[subj] ?? 0}
                        onChange={(e) =>
                          setSubjectScores((prev) => ({
                            ...prev,
                            [subj]: Number(e.target.value),
                          }))
                        }
                        className="w-24 px-3 py-1.5 text-sm font-mono text-right border border-slate-300 rounded-lg"
                      />
                      <span className="text-xs font-mono text-slate-500">/ {activeExam.maxMarksPerSubject}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 grid grid-cols-4 gap-2 text-center">
                <div>
                  <div className="text-[11px] text-blue-700">Total</div>
                  <div className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                    {livePreview.total}/{livePreview.max}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-blue-700">Percentage</div>
                  <div className="font-mono font-bold text-sm text-slate-900 tabular-nums">{livePreview.pct}%</div>
                </div>
                <div>
                  <div className="text-[11px] text-blue-700">Grade</div>
                  <div className="font-mono font-bold text-sm text-blue-800">{livePreview.grade}</div>
                </div>
                <div>
                  <div className="text-[11px] text-blue-700">Result</div>
                  <div
                    className={`font-semibold text-sm ${
                      livePreview.result === 'Pass' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {livePreview.result}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setMarksModalStudent(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Marks'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Examination Modal */}
      {newExamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">Create Examination</h3>
              <button
                type="button"
                onClick={() => setNewExamOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateExam} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Examination Title *</label>
                <input
                  required
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Spring Final Examination 2027"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course</label>
                  <select
                    value={examCourseId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setExamCourseId(nextId);
                      const crs = courseMap.get(nextId);
                      if (crs) setExamSubjectsCsv(crs.subjects.join(', '));
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Exam Date</label>
                  <input
                    required
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={examSemester}
                    onChange={(e) => setExamSemester(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Max Marks / Subject</label>
                  <input
                    type="number"
                    min={20}
                    max={200}
                    value={examMaxMarks}
                    onChange={(e) => setExamMaxMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subjects (comma-separated)</label>
                <input
                  required
                  type="text"
                  value={examSubjectsCsv}
                  onChange={(e) => setExamSubjectsCsv(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewExamOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {saving ? 'Creating...' : 'Create Examination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Marksheet Modal */}
      {reportEntry && activeExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="no-print px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-semibold text-slate-700">Official Examination Marksheet</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded-md cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportEntry(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="border-b border-slate-200 pb-4 flex items-start justify-between">
                <div>
                  <div className="font-display font-bold text-lg text-blue-900">Student Management System</div>
                  <div className="text-xs text-slate-500">{activeExam.title}</div>
                </div>
                <div className="text-right font-mono text-xs text-slate-600">{activeExam.examDate}</div>
              </div>
              {(() => {
                const stu = studentMap.get(reportEntry.studentId);
                return (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">Student:</span>{' '}
                      <strong className="text-slate-900">{stu?.fullName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Student ID:</span>{' '}
                      <strong className="font-mono text-blue-700">{stu?.studentCode}</strong>
                    </div>
                  </div>
                );
              })()}
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Subject</th>
                    <th className="py-2 px-3 text-right">Marks Obtained</th>
                    <th className="py-2 px-3 text-right">Max Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(reportEntry.subjectMarks).map(([subj, score]) => (
                    <tr key={subj}>
                      <td className="py-2 px-3 text-slate-800">{subj}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-medium">{score}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500">
                        {activeExam.maxMarksPerSubject}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span>
                  Total:{' '}
                  <strong className="font-mono">
                    {reportEntry.totalMarks}/{reportEntry.maxTotalMarks}
                  </strong>
                </span>
                <span>
                  Percentage: <strong className="font-mono">{reportEntry.percentage}%</strong>
                </span>
                <span>
                  Grade: <strong className="font-mono text-blue-700">{reportEntry.grade}</strong>
                </span>
                <span className={`font-bold ${reportEntry.result === 'Pass' ? 'text-emerald-700' : 'text-red-700'}`}>
                  {reportEntry.result}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
