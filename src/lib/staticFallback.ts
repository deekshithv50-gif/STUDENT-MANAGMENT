import type {
  AttendanceRecord,
  AttendanceStatus,
  ClassSection,
  Course,
  DashboardSummary,
  Examination,
  FeePayment,
  FeeRecord,
  MarkEntry,
  PhpKitFile,
  PublicUser,
  Student,
  Teacher,
  UserRole,
} from '../types.ts';

interface StaticUser extends PublicUser {
  password: string;
}

const coursesData: Course[] = [
  {
    id: 'crs-cs',
    code: 'BSc-CS',
    name: 'B.Sc. Computer Science',
    department: 'Computer Science',
    credits: 120,
    durationSemesters: 6,
    annualFee: 4800,
    subjects: ['Data Structures', 'Database Systems', 'Web Engineering', 'Operating Systems', 'Computer Networks'],
  },
  {
    id: 'crs-ds',
    code: 'BSc-DS',
    name: 'B.Sc. Data Science & Analytics',
    department: 'Mathematics & Computing',
    credits: 120,
    durationSemesters: 6,
    annualFee: 5200,
    subjects: ['Applied Statistics', 'Machine Learning', 'Python Programming', 'Data Visualization', 'SQL Warehousing'],
  },
  {
    id: 'crs-ba',
    code: 'BBA-FIN',
    name: 'BBA Business & Finance',
    department: 'Management Studies',
    credits: 120,
    durationSemesters: 6,
    annualFee: 4200,
    subjects: ['Corporate Finance', 'Microeconomics', 'Organizational Behavior', 'Business Law', 'Financial Accounting'],
  },
  {
    id: 'crs-se',
    code: 'BTech-SE',
    name: 'B.Tech Software Engineering',
    department: 'Engineering',
    credits: 160,
    durationSemesters: 8,
    annualFee: 5600,
    subjects: ['Software Architecture', 'Cloud Computing', 'Algorithms', 'Distributed Systems', 'Quality Assurance'],
  },
];

const teachersData: Teacher[] = [
  {
    id: 'tch-1',
    employeeCode: 'FAC-101',
    fullName: 'Dr. Eleanor Vance',
    email: 'e.vance@academica.edu',
    phone: '+1 (555) 204-8812',
    department: 'Computer Science',
    qualification: 'Ph.D. Computer Science',
    joiningDate: '2019-08-15',
    assignedSubjects: ['Data Structures', 'Database Systems', 'Algorithms'],
    courseIds: ['crs-cs', 'crs-se'],
    status: 'Active',
  },
  {
    id: 'tch-2',
    employeeCode: 'FAC-102',
    fullName: 'Prof. Marcus Holloway',
    email: 'm.holloway@academica.edu',
    phone: '+1 (555) 204-9134',
    department: 'Computer Science',
    qualification: 'M.S. Distributed Systems',
    joiningDate: '2021-01-10',
    assignedSubjects: ['Web Engineering', 'Operating Systems', 'Cloud Computing'],
    courseIds: ['crs-cs', 'crs-se'],
    status: 'Active',
  },
  {
    id: 'tch-3',
    employeeCode: 'FAC-103',
    fullName: 'Dr. Priya Nair',
    email: 'p.nair@academica.edu',
    phone: '+1 (555) 204-7740',
    department: 'Mathematics & Computing',
    qualification: 'Ph.D. Applied Statistics',
    joiningDate: '2020-09-01',
    assignedSubjects: ['Applied Statistics', 'Machine Learning', 'Python Programming'],
    courseIds: ['crs-ds'],
    status: 'Active',
  },
  {
    id: 'tch-4',
    employeeCode: 'FAC-104',
    fullName: 'Prof. Jonathan Sterling',
    email: 'j.sterling@academica.edu',
    phone: '+1 (555) 204-6520',
    department: 'Management Studies',
    qualification: 'MBA Finance, CFA',
    joiningDate: '2018-07-01',
    assignedSubjects: ['Corporate Finance', 'Microeconomics', 'Financial Accounting'],
    courseIds: ['crs-ba'],
    status: 'Active',
  },
];

