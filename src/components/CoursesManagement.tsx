import React, { useMemo, useState } from 'react';
import { BookOpen, Layers, Plus, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { ClassSection, Course, Teacher, UserRole } from '../types.ts';

interface CoursesManagementProps {
  courses: Course[];
  classes: ClassSection[];
  teachers: Teacher[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

export const CoursesManagement: React.FC<CoursesManagementProps> = ({
  courses,
  classes,
  teachers,
  userRole,
  onRefresh,
}) => {
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Course form
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [annualFee, setAnnualFee] = useState(4500);
  const [subjectsCsv, setSubjectsCsv] = useState('');

  // Class form
  const [className, setClassName] = useState('');
  const [classCourseId, setClassCourseId] = useState(courses[0]?.id ?? '');
  const [semester, setSemester] = useState(1);
  const [room, setRoom] = useState('');
  const [advisorTeacherId, setAdvisorTeacherId] = useState(teachers[0]?.id ?? '');

  const isAdmin = userRole === 'admin';
  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const teacherMap = useMemo(() => new Map(teachers.map((t) => [t.id, t])), [teachers]);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.createCourse({
        code,
        name,
        department,
        annualFee,
        subjects: subjectsCsv
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await onRefresh();
      setCourseModalOpen(false);
      setCode('');
      setName('');
      setDepartment('');
      setSubjectsCsv('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create course.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.createClass({
        name: className,
        courseId: classCourseId,
        semester,
        room,
        advisorTeacherId,
      });
      await onRefresh();
      setClassModalOpen(false);
      setClassName('');
      setRoom('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create class section.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}
      {/* Courses Section */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-700" />
            <h3 className="font-display font-semibold text-base text-slate-900">Academic Courses</h3>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setCourseModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
          {courses.map((c) => (
            <div key={c.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-700">{c.code}</span>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  ${c.annualFee.toLocaleString()}/yr
                </span>
              </div>
              <h4 className="font-display font-semibold text-base text-slate-900 mt-1">{c.name}</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {c.department} · {c.durationSemesters} Semesters · {c.credits} Credits
              </p>
              <div className="mt-3 pt-3 border-t border-slate-200 text-xs text-slate-600">
                Subjects: {c.subjects.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Classes Section */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-700" />
            <h3 className="font-display font-semibold text-base text-slate-900">Class Sections</h3>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setClassCourseId(courses[0]?.id ?? '');
                setAdvisorTeacherId(teachers[0]?.id ?? '');
                setClassModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Class Section</span>
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Class Name</th>
                <th className="py-3 px-6">Course</th>
                <th className="py-3 px-6">Semester</th>
                <th className="py-3 px-6">Room</th>
                <th className="py-3 px-6">Class Advisor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((cls) => (
                <tr key={cls.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-medium text-slate-900">{cls.name}</td>
                  <td className="py-3 px-6 text-xs text-slate-600">{courseMap.get(cls.courseId)?.name ?? '—'}</td>
                  <td className="py-3 px-6 font-mono text-xs text-slate-700">Sem {cls.semester}</td>
                  <td className="py-3 px-6 text-xs text-slate-700">{cls.room}</td>
                  <td className="py-3 px-6 text-xs text-slate-700">
                    {teacherMap.get(cls.advisorTeacherId)?.fullName ?? 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Course Modal */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">Add Academic Course</h3>
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course Code *</label>
                  <input
                    required
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="BSc-AI"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Annual Fee ($)</label>
                  <input
                    required
                    type="number"
                    value={annualFee}
                    onChange={(e) => setAnnualFee(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Program Name *</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="B.Sc. Artificial Intelligence"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
                <input
                  required
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subjects (comma-separated)</label>
                <input
                  required
                  type="text"
                  value={subjectsCsv}
                  onChange={(e) => setSubjectsCsv(e.target.value)}
                  placeholder="Neural Networks, Linear Algebra, Ethics in AI"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCourseModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {classModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">Add Class Section</h3>
              <button
                type="button"
                onClick={() => setClassModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateClass} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Section Name *</label>
                <input
                  required
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="CS Semester 1 - Sec B"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Course</label>
                <select
                  value={classCourseId}
                  onChange={(e) => setClassCourseId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={8}
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Room *</label>
                  <input
                    required
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="Hall 108"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Faculty Advisor</label>
                <select
                  value={advisorTeacherId}
                  onChange={(e) => setAdvisorTeacherId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setClassModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
