import React, { useMemo, useState } from 'react';
import { BookOpen, Edit2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import teacherAvatarImg from '../assets/images/avatar_teacher_portrait_1796803487320.jpg';
import type { Course, Teacher, UserRole } from '../types.ts';

interface TeacherManagementProps {
  teachers: Teacher[];
  courses: Course[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

export const TeacherManagement: React.FC<TeacherManagementProps> = ({
  teachers,
  courses,
  userRole,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [viewing, setViewing] = useState<Teacher | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [qualification, setQualification] = useState('');
  const [subjectsInput, setSubjectsInput] = useState('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'Active' | 'Sabbatical'>('Active');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = userRole === 'admin';
  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const departments = useMemo(() => Array.from(new Set(teachers.map((t) => t.department))), [teachers]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return teachers.filter((t) => {
      const matchesQ =
        !q ||
        t.fullName.toLowerCase().includes(q) ||
        t.employeeCode.toLowerCase().includes(q) ||
        t.assignedSubjects.some((s) => s.toLowerCase().includes(q));
      const matchesDept = !deptFilter || t.department === deptFilter;
      return matchesQ && matchesDept;
    });
  }, [teachers, search, deptFilter]);

  function openCreate() {
    setEditing(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setDepartment(courses[0]?.department ?? 'Computer Science');
    setQualification('');
    setSubjectsInput('');
    setSelectedCourseIds(courses[0] ? [courses[0].id] : []);
    setStatus('Active');
    setError('');
    setModalOpen(true);
  }

  function openEdit(t: Teacher) {
    setEditing(t);
    setFullName(t.fullName);
    setEmail(t.email);
    setPhone(t.phone);
    setDepartment(t.department);
    setQualification(t.qualification);
    setSubjectsInput(t.assignedSubjects.join(', '));
    setSelectedCourseIds(t.courseIds);
    setStatus(t.status);
    setError('');
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const assignedSubjects = subjectsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const payload = {
        fullName,
        email,
        phone,
        department,
        qualification,
        assignedSubjects,
        courseIds: selectedCourseIds,
        status,
      };
      if (editing) {
        await api.updateTeacher(editing.id, payload);
      } else {
        await api.createTeacher(payload);
      }
      await onRefresh();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save teacher profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setSaving(true);
    setError('');
    try {
      await api.deleteTeacher(id);
      if (viewing?.id === id) setViewing(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete teacher.');
    } finally {
      setSaving(false);
    }
  }

  function toggleCourse(courseId: string) {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId],
    );
  }

  return (
    <div className="space-y-5">
      {error && !modalOpen && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}
      {/* Search & Add Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty by name, ID, or subject..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Teacher</span>
          </button>
        )}
      </div>

      {/* Teachers Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Faculty ID</th>
                <th className="py-3 px-4">Teacher</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Subjects</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">{t.employeeCode}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{t.fullName}</div>
                    <div className="text-xs text-slate-500">{t.qualification}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{t.department}</td>
                  <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                    {t.assignedSubjects.length > 0 ? t.assignedSubjects.join(' · ') : 'Unassigned'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold ${
                        t.status === 'Active' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(t)}
                        title="View Teacher Details"
                        className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(t)}
                            title="Edit & Assign Subjects"
                            className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(t.id)}
                            title="Remove Teacher"
                            className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Teacher Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display font-bold text-slate-900">
                {editing ? `Update Faculty · ${editing.employeeCode}` : 'Add New Teacher'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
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
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="Ph.D. Computer Science"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'Active' | 'Sabbatical')}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Sabbatical">Sabbatical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assigned Subjects (comma-separated)
                </label>
                <input
                  type="text"
                  value={subjectsInput}
                  onChange={(e) => setSubjectsInput(e.target.value)}
                  placeholder="Data Structures, Database Systems, Algorithms"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Assigned Courses</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {courses.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCourseIds.includes(c.id)}
                        onChange={() => toggleCourse(c.id)}
                        className="rounded text-blue-700"
                      />
                      <span className="font-medium text-slate-800">
                        {c.code} · {c.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : editing ? 'Update Teacher' : 'Save Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Profile Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-blue-800 text-white flex items-center justify-between">
              <span className="font-mono text-xs text-blue-200">{viewing.employeeCode}</span>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="p-1 text-blue-100 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={teacherAvatarImg}
                  alt={viewing.fullName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">{viewing.fullName}</h3>
                  <p className="text-xs text-slate-600">{viewing.qualification}</p>
                  <p className="text-xs font-medium text-blue-700 mt-0.5">{viewing.department}</p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2 text-xs">
                <div>
                  <span className="text-slate-500">Email:</span>{' '}
                  <span className="font-medium text-slate-900">{viewing.email}</span>
                </div>
                <div>
                  <span className="text-slate-500">Phone:</span>{' '}
                  <span className="font-mono text-slate-900">{viewing.phone}</span>
                </div>
                <div>
                  <span className="text-slate-500">Joining Date:</span>{' '}
                  <span className="font-mono text-slate-900">{viewing.joiningDate}</span>
                </div>
                <div className="pt-2">
                  <div className="text-slate-500 mb-1 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                    <span>Assigned Subjects:</span>
                  </div>
                  <p className="font-medium text-slate-900">{viewing.assignedSubjects.join(' · ')}</p>
                </div>
                <div>
                  <div className="text-slate-500 mb-1">Courses Taught:</div>
                  <p className="font-medium text-slate-900">
                    {viewing.courseIds.map((id) => courseMap.get(id)?.name ?? id).join(' · ') || 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