const classesData: ClassSection[] = [
  { id: 'cls-cs3a', name: 'CS Semester 3 - Sec A', courseId: 'crs-cs', semester: 3, room: 'Hall 204', advisorTeacherId: 'tch-1' },
  { id: 'cls-cs5a', name: 'CS Semester 5 - Sec A', courseId: 'crs-cs', semester: 5, room: 'Lab 302', advisorTeacherId: 'tch-2' },
  { id: 'cls-ds3a', name: 'DS Semester 3 - Sec A', courseId: 'crs-ds', semester: 3, room: 'Room 118', advisorTeacherId: 'tch-3' },
  { id: 'cls-ba1a', name: 'BBA Semester 1 - Sec A', courseId: 'crs-ba', semester: 1, room: 'Auditorium B', advisorTeacherId: 'tch-4' },
  { id: 'cls-se3a', name: 'SE Semester 3 - Sec A', courseId: 'crs-se', semester: 3, room: 'Lab 405', advisorTeacherId: 'tch-2' },
];

const studentsData: Student[] = [
  {
    id: 'stu-1',
    studentCode: 'SMS-2026-001',
    fullName: 'Amara Okafor',
    email: 'amara.okafor@student.edu',
    phone: '+1 (555) 310-1101',
    dateOfBirth: '2005-04-12',
    gender: 'Female',
    courseId: 'crs-cs',
    classId: 'cls-cs3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Chidi Okafor',
    guardianPhone: '+1 (555) 310-9901',
    address: '412 Oakwood Avenue, North Campus',
    status: 'Active',
  },
  {
    id: 'stu-2',
    studentCode: 'SMS-2026-002',
    fullName: 'Liam Chen',
    email: 'liam.chen@student.edu',
    phone: '+1 (555) 310-1102',
    dateOfBirth: '2005-08-23',
    gender: 'Male',
    courseId: 'crs-cs',
    classId: 'cls-cs3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Mei-Ling Chen',
    guardianPhone: '+1 (555) 310-9902',
    address: '89 Harbor View Drive, Westside',
    status: 'Active',
  },
  {
    id: 'stu-3',
    studentCode: 'SMS-2026-003',
    fullName: 'Sofia Rodriguez',
    email: 'sofia.rodriguez@student.edu',
    phone: '+1 (555) 310-1103',
    dateOfBirth: '2004-11-05',
    gender: 'Female',
    courseId: 'crs-cs',
    classId: 'cls-cs5a',
    enrollmentDate: '2023-09-01',
    guardianName: 'Carlos Rodriguez',
    guardianPhone: '+1 (555) 310-9903',
    address: '214 Maple Ridge Court',
    status: 'Active',
  },
  {
    id: 'stu-4',
    studentCode: 'SMS-2026-004',
    fullName: 'Noah Patel',
    email: 'noah.patel@student.edu',
    phone: '+1 (555) 310-1104',
    dateOfBirth: '2005-02-19',
    gender: 'Male',
    courseId: 'crs-ds',
    classId: 'cls-ds3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Rajesh Patel',
    guardianPhone: '+1 (555) 310-9904',
    address: '77 Cedar Park Lane',
    status: 'Active',
  },
  {
    id: 'stu-5',
    studentCode: 'SMS-2026-005',
    fullName: 'Hannah Lindqvist',
    email: 'hannah.l@student.edu',
    phone: '+1 (555) 310-1105',
    dateOfBirth: '2005-07-30',
    gender: 'Female',
    courseId: 'crs-ds',
    classId: 'cls-ds3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Erik Lindqvist',
    guardianPhone: '+1 (555) 310-9905',
    address: '15 Birchwood Terrace',
    status: 'Active',
  },
  {
    id: 'stu-6',
    studentCode: 'SMS-2026-006',
    fullName: 'Ethan Brooks',
    email: 'ethan.brooks@student.edu',
    phone: '+1 (555) 310-1106',
    dateOfBirth: '2006-01-14',
    gender: 'Male',
    courseId: 'crs-ba',
    classId: 'cls-ba1a',
    enrollmentDate: '2025-09-01',
    guardianName: 'Claire Brooks',
    guardianPhone: '+1 (555) 310-9906',
    address: '503 Elmwood Boulevard',
    status: 'Active',
  },
  {
    id: 'stu-7',
    studentCode: 'SMS-2026-007',
    fullName: 'Zara Al-Mansoor',
    email: 'zara.almansoor@student.edu',
    phone: '+1 (555) 310-1107',
    dateOfBirth: '2005-09-08',
    gender: 'Female',
    courseId: 'crs-se',
    classId: 'cls-se3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Tariq Al-Mansoor',
    guardianPhone: '+1 (555) 310-9907',
    address: '920 Summit Crest Road',
    status: 'Active',
  },
  {
    id: 'stu-8',
    studentCode: 'SMS-2026-008',
    fullName: 'Daniel Kim',
    email: 'daniel.kim@student.edu',
    phone: '+1 (555) 310-1108',
    dateOfBirth: '2004-06-21',
    gender: 'Male',
    courseId: 'crs-cs',
    classId: 'cls-cs3a',
    enrollmentDate: '2024-09-01',
    guardianName: 'Ji-Hoon Kim',
    guardianPhone: '+1 (555) 310-9908',
    address: '308 Pinecrest Street',
    status: 'Active',
  },
];

