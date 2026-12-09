import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  Code2,
  CreditCard,
  GraduationCap,
  Users,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import type { PublicOverviewResponse } from '../lib/api.ts';
import heroCampusImg from '../assets/images/hero_campus_learning_1796803484078.jpg';
import aboutOfficeImg from '../assets/images/about_academic_office_1796803485874.jpg';

interface HomePageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenXamppKit: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenAuth, onOpenXamppKit }) => {
  const [overview, setOverview] = useState<PublicOverviewResponse | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [aboutImgFailed, setAboutImgFailed] = useState(false);

  useEffect(() => {
    api
      .getPublicOverview()
      .then(setOverview)
      .catch(() => {});
  }, []);

  const features = [
    {
      num: '01',
      title: 'Student Registry & Digital ID Cards',
      description:
        'Maintain verified enrollment profiles, course assignments, guardian contacts, live search filters, and printable institutional student ID cards.',
      icon: Users,
      span: 'lg:col-span-2',
    },
    {
      num: '02',
      title: 'Daily & Monthly Attendance',
      description:
        'Record daily present, absent, and late status by class section with real-time attendance percentages and monthly summary exports.',
      icon: CalendarCheck,
      span: 'lg:col-span-1',
    },
    {
      num: '03',
      title: 'Examinations & Automated Grading',
      description:
        'Schedule term assessments, enter subject marks, and automatically compute totals, percentages, letter grades, and pass/fail results.',
      icon: Award,
      span: 'lg:col-span-1',
    },
    {
      num: '04',
      title: 'Faculty & Subject Allocation',
      description:
        'Manage teacher profiles, academic qualifications, departmental roles, and assigned subjects across degree programs.',
      icon: BookOpen,
      span: 'lg:col-span-1',
    },
    {
      num: '05',
      title: 'Tuition Fees & Official Receipts',
      description:
        'Track annual tuition, exam, and library fees, log installment payments, monitor pending balances, and issue printable receipts.',
      icon: CreditCard,
      span: 'lg:col-span-1',
    },
    {
      num: '06',
      title: 'Complete PHP, MySQL & XAMPP Source Kit',
      description:
        'Inspect and download the normalized 8-table MySQL schema, PDO database connector, PHP authentication endpoints, and step-by-step XAMPP setup guide.',
      icon: Code2,
      span: 'lg:col-span-2',
      actionLabel: 'Browse SQL & PHP Files',
      onAction: onOpenXamppKit,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-blue-900 font-display whitespace-nowrap shrink-0"
          >
            Student Management System
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#top" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#about" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <a href="#features" className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <button
              type="button"
              onClick={onOpenXamppKit}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              SQL &amp; PHP Kit
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Welcome / Hero Section */}
        <section className="bg-linear-to-b from-blue-50/70 via-white to-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
            <div className="grid lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="text-xs font-medium text-blue-700 mb-3 tracking-wide">
                  Academic Operations Platform · {overview?.academicYear ?? '2026–2027'} Term
                </div>
                <h1
                  className="font-display font-bold text-slate-950 tracking-tight leading-[1.1]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                >
                  Unified academic administration for modern campuses.
                </h1>
                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                  Manage student admissions, daily classroom attendance, examination grading, faculty course
                  allocations, and tuition fee receipts from one responsive blue-and-white institutional portal.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Login to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-blue-800 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Register Account</span>
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>{overview?.coursesCount ?? 4} Active Degree Programs</span>
                  <span aria-hidden="true">·</span>
                  <span>{overview?.classesCount ?? 5} Class Sections</span>
                  <span aria-hidden="true">·</span>
                  <span>Printable ID Cards &amp; Fee Receipts</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-blue-950">
                  {!heroImgFailed ? (
                    <img
                      src={heroCampusImg}
                      alt="University students collaborating inside a bright blue and white campus atrium"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white bg-linear-to-br from-blue-900 to-slate-900">
                      <GraduationCap className="w-12 h-12 text-blue-300 mb-3" />
                      <p className="font-display font-semibold text-lg">Student Management System</p>
                      <p className="text-xs text-blue-200 mt-1">Academic Administration &amp; Analytics</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Column Capability Strip below hero */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-medium text-blue-700 mb-1">01. Student Registry</div>
                <div className="font-display font-semibold text-slate-900 text-base">Profiles &amp; ID Cards</div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Add, search, update, and issue formatted institutional ID cards in seconds.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-medium text-blue-700 mb-1">02. Attendance Logs</div>
                <div className="font-display font-semibold text-slate-900 text-base">Daily &amp; Monthly</div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Mark daily class rosters and inspect live attendance percentages per student.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-medium text-blue-700 mb-1">03. Exam Grading</div>
                <div className="font-display font-semibold text-slate-900 text-base">Marks &amp; Results</div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Automatic total calculation, percentage scoring, and grade transcripts.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="text-xs font-medium text-blue-700 mb-1">04. Fee Accounting</div>
                <div className="font-display font-semibold text-slate-900 text-base">Payments &amp; Receipts</div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Monitor paid vs. pending tuition balances with itemized receipt history.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* About the System */}
        <section id="about" className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white aspect-[4/3]">
                {!aboutImgFailed ? (
                  <img
                    src={aboutOfficeImg}
                    alt="Faculty and academic administration office with organized records"
                    referrerPolicy="no-referrer"
                    onError={() => setAboutImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-blue-50 text-blue-900">
                    <BookOpen className="w-10 h-10 mb-2" />
                    <span className="font-display font-semibold">Academic Administration</span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">About the System</p>
              <h2
                className="font-display font-bold text-slate-900 tracking-tight"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', textWrap: 'balance' }}
              >
                Built to replace fragmented spreadsheets with one relational source of truth.
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Educational institutions rely on accurate, timely coordination between admissions officers, classroom
                faculty, examination controllers, and finance staff. The Student Management System centralizes every
                record across eight interconnected data tables—Students, Teachers, Courses, Attendance, Examinations,
                Marks, Fees, and Users.
              </p>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Administrators can inspect enrollment totals and attendance trends at a glance, faculty can submit
                daily roll calls and subject marks, and students receive clear transcripts and itemized fee receipts.
              </p>

              <div className="mt-8 grid sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
                <div>
                  <div className="font-mono font-semibold text-2xl text-blue-700 tabular-nums">8 Tables</div>
                  <div className="text-xs text-slate-600 mt-1">Normalized relational schema</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-2xl text-blue-700 tabular-nums">6 Modules</div>
                  <div className="text-xs text-slate-600 mt-1">End-to-end academic workflows</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-2xl text-blue-700 tabular-nums">XAMPP Ready</div>
                  <div className="text-xs text-slate-600 mt-1">Includes PHP &amp; MySQL source kit</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features and Services Bento Grid */}
        <section id="features" className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-blue-700 tracking-wide mb-2">Features &amp; Services</p>
              <h2
                className="font-display font-bold text-slate-900 tracking-tight"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', textWrap: 'balance' }}
              >
                Every core institutional workflow, ready out of the box.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.num}
                    className={`${feat.span} p-6 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition-colors flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-xs font-semibold text-blue-700">{feat.num}.</span>
                        <Icon className="w-5 h-5 text-blue-700" />
                      </div>
                      <h3 className="font-display font-semibold text-lg text-slate-900">{feat.title}</h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                    </div>
                    {feat.onAction && (
                      <div className="mt-5 pt-4 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={feat.onAction}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                        >
                          <span>{feat.actionLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display font-bold text-white text-base">Student Management System</div>
            <p className="text-xs text-slate-400 mt-1">
              Academic records, attendance, examinations, faculty, and tuition administration.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300">
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <button
              type="button"
              onClick={onOpenXamppKit}
              className="hover:text-white transition-colors cursor-pointer"
            >
              PHP &amp; MySQL Kit
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="text-blue-300 hover:text-white font-semibold transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
