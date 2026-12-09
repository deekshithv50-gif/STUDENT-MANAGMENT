import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Download, Save } from 'lucide-react';
import { api } from '../lib/api.ts';
import type {
  AttendanceRecord,
  AttendanceStatus,
  ClassSection,
  Course,
  Student,
  UserRole,
} from '../types.ts';

interface AttendanceManagementProps {
  students: Student[];
  classes: ClassSection[];
  courses: Course[];
  attendance: AttendanceRecord[];
  userRole: UserRole;
  onRefresh: () => Promise<void>;
}

export const AttendanceManagement: React.FC<AttendanceManagementProps> = ({
  students,
  classes,
  attendance,
  userRole,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<'daily' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState('2026-12-09');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [draftMap, setDraftMap] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const canMark = userRole === 'admin' || userRole === 'teacher';

  const rosterStudents = useMemo(() => {
    return students.filter((s) => !selectedClassId || s.classId === selectedClassId);
  }, [students, selectedClassId]);

  useEffect(() => {
    const next: Record<string, { status: AttendanceStatus; remarks: string }> = {};
    for (const s of rosterStudents) {
      const existing = attendance.find((a) => a.studentId === s.id && a.date === selectedDate);
      next[s.id] = {
        status: existing?.status ?? 'Present',
        remarks: existing?.remarks ?? '',
      };
    }
    setDraftMap(next);
  }, [rosterStudents, attendance, selectedDate]);

  const dailySummary = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const s of rosterStudents) {
      const st = draftMap[s.id]?.status ?? 'Present';
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else late += 1;
    }
    const total = Math.max(1, rosterStudents.length);
    const pct = Math.round(((present + late) / total) * 100);
    return { present, absent, late, pct };
  }, [rosterStudents, draftMap]);

  const monthlyReport = useMemo(() => {
    const monthRecords = attendance.filter((a) => a.date.startsWith(selectedMonth));
    return rosterStudents.map((s) => {
      const recs = monthRecords.filter((a) => a.studentId === s.id);
      const present = recs.filter((r) => r.status === 'Present').length;
      const late = recs.filter((r) => r.status === 'Late').length;
      const absent = recs.filter((r) => r.status === 'Absent').length;
      const total = recs.length;
      const percentage = total > 0 ? Number((((present + late) / total) * 100).toFixed(1)) : 100;
      return { student: s, present, late, absent, total, percentage };
    });
  }, [attendance, rosterStudents, selectedMonth]);

  function markAllPresent() {
    setDraftMap((prev) => {
      const copy = { ...prev };
      for (const s of rosterStudents) {
        copy[s.id] = { status: 'Present', remarks: copy[s.id]?.remarks ?? '' };
      }
      return copy;
    });
  }

  async function handleSaveAttendance() {
    setSaving(true);
    setFeedback('');
    try {
      const entries = rosterStudents.map((s) => ({
        studentId: s.id,
        status: draftMap[s.id]?.status ?? 'Present',
        remarks: draftMap[s.id]?.remarks ?? '',
      }));
      await api.saveBulkAttendance({
        date: selectedDate,
        classId: selectedClassId || undefined,
        entries,
      });
      await onRefresh();
      setFeedback(`Attendance saved for ${entries.length} students on ${selectedDate}.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  }

  function exportMonthlyCsv() {
    const rows = [
      ['Student Code', 'Full Name', 'Month', 'Present', 'Late', 'Absent', 'Total Sessions', 'Attendance %'],
      ...monthlyReport.map((r) => [
        r.student.studentCode,
        r.student.fullName,
        selectedMonth,
        String(r.present),
        String(r.late),
        String(r.absent),
        String(r.total),
        `${r.percentage}%`,
      ]),
    ];
    const csv = rows.map((row) => row.map((v) => `"${v.replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-report-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation & Filters */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubTab('daily')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'daily' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Daily Attendance
          </button>
          <button
            type="button"
            onClick={() => setSubTab('monthly')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'monthly' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly Reports
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            aria-label="Select class section"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Class Sections</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {subTab === 'daily' ? (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
            />
          ) : (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
            />
          )}
        </div>
      </div>

      {subTab === 'daily' ? (
        <>
          {/* Daily Summary & Controls */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-blue-700" />
                <span className="text-slate-500">Attendance Rate:</span>
                <span className="font-mono font-bold text-blue-700 text-sm tabular-nums">{dailySummary.pct}%</span>
              </div>
              <div className="text-slate-600 font-mono tabular-nums">
                Present: <strong className="text-emerald-700">{dailySummary.present}</strong> · Late:{' '}
                <strong className="text-amber-700">{dailySummary.late}</strong> · Absent:{' '}
                <strong className="text-red-700">{dailySummary.absent}</strong>
              </div>
            </div>

            {canMark && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={markAllPresent}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Mark All Present</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAttendance}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
                </button>
              </div>
            )}
          </div>

          {feedback && (
            <div className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-blue-900">
              {feedback}
            </div>
          )}

          {/* Daily Roster Table */}
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rosterStudents.map((s) => {
                    const entry = draftMap[s.id] ?? { status: 'Present' as AttendanceStatus, remarks: '' };
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">{s.studentCode}</td>
                        <td className="py-3 px-4 font-medium text-slate-900">{s.fullName}</td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                            {(['Present', 'Late', 'Absent'] as AttendanceStatus[]).map((st) => {
                              const active = entry.status === st;
                              const activeStyle =
                                st === 'Present'
                                  ? 'bg-emerald-600 text-white'
                                  : st === 'Late'
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-red-600 text-white';
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={!canMark}
                                  onClick={() =>
                                    setDraftMap((prev) => ({
                                      ...prev,
                                      [s.id]: { ...entry, status: st },
                                    }))
                                  }
                                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    active ? activeStyle : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            disabled={!canMark}
                            value={entry.remarks}
                            onChange={(e) =>
                              setDraftMap((prev) => ({
                                ...prev,
                                [s.id]: { ...entry, remarks: e.target.value },
                              }))
                            }
                            placeholder="Optional note..."
                            className="w-full max-w-xs px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Monthly Report */
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900">
                Monthly Attendance Report · {selectedMonth}
              </h3>
              <p className="text-xs text-slate-500">Aggregated presence percentages across all logged sessions</p>
            </div>
            <button
              type="button"
              onClick={exportMonthlyCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4 text-right">Present</th>
                  <th className="py-3 px-4 text-right">Late</th>
                  <th className="py-3 px-4 text-right">Absent</th>
                  <th className="py-3 px-4 text-right">Sessions</th>
                  <th className="py-3 px-4 text-right">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyReport.map((row) => (
                  <tr key={row.student.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700">
                      {row.student.studentCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.student.fullName}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">{row.present}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700">{row.late}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700">{row.absent}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">{row.total}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      <span className={row.percentage < 75 ? 'text-red-700' : 'text-blue-700'}>
                        {row.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