function calcGrade(
  subjectMarks: Record<string, number>,
  subjects: string[],
  maxPerSubject: number,
) {
  let totalMarks = 0;
  let allPassed = true;
  const passThreshold = maxPerSubject * 0.4;
  for (const subj of subjects) {
    const score = Number(subjectMarks[subj] ?? 0);
    totalMarks += score;
    if (score < passThreshold) allPassed = false;
  }
  const maxTotalMarks = Math.max(1, subjects.length * maxPerSubject);
  const percentage = Number(((totalMarks / maxTotalMarks) * 100).toFixed(2));
  let grade = 'F';
  if (!allPassed || percentage < 40) grade = 'F';
  else if (percentage >= 90) grade = 'A+';
  else if (percentage >= 80) grade = 'A';
  else if (percentage >= 70) grade = 'B+';
  else if (percentage >= 60) grade = 'B';
  else if (percentage >= 50) grade = 'C';
  else grade = 'D';
  return { totalMarks, maxTotalMarks, percentage, grade, result: (grade === 'F' ? 'Fail' : 'Pass') as 'Pass' | 'Fail' };
}

const baseDates = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09'];
const attendanceData: AttendanceRecord[] = [];
studentsData.forEach((stu, sIdx) => {
  baseDates.forEach((date, dIdx) => {
    let status: AttendanceStatus = 'Present';
    if ((sIdx + dIdx) % 9 === 0) status = 'Absent';
    else if ((sIdx + dIdx) % 7 === 0) status = 'Late';
    attendanceData.push({
      id: `att-${stu.id}-${date}`,
      studentId: stu.id,
      classId: stu.classId,
      date,
      status,
      remarks: status === 'Absent' ? 'Medical leave notified' : status === 'Late' ? 'Arrived 10m late' : '',
    });
  });
});

const examinationsData: Examination[] = [
  {
    id: 'exm-cs-mid',
    title: 'Fall Mid-Term Examination 2026',
    courseId: 'crs-cs',
    semester: 3,
    examDate: '2026-11-18',
    maxMarksPerSubject: 100,
    subjects: ['Data Structures', 'Database Systems', 'Web Engineering', 'Operating Systems', 'Computer Networks'],
    status: 'Completed',
  },
  {
    id: 'exm-ds-mid',
    title: 'Data Science Mid-Term 2026',
    courseId: 'crs-ds',
    semester: 3,
    examDate: '2026-11-20',
    maxMarksPerSubject: 100,
    subjects: ['Applied Statistics', 'Machine Learning', 'Python Programming', 'Data Visualization', 'SQL Warehousing'],
    status: 'Completed',
  },
];

