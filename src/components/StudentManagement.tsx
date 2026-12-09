import React, { useMemo, useState } from 'react';
import { CreditCard, Edit2, Eye, Plus, Search, Trash2, X, Printer } from 'lucide-react';
import { api } from '../lib/api.ts';
import studentAvatarImg from '../assets/images/avatar_student_portrait_1796803486852.jpg';
import type {
  AttendanceRecord,
  ClassSection,
  Course,
  FeeRecord,
  MarkEntry,
  Student,
  UserRole,
} from '../types.ts';

interface StudentManagementProps {
  students: Student[];
  courses: Course[];
  classes: ClassSection[];
  attendance: AttendanceRecord[];
  marks: MarkEntry[];
  fees: FeeRecord[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: Partial<Student> = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '2005-05-15',
  gender: 'Female',
  courseId: '',
  classId: '',
  enrollmentDate: '2026-09-01',
  guardianName: '',
  guardianPhone: '',
  address: '',
  status: 'Active',
};

export const StudentManagement: React.FC<StudentManagementProps> = ({
  students,
  courses,
  classes,
  attendance,
  marks,
  fees,
  userRole,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formState, setFormState] = useState<Partial<Student>>(EMPTY_FORM);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [idCardStudent, setIdCardStudent] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canEdit = userRole === 'admin' || userRole === 'teacher';
  const canDelete = userRole === 'admin';

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const filteredStudents = useMemo(() => {
    const q = search.toLowerCase().trim();
    return students.filter((s) => {
      const matchesQ =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesCourse = !courseFilter || s.courseId === courseFilter;
      const matchesStatus = !statusFilter || s.status === statusFilter;
      return matchesQ && matchesCourse && matchesStatus;
    });
  }, [students, search, courseFilter, statusFilter]);

  function openCreate() {
    setEditingStudent(null);
    const defaultCourseId = courses[0]?.id ?? '';
    const defaultClassId = classes.find((c) => c.courseId === defaultCourseId)?.id ?? classes[0]?.id ?? '';
    setFormState({ ...EMPTY_FORM, courseId: defaultCourseId, classId: defaultClassId });
    setError('');
    setFormOpen(true);
  }

  function openEdit(student: Student) {
    setEditingStudent(student);
    setFormState({ ...student });
    setError('');
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingStudent) {
        await api.updateStudent(editingStudent.id, formState);
      } else {
        await api.createStudent(formState);
      }
      await onRefresh();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save student record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setSaving(true);
    try {
      await api.deleteStudent(id);
      setConfirmDeleteId(null);
      if (profileStudent?.id === id) setProfileStudent(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete student.');
    } finally {
      setSaving(false);
    }
  }

  function getStudentMetrics(studentId: string) {
    const att = attendance.filter((a) => a.studentId === studentId);
    const present = att.filter((a) => a.status === 'Present' || a.status === 'Late').length;
    const attPct = att.length > 0 ? Math.round((present / att.length) * 100) : 100;
    const studentMarks = marks.filter((m) => m.studentId === studentId);
    const fee = fees.find((f) => f.studentId === studentId);
    return { attPct, attTotal: att.length, studentMarks, fee };
  }

  return (
    <div className="space-y-5">
      {error && !formOpen && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}
      {/* Search, Filter & Add Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, student ID, or email..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            aria-label="Filter by course"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Graduated">Graduated</option>
          </select>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        )}
      </div>

      {/* Students Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Course &amp; Class</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                    No student records match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const course = courseMap.get(s.courseId);
                  const cls = classMap.get(s.classId);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">
                        {s.studentCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{s.fullName}</div>
                        <div className="text-xs text-slate-500">{s.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-medium">{course?.code ?? '—'}</div>
                        <div className="text-xs text-slate-500">{cls?.name ?? 'Unassigned'}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 font-mono tabular-nums">{s.phone}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            s.status === 'Active'
                              ? 'text-emerald-700'
                              : s.status === 'On Leave'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setProfileStudent(s)}
                            title="View Profile"
                            className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIdCardStudent(s)}
                            title="Generate Student ID Card"
                            className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4" />
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => openEdit(s)}
                              title="Edit Student"
                              className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete &&
                            (confirmDeleteId === s.id ? (
                              <button
                                type="button"
                                onClick={() => handleDelete(s.id)}
                                className="px-2 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(s.id)}
                                title="Delete Student"
                                className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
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

      {/* Add / Edit Student Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">
                {editingStudent ? `Edit Student · ${editingStudent.studentCode}` : 'Enroll New Student'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700 border border-red-200">{error}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={formState.fullName ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={formState.email ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={formState.phone ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formState.dateOfBirth ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, dateOfBirth: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
                  <select
                    value={formState.gender ?? 'Female'}
                    onChange={(e) => setFormState((p) => ({ ...p, gender: e.target.value as Student['gender'] }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course *</label>
                  <select
                    required
                    value={formState.courseId ?? ''}
                    onChange={(e) => {
                      const nextCourseId = e.target.value;
                      const matchingClass = classes.find((c) => c.courseId === nextCourseId)?.id ?? '';
                      setFormState((p) => ({ ...p, courseId: nextCourseId, classId: matchingClass }));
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">Class Section</label>
                  <select
                    value={formState.classId ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, classId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={formState.status ?? 'Active'}
                    onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value as Student['status'] }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={formState.guardianName ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, guardianName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Guardian Phone</label>
                  <input
                    type="text"
                    value={formState.guardianPhone ?? ''}
                    onChange={(e) => setFormState((p) => ({ ...p, guardianPhone: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address</label>
                <input
                  type="text"
                  value={formState.address ?? ''}
                  onChange={(e) => setFormState((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingStudent ? 'Update Student' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Profile Drawer / Modal */}
      {profileStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-blue-700 text-white flex items-center justify-between">
              <div>
                <div className="font-mono text-xs text-blue-200">{profileStudent.studentCode}</div>
                <h3 className="font-display font-bold text-lg">{profileStudent.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setProfileStudent(null)}
                className="p-1.5 text-blue-100 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(() => {
              const metrics = getStudentMetrics(profileStudent.id);
              const course = courseMap.get(profileStudent.courseId);
              const cls = classMap.get(profileStudent.classId);
              return (
                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Attendance</div>
                      <div className="font-mono font-bold text-lg text-blue-700 tabular-nums mt-0.5">
                        {metrics.attPct}%
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Latest Grade</div>
                      <div className="font-mono font-bold text-lg text-slate-900 mt-0.5">
                        {metrics.studentMarks[0]?.grade ?? 'N/A'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">Pending Fee</div>
                      <div className="font-mono font-bold text-lg text-amber-700 tabular-nums mt-0.5">
                        ${metrics.fee?.pendingAmount ?? 0}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-slate-200 pt-4">
                    <div>
                      <span className="text-slate-500">Program:</span>{' '}
                      <span className="font-medium text-slate-900">{course?.name ?? '—'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Section:</span>{' '}
                      <span className="font-medium text-slate-900">{cls?.name ?? '—'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Email:</span>{' '}
                      <span className="font-medium text-slate-900">{profileStudent.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Phone:</span>{' '}
                      <span className="font-mono text-slate-900">{profileStudent.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Guardian:</span>{' '}
                      <span className="font-medium text-slate-900">{profileStudent.guardianName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Enrolled:</span>{' '}
                      <span className="font-mono text-slate-900">{profileStudent.enrollmentDate}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500">Address:</span>{' '}
                      <span className="font-medium text-slate-900">{profileStudent.address}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIdCardStudent(profileStudent);
                        setProfileStudent(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Generate ID Card</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Printable Student ID Card Modal */}
      {idCardStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="no-print px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-semibold text-slate-700">Official Student ID Card</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIdCardStudent(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="rounded-xl border-2 border-blue-800 overflow-hidden bg-white">
                <div className="bg-blue-800 text-white px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-display font-bold text-sm">Student Management System</div>
                    <div className="text-[11px] text-blue-200">Official Academic Identity Card</div>
                  </div>
                  <div className="font-mono text-xs font-semibold">2026–2027</div>
                </div>

                <div className="p-5 flex items-center gap-4">
                  <div className="w-20 h-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                    <img
                      src={studentAvatarImg}
                      alt={idCardStudent.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold text-blue-700">{idCardStudent.studentCode}</div>
                    <div className="font-display font-bold text-lg text-slate-900 truncate">
                      {idCardStudent.fullName}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {courseMap.get(idCardStudent.courseId)?.name ?? 'Enrolled Program'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {classMap.get(idCardStudent.classId)?.name ?? ''}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400">DOB:</span>{' '}
                    <span className="font-mono font-medium text-slate-800">{idCardStudent.dateOfBirth}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Issued:</span>{' '}
                    <span className="font-mono font-medium text-slate-800">{idCardStudent.enrollmentDate}</span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-widest text-slate-500">
                      ID-VERIFY · {idCardStudent.studentCode}
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700">{idCardStudent.status}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
