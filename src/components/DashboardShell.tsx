import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Code2,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { api, setAuthToken } from '../lib/api.ts';
import type {
  AttendanceRecord,
  ClassSection,
  Course,
  DashboardSummary,
  Examination,
  FeeRecord,
  MarkEntry,
  PublicUser,
  Student,
  Teacher,
} from '../types.ts';
import { AttendanceManagement } from './AttendanceManagement.tsx';
import { CoursesManagement } from './CoursesManagement.tsx';
import { DashboardOverview } from './DashboardOverview.tsx';
import type { DashboardTab } from './DashboardOverview.tsx';
import { ExaminationManagement } from './ExaminationManagement.tsx';
import { FeesManagement } from './FeesManagement.tsx';
import { PhpXamppKitView } from './PhpXamppKitView.tsx';
import { StudentManagement } from './StudentManagement.tsx';
import { TeacherManagement } from './TeacherManagement.tsx';

interface DashboardShellProps {
  user: PublicUser;
  onLoggedOut: () => void;
}

const NAV_ITEMS: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'examinations', label: 'Examinations', icon: Award },
  { id: 'teachers', label: 'Teachers', icon: GraduationCap },
  { id: 'fees', label: 'Fees & Receipts', icon: CreditCard },
  { id: 'courses', label: 'Courses & Classes', icon: BookOpen },
  { id: 'xampp', label: 'PHP & MySQL Kit', icon: Code2 },
];

export const DashboardShell: React.FC<DashboardShellProps> = ({ user, onLoggedOut }) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [marks, setMarks] = useState<MarkEntry[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);

  const loadAllData = useCallback(async () => {
    setError('');
    try {
      const [dashRes, stuRes, tchRes, crsRes, attRes, exmRes, feeRes] = await Promise.all([
        api.getDashboard(),
        api.getStudents(),
        api.getTeachers(),
        api.getCoursesAndClasses(),
        api.getAttendance(),
        api.getExaminations(),
        api.getFees(),
      ]);
      setDashboard(dashRes);
      setStudents(stuRes);
      setTeachers(tchRes);
      setCourses(crsRes.courses);
      setClasses(crsRes.classes);
      setAttendance(attRes);
      setExaminations(exmRes.examinations);
      setMarks(exmRes.marks);
      setFees(feeRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load academic records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // ignore network error on logout
    }
    setAuthToken(null);
    onLoggedOut();
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-blue-950 text-slate-100 border-r border-blue-900">
        <div className="h-16 px-6 flex items-center border-b border-blue-900">
          <span className="font-display font-bold text-base text-white tracking-tight truncate">
            Student Management System
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-blue-200 hover:bg-blue-900/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-900">
          <div className="px-2 mb-3">
            <div className="text-sm font-semibold text-white truncate">{user.fullName}</div>
            <div className="text-xs text-blue-300 capitalize">{user.role} Account</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-blue-100 bg-blue-900/80 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-blue-950 text-white flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-blue-900">
              <span className="font-display font-bold text-sm">SMS Portal</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-blue-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg ${
                      active ? 'bg-blue-700 text-white' : 'text-blue-200 hover:bg-blue-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-blue-900">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-800 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              Portal / <span className="font-semibold text-slate-900">{activeNav?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-semibold text-slate-900">{user.fullName}</div>
              <div className="text-[11px] text-slate-500 capitalize">{user.role}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {activeTab === 'overview' && (
            <DashboardOverview data={dashboard} loading={loading} onNavigate={setActiveTab} />
          )}

          {activeTab === 'students' && (
            <StudentManagement
              students={students}
              courses={courses}
              classes={classes}
              attendance={attendance}
              marks={marks}
              fees={fees}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceManagement
              students={students}
              classes={classes}
              courses={courses}
              attendance={attendance}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'examinations' && (
            <ExaminationManagement
              examinations={examinations}
              marks={marks}
              students={students}
              courses={courses}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'teachers' && (
            <TeacherManagement
              teachers={teachers}
              courses={courses}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'fees' && (
            <FeesManagement
              fees={fees}
              students={students}
              courses={courses}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesManagement
              courses={courses}
              classes={classes}
              teachers={teachers}
              userRole={user.role}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'xampp' && <PhpXamppKitView />}
        </main>
      </div>
    </div>
  );
};