const marksData: MarkEntry[] = [
  {
    id: 'mrk-1',
    examId: 'exm-cs-mid',
    studentId: 'stu-1',
    subjectMarks: { 'Data Structures': 92, 'Database Systems': 89, 'Web Engineering': 95, 'Operating Systems': 88, 'Computer Networks': 91 },
    ...calcGrade({ 'Data Structures': 92, 'Database Systems': 89, 'Web Engineering': 95, 'Operating Systems': 88, 'Computer Networks': 91 }, examinationsData[0].subjects, 100),
    updatedAt: '2026-11-24T10:30:00.000Z',
  },
  {
    id: 'mrk-2',
    examId: 'exm-cs-mid',
    studentId: 'stu-2',
    subjectMarks: { 'Data Structures': 84, 'Database Systems': 79, 'Web Engineering': 86, 'Operating Systems': 75, 'Computer Networks': 82 },
    ...calcGrade({ 'Data Structures': 84, 'Database Systems': 79, 'Web Engineering': 86, 'Operating Systems': 75, 'Computer Networks': 82 }, examinationsData[0].subjects, 100),
    updatedAt: '2026-11-24T10:30:00.000Z',
  },
  {
    id: 'mrk-5',
    examId: 'exm-ds-mid',
    studentId: 'stu-4',
    subjectMarks: { 'Applied Statistics': 90, 'Machine Learning': 93, 'Python Programming': 96, 'Data Visualization': 88, 'SQL Warehousing': 91 },
    ...calcGrade({ 'Applied Statistics': 90, 'Machine Learning': 93, 'Python Programming': 96, 'Data Visualization': 88, 'SQL Warehousing': 91 }, examinationsData[1].subjects, 100),
    updatedAt: '2026-11-24T10:30:00.000Z',
  },
];

const feesData: FeeRecord[] = studentsData.map((stu, idx) => {
  const course = coursesData.find((c) => c.id === stu.courseId)!;
  const totalFee = course.annualFee + 400;
  const payments: FeePayment[] = [];
  let paidAmount = 0;
  if (idx % 3 === 0) {
    paidAmount = totalFee;
    payments.push({
      id: `pay-${stu.id}-1`,
      receiptNumber: `RCP-2026-${1041 + idx}`,
      feeId: `fee-${stu.id}`,
      studentId: stu.id,
      amount: totalFee,
      paymentDate: '2026-09-05',
      method: 'Bank Transfer',
      referenceNote: 'Full annual tuition & semester fees',
    });
  } else if (idx % 3 === 1) {
    paidAmount = Math.round(totalFee * 0.6);
    payments.push({
      id: `pay-${stu.id}-1`,
      receiptNumber: `RCP-2026-${1041 + idx}`,
      feeId: `fee-${stu.id}`,
      studentId: stu.id,
      amount: paidAmount,
      paymentDate: '2026-09-12',
      method: 'Card',
      referenceNote: 'First installment (60%)',
    });
  }
  const pendingAmount = Math.max(0, totalFee - paidAmount);
  return {
    id: `fee-${stu.id}`,
    studentId: stu.id,
    academicYear: '2026-2027',
    tuitionFee: course.annualFee,
    examFee: 250,
    libraryFee: 150,
    totalFee,
    paidAmount,
    pendingAmount,
    dueDate: '2026-12-31',
    status: pendingAmount === 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending',
    payments,
  };
});

export const STATIC_PHP_FILES: PhpKitFile[] = [
  {
    path: 'database/student_management_system.sql',
    language: 'sql',
    description: 'Complete MySQL 8 / MariaDB schema for XAMPP phpMyAdmin with all 8 normalized tables and sample data.',
    content: `-- Student Management System MySQL Schema (XAMPP)
CREATE DATABASE IF NOT EXISTS student_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_management_system;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_code VARCHAR(24) NOT NULL UNIQUE,
  course_name VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  credits INT NOT NULL DEFAULT 120,
  duration_semesters INT NOT NULL DEFAULT 6,
  annual_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB;

CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(32) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  department VARCHAR(100) NOT NULL,
  qualification VARCHAR(150) NOT NULL,
  assigned_subjects TEXT NOT NULL,
  joining_date DATE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_code VARCHAR(32) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  course_id INT NOT NULL,
  class_name VARCHAR(80) NOT NULL,
  enrollment_date DATE NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id)
) ENGINE=InnoDB;

CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('Present', 'Absent', 'Late') NOT NULL DEFAULT 'Present',
  remarks VARCHAR(255),
  UNIQUE KEY uq_student_date (student_id, attendance_date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE examinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  course_id INT NOT NULL,
  semester INT NOT NULL DEFAULT 1,
  exam_date DATE NOT NULL,
  max_marks_per_subject INT NOT NULL DEFAULT 100,
  subjects_csv TEXT NOT NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_id INT NOT NULL,
  student_id INT NOT NULL,
  subject_name VARCHAR(120) NOT NULL,
  marks_obtained DECIMAL(5, 2) NOT NULL,
  grade VARCHAR(4) NOT NULL,
  result ENUM('Pass', 'Fail') NOT NULL,
  FOREIGN KEY (exam_id) REFERENCES examinations(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE fees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  receipt_number VARCHAR(40) NOT NULL UNIQUE,
  student_id INT NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  total_fee DECIMAL(10, 2) NOT NULL,
  paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  pending_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Paid', 'Partial', 'Pending') NOT NULL DEFAULT 'Pending',
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;`,
  },
  {
    path: 'config/db.php',
    language: 'php',
    description: 'PDO MySQL database connection configured for XAMPP localhost.',
    content: `<?php
$pdo = new PDO('mysql:host=127.0.0.1;dbname=student_management_system;charset=utf8mb4', 'root', '', [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
  PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);`,
  },
  {
    path: 'README_XAMPP_SETUP.md',
    language: 'md',
    description: 'XAMPP setup steps for Apache, PHP, and phpMyAdmin.',
    content: `# XAMPP Setup Steps\n1. Start Apache and MySQL in XAMPP Control Panel.\n2. Open http://localhost/phpmyadmin and import database/student_management_system.sql.\n3. Place project files in htdocs/student-management-system/ and visit http://localhost/student-management-system/.`,
  },
];

