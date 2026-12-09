import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Layers,
  Users,
} from 'lucide-react';
import type { DashboardSummary } from '../types.ts';

export type DashboardTab =
  | 'overview'
  | 'students'
  | 'attendance'
  | 'examinations'
  | 'teachers'
  | 'fees'
  | 'courses'
  | 'xampp';

interface DashboardOverviewProps {
  data: DashboardSummary | null;
  loading: boolean;
  onNavigate: (tab: DashboardTab) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ data, loading, onNavigate }) => {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 rounded-xl bg-white border border-slate-200 animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-xl bg-white border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Students',
      value: data.totals.students,
      sub: 'Enrolled across active terms',
      icon: Users,
      target: 'students' as DashboardTab,
    },
    {
      label: 'Total Teachers',
      value: data.totals.teachers,
      sub: 'Active faculty members',
      icon: GraduationCap,
      target: 'teachers' as DashboardTab,
    },
    {
      label: 'Total Courses',
      value: data.totals.courses,
      sub: 'Degree & diploma tracks',
      icon: BookOpen,
      target: 'courses' as DashboardTab,
    },
    {
      label: 'Total Classes',
      value: data.totals.classes,
      sub: 'Scheduled class sections',
      icon: Layers,
      target: 'courses' as DashboardTab,
    },
  ];

  const activeTrend =
    data.attendanceTrend.find((d) => d.date === hoveredDay) ??
    data.attendanceTrend[data.attendanceTrend.length - 1];

  const maxGradeCount = Math.max(1, ...data.performanceDistribution.map((g) => g.count));

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="text-left p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-colors group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                <Icon className="w-4 h-4 text-blue-700" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{kpi.value}</span>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-700 opacity-80 group-hover:opacity-100">
                  Manage
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Financial & Attendance Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-blue-700 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-blue-100">Overall Attendance Rate</span>
            <CalendarCheck className="w-4 h-4 text-blue-200" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums">
            {data.totals.overallAttendancePct}%
          </div>
          <p className="mt-1 text-xs text-blue-100">Cumulative present &amp; late ratio across logged sessions</p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Tuition &amp; Fees Collected</div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            ${data.totals.feesCollected.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500">Verified payments recorded in ledger</p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Pending Fee Balance</div>
          <div className="mt-2 font-mono text-3xl font-bold text-amber-700 tabular-nums">
            ${data.totals.feesPending.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500">Outstanding tuition &amp; exam dues</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Overview Chart */}
        <div className="lg:col-span-7 p-6 rounded-xl bg-white border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900">Attendance Overview</h3>
              <p className="text-xs text-slate-500">Daily student presence rate across recent class sessions</p>
            </div>
            {activeTrend && (
              <div className="text-xs text-slate-600 font-mono tabular-nums">
                {activeTrend.label}: <span className="font-semibold text-blue-700">{activeTrend.rate}%</span> (
                {activeTrend.present}P / {activeTrend.late}L / {activeTrend.absent}A)
              </div>
            )}
          </div>

          {data.attendanceTrend.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-slate-500">
              No attendance records logged yet.
            </div>
          ) : (
            <div className="mt-6">
              <div className="h-52 flex items-end gap-3 sm:gap-5 px-2">
                {data.attendanceTrend.map((day) => {
                  const isActive = activeTrend?.date === day.date;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day.date)}
                      onFocus={() => setHoveredDay(day.date)}
                      onClick={() => onNavigate('attendance')}
                      className="flex-1 flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                    >
                      <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">{day.rate}%</span>
                      <div className="w-full max-w-[44px] h-36 bg-slate-100 rounded-md flex items-end overflow-hidden p-0.5">
                        <div
                          className={`w-full rounded-xs transition-all duration-200 ${
                            isActive ? 'bg-blue-700' : 'bg-blue-500 group-hover:bg-blue-700'
                          }`}
                          style={{ height: `${Math.max(8, day.rate)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 whitespace-nowrap">{day.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Student Performance Distribution Chart */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900">Student Performance</h3>
              <p className="text-xs text-slate-500">Examination grade distribution</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('examinations')}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              View Marks
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {data.performanceDistribution.map((row) => {
              const barPct = Math.round((row.count / maxGradeCount) * 100);
              const barColor =
                row.grade === 'F'
                  ? 'bg-red-500'
                  : row.grade === 'A+' || row.grade === 'A'
                    ? 'bg-blue-700'
                    : 'bg-blue-500';
              return (
                <div key={row.grade} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-2 font-mono font-semibold text-slate-800">{row.grade}</span>
                  <div className="col-span-7 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${row.count > 0 ? Math.max(8, barPct) : 0}%` }}
                    />
                  </div>
                  <span className="col-span-3 text-right font-mono text-slate-600 tabular-nums">
                    {row.count} ({row.percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Course Enrollment & Attendance Breakdown Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-base text-slate-900">Program Enrollment &amp; Attendance</h3>
            <p className="text-xs text-slate-500">Student distribution and average presence per course</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Open Student Directory
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Course Code</th>
                <th className="py-3 px-6">Program Title</th>
                <th className="py-3 px-6 text-right">Enrolled Students</th>
                <th className="py-3 px-6 text-right">Avg. Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.courseEnrollment.map((item) => (
                <tr key={item.courseCode} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-mono text-xs font-semibold text-blue-700">{item.courseCode}</td>
                  <td className="py-3 px-6 font-medium text-slate-900">{item.courseName}</td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">{item.students}</td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums font-medium text-slate-900">
                    {item.avgAttendance}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