const store = {
  users: [] as StaticUser[],
  currentUser: null as PublicUser | null,
  courses: coursesData,
  classes: classesData,
  teachers: teachersData,
  students: studentsData,
  attendance: attendanceData,
  examinations: examinationsData,
  marks: marksData,
  fees: feesData,
};

export const staticFallback = {
  getPublicOverview() {
    return {
      coursesCount: store.courses.length,
      classesCount: store.classes.length,
      departments: Array.from(new Set(store.courses.map((c) => c.department))),
      academicYear: '2026–2027',
      modules: [
        'Student Registry & ID Cards',
        'Daily & Monthly Attendance',
        'Examinations & Auto Grading',
        'Faculty & Subject Allocation',
        'Tuition Fees & Receipts',
        'MySQL & PHP Source Kit',
      ],
    };
  },
  getAuthStatus() {
    return {
      adminConfigured: store.users.some((u) => u.role === 'admin'),
      envPasscodeActive: false,
      authenticated: Boolean(store.currentUser),
      user: store.currentUser,
    };
  },
  claimAdmin(body: { fullName: string; email: string; password: string }) {
    const user: StaticUser = {
      id: `usr-${Date.now()}`,
      fullName: body.fullName,
      email: body.email.toLowerCase(),
      role: 'admin',
      password: body.password,
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    const pub: PublicUser = { id: user.id, fullName: user.fullName, email: user.email, role: user.role, createdAt: user.createdAt };
    store.currentUser = pub;
    return { token: 'static-session', user: pub };
  },
  register(body: { fullName: string; email: string; password: string; role: UserRole }) {
    const user: StaticUser = {
      id: `usr-${Date.now()}`,
      fullName: body.fullName,
      email: body.email.toLowerCase(),
      role: body.role,
      password: body.password,
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    const pub: PublicUser = { id: user.id, fullName: user.fullName, email: user.email, role: user.role, createdAt: user.createdAt };
    store.currentUser = pub;
    return { token: 'static-session', user: pub };
  },
  login(body: { email: string; password: string }) {
    const found = store.users.find((u) => u.email === body.email.toLowerCase() && u.password === body.password);
    if (!found) throw new Error('Invalid email or password.');
    const pub: PublicUser = { id: found.id, fullName: found.fullName, email: found.email, role: found.role, createdAt: found.createdAt };
    store.currentUser = pub;
    return { token: 'static-session', user: pub };
  },
  logout() {
    store.currentUser = null;
    return { ok: true };
  },
  getDashboard(): DashboardSummary {
    const totalAtt = store.attendance.length;
    const ok = store.attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;
    const dateMap = new Map<string, { present: number; absent: number; late: number }>();
    for (const r of store.attendance) {
      const e = dateMap.get(r.date) ?? { present: 0, absent: 0, late: 0 };
      if (r.status === 'Present') e.present += 1;
      else if (r.status === 'Absent') e.absent += 1;
      else e.late += 1;
      dateMap.set(r.date, e);
    }
    const attendanceTrend = Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, c]) => {
        const tot = Math.max(1, c.present + c.absent + c.late);
        const dt = new Date(`${date}T00:00:00`);
        return {
          date,
          label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          ...c,
          rate: Math.round(((c.present + c.late) / tot) * 100),
        };
      });
    const grades = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
    const totalM = Math.max(1, store.marks.length);
    return {
      totals: {
        students: store.students.length,
        teachers: store.teachers.length,
        courses: store.courses.length,
        classes: store.classes.length,
        overallAttendancePct: totalAtt > 0 ? Number(((ok / totalAtt) * 100).toFixed(1)) : 100,
        feesCollected: store.fees.reduce((s, f) => s + f.paidAmount, 0),
        feesPending: store.fees.reduce((s, f) => s + f.pendingAmount, 0),
      },
      attendanceTrend,
      performanceDistribution: grades.map((grade) => {
        const count = store.marks.filter((m) => m.grade === grade).length;
        return { grade, count, percentage: Math.round((count / totalM) * 100) };
      }),
      courseEnrollment: store.courses.map((c) => {
        const stus = store.students.filter((s) => s.courseId === c.id);
        const ids = new Set(stus.map((s) => s.id));
        const att = store.attendance.filter((a) => ids.has(a.studentId));
        const p = att.filter((a) => a.status === 'Present' || a.status === 'Late').length;
        return {
          courseCode: c.code,
          courseName: c.name,
          students: stus.length,
          avgAttendance: att.length > 0 ? Math.round((p / att.length) * 100) : 100,
        };
      }),
    };
  },
  getCoursesAndClasses: () => ({ courses: [...store.courses], classes: [...store.classes] }),
  createCourse(body: Partial<Course>) {
    const crs: Course = {
      id: `crs-${Date.now()}`,
      code: String(body.code ?? 'CRS').toUpperCase(),
      name: String(body.name ?? ''),
      department: String(body.department ?? ''),
      credits: Number(body.credits ?? 120),
      durationSemesters: Number(body.durationSemesters ?? 6),
      annualFee: Number(body.annualFee ?? 4500),
      subjects: body.subjects ?? [],
    };
    store.courses.push(crs);
    return crs;
  },
  createClass(body: Partial<ClassSection>) {
    const cls: ClassSection = {
      id: `cls-${Date.now()}`,
      name: String(body.name ?? ''),
      courseId: String(body.courseId ?? ''),
      semester: Number(body.semester ?? 1),
      room: String(body.room ?? ''),
      advisorTeacherId: String(body.advisorTeacherId ?? ''),
    };
    store.classes.push(cls);
    return cls;
  },
  getStudents: () => [...store.students],
  createStudent(body: Partial<Student>) {
    const s: Student = {
      id: `stu-${Date.now()}`,
      studentCode: `SMS-2026-${String(store.students.length + 1).padStart(3, '0')}`,
      fullName: String(body.fullName ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      dateOfBirth: String(body.dateOfBirth ?? '2005-01-01'),
      gender: body.gender ?? 'Other',
      courseId: String(body.courseId ?? ''),
      classId: String(body.classId ?? ''),
      enrollmentDate: String(body.enrollmentDate ?? '2026-09-01'),
      guardianName: String(body.guardianName ?? ''),
      guardianPhone: String(body.guardianPhone ?? ''),
      address: String(body.address ?? ''),
      status: body.status ?? 'Active',
    };
    store.students.unshift(s);
    const course = store.courses.find((c) => c.id === s.courseId);
    const tuitionFee = course?.annualFee ?? 4500;
    store.fees.unshift({
      id: `fee-${s.id}`,
      studentId: s.id,
      academicYear: '2026-2027',
      tuitionFee,
      examFee: 250,
      libraryFee: 150,
      totalFee: tuitionFee + 400,
      paidAmount: 0,
      pendingAmount: tuitionFee + 400,
      dueDate: '2026-12-31',
      status: 'Pending',
      payments: [],
    });
    return s;
  },
  updateStudent(id: string, body: Partial<Student>) {
    const idx = store.students.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error('Student not found');
    store.students[idx] = { ...store.students[idx], ...body };
    return store.students[idx];
  },
  deleteStudent(id: string) {
    store.students = store.students.filter((s) => s.id !== id);
    store.fees = store.fees.filter((f) => f.studentId !== id);
    return { deleted: true };
  },
  getTeachers: () => [...store.teachers],
  createTeacher(body: Partial<Teacher>) {
    const t: Teacher = {
      id: `tch-${Date.now()}`,
      employeeCode: `FAC-${101 + store.teachers.length}`,
      fullName: String(body.fullName ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      department: String(body.department ?? ''),
      qualification: String(body.qualification ?? ''),
      joiningDate: '2026-09-01',
      assignedSubjects: body.assignedSubjects ?? [],
      courseIds: body.courseIds ?? [],
      status: body.status ?? 'Active',
    };
    store.teachers.unshift(t);
    return t;
  },
  updateTeacher(id: string, body: Partial<Teacher>) {
    const idx = store.teachers.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error('Teacher not found');
    store.teachers[idx] = { ...store.teachers[idx], ...body };
    return store.teachers[idx];
  },
  deleteTeacher(id: string) {
    store.teachers = store.teachers.filter((t) => t.id !== id);
    return { deleted: true };
  },
  getAttendance: () => [...store.attendance],
  saveBulkAttendance(body: { date: string; classId?: string; entries: Array<{ studentId: string; status: AttendanceStatus; remarks?: string }> }) {
    for (const entry of body.entries) {
      const idx = store.attendance.findIndex((a) => a.studentId === entry.studentId && a.date === body.date);
      const rec: AttendanceRecord = {
        id: `att-${entry.studentId}-${body.date}`,
        studentId: entry.studentId,
        classId: body.classId ?? '',
        date: body.date,
        status: entry.status,
        remarks: entry.remarks ?? '',
      };
      if (idx >= 0) store.attendance[idx] = rec;
      else store.attendance.push(rec);
    }
    return { saved: body.entries.length, date: body.date };
  },
  getExaminations: () => ({ examinations: [...store.examinations], marks: [...store.marks] }),
  createExamination(body: Partial<Examination>) {
    const ex: Examination = {
      id: `exm-${Date.now()}`,
      title: String(body.title ?? ''),
      courseId: String(body.courseId ?? ''),
      semester: Number(body.semester ?? 1),
      examDate: String(body.examDate ?? '2026-12-15'),
      maxMarksPerSubject: Number(body.maxMarksPerSubject ?? 100),
      subjects: body.subjects ?? [],
      status: 'Scheduled',
    };
    store.examinations.unshift(ex);
    return ex;
  },
  saveMarks(body: { examId: string; studentId: string; subjectMarks: Record<string, number> }) {
    const exam = store.examinations.find((e) => e.id === body.examId);
    if (!exam) throw new Error('Examination not found');
    const calc = calcGrade(body.subjectMarks, exam.subjects, exam.maxMarksPerSubject);
    const entry: MarkEntry = {
      id: `mrk-${Date.now()}`,
      examId: body.examId,
      studentId: body.studentId,
      subjectMarks: body.subjectMarks,
      ...calc,
      updatedAt: new Date().toISOString(),
    };
    const idx = store.marks.findIndex((m) => m.examId === body.examId && m.studentId === body.studentId);
    if (idx >= 0) store.marks[idx] = entry;
    else store.marks.unshift(entry);
    return entry;
  },
  getFees: () => [...store.fees],
  recordFeePayment(feeId: string, body: { amount: number; method: 'Bank Transfer' | 'Card' | 'Cash' | 'UPI'; referenceNote?: string }) {
    const fee = store.fees.find((f) => f.id === feeId);
    if (!fee) throw new Error('Fee record not found');
    const receipt: FeePayment = {
      id: `pay-${Date.now()}`,
      receiptNumber: `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      feeId: fee.id,
      studentId: fee.studentId,
      amount: body.amount,
      paymentDate: new Date().toISOString().slice(0, 10),
      method: body.method,
      referenceNote: body.referenceNote || 'Tuition payment',
    };
    fee.payments.unshift(receipt);
    fee.paidAmount += body.amount;
    fee.pendingAmount = Math.max(0, fee.totalFee - fee.paidAmount);
    fee.status = fee.pendingAmount === 0 ? 'Paid' : 'Partial';
    return { fee, receipt };
  },
  getPhpKitFiles: () => STATIC_PHP_FILES,
};
