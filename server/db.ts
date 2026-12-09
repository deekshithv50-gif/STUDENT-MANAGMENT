import fs from 'node:fs';
import path from 'node:path';
import type {
  AttendanceRecord,
  ClassSection,
  Course,
  Examination,
  FeeRecord,
  MarkEntry,
  PublicUser,
  Student,
  Teacher,
  UserRole,
} from '../src/types.ts';

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  courses: Course[];
  classes: ClassSection[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord[];
  examinations: Examination[];
  marks: MarkEntry[];
  fees: FeeRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'sms-store.json');

export function computeGradeAndResult(
  subjectMarks: Record<string, number>,
  subjects: string[],
  maxPerSubject: number,
): {
  totalMarks: number;
  maxTotalMarks: number;
  percentage: number;
  grade: string;
  result: 'Pass' | 'Fail';
} {
  let totalMarks = 0;
  let allSubjectsPassed = true;
  const passThreshold = maxPerSubject * 0.4;

  for (const subj of subjects) {
    const score = Number(subjectMarks[subj] ?? 0);
    totalMarks += score;
    if (score < passThreshold) {
      allSubjectsPassed = false;
    }
  }

  const maxTotalMarks = Math.max(1, subjects.length * maxPerSubject);
  const percentage = Number(((totalMarks / maxTotalMarks) * 100).toFixed(2));

  let grade = 'F';
  if (!allSubjectsPassed || percentage < 40) {
    grade = 'F';
  } else if (percentage >= 90) {
    grade = 'A+';
  } else if (percentage >= 80) {
    grade = 'A';
  } else if (percentage >= 70) {
    grade = 'B+';
  } else if (percentage >= 60) {
    grade = 'B';
  } else if (percentage >= 50) {
    grade = 'C';
  } else {
    grade = 'D';
  }

  const result: 'Pass' | 'Fail' = grade === 'F' ? 'Fail' : 'Pass';
  return { totalMarks, maxTotalMarks, percentage, grade, result };
}

function createInitialSeed(): DatabaseSchema {
  const courses: Course[] = [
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

  const teachers: Teacher[] = [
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

  const classes: ClassSection[] = [
    { id: 'cls-cs3a', name: 'CS Semester 3 - Sec A', courseId: 'crs-cs', semester: 3, room: 'Hall 204', advisorTeacherId: 'tch-1' },
    { id: 'cls-cs5a', name: 'CS Semester 5 - Sec A', courseId: 'crs-cs', semester: 5, room: 'Lab 302', advisorTeacherId: 'tch-2' },
    { id: 'cls-ds3a', name: 'DS Semester 3 - Sec A', courseId: 'crs-ds', semester: 3, room: 'Room 118', advisorTeacherId: 'tch-3' },
    { id: 'cls-ba1a', name: 'BBA Semester 1 - Sec A', courseId: 'crs-ba', semester: 1, room: 'Auditorium B', advisorTeacherId: 'tch-4' },
    { id: 'cls-se3a', name: 'SE Semester 3 - Sec A', courseId: 'crs-se', semester: 3, room: 'Lab 405', advisorTeacherId: 'tch-2' },
  ];

  const students: Student[] = [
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

  // Generate 7 days of attendance records leading up to today
  const attendance: AttendanceRecord[] = [];
  const baseDates = [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
  ];

  students.forEach((student, sIdx) => {
    baseDates.forEach((date, dIdx) => {
      let status: 'Present' | 'Absent' | 'Late' = 'Present';
      if ((sIdx + dIdx) % 9 === 0) status = 'Absent';
      else if ((sIdx + dIdx) % 7 === 0) status = 'Late';
      attendance.push({
        id: `att-${student.id}-${date}`,
        studentId: student.id,
        classId: student.classId,
        date,
        status,
        remarks: status === 'Absent' ? 'Medical leave notified' : status === 'Late' ? 'Arrived 10m late' : '',
      });
    });
  });

  const examinations: Examination[] = [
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
    {
      id: 'exm-se-fin',
      title: 'Software Engineering Term Assessment',
      courseId: 'crs-se',
      semester: 3,
      examDate: '2026-12-15',
      maxMarksPerSubject: 100,
      subjects: ['Software Architecture', 'Cloud Computing', 'Algorithms', 'Distributed Systems', 'Quality Assurance'],
      status: 'Scheduled',
    },
  ];

  const rawMarkSeeds: Array<{ id: string; examId: string; studentId: string; scores: Record<string, number> }> = [
    {
      id: 'mrk-1',
      examId: 'exm-cs-mid',
      studentId: 'stu-1',
      scores: {
        'Data Structures': 92,
        'Database Systems': 89,
        'Web Engineering': 95,
        'Operating Systems': 88,
        'Computer Networks': 91,
      },
    },
    {
      id: 'mrk-2',
      examId: 'exm-cs-mid',
      studentId: 'stu-2',
      scores: {
        'Data Structures': 84,
        'Database Systems': 79,
        'Web Engineering': 86,
        'Operating Systems': 75,
        'Computer Networks': 82,
      },
    },
    {
      id: 'mrk-3',
      examId: 'exm-cs-mid',
      studentId: 'stu-3',
      scores: {
        'Data Structures': 76,
        'Database Systems': 74,
        'Web Engineering': 81,
        'Operating Systems': 68,
        'Computer Networks': 72,
      },
    },
    {
      id: 'mrk-4',
      examId: 'exm-cs-mid',
      studentId: 'stu-8',
      scores: {
        'Data Structures': 64,
        'Database Systems': 58,
        'Web Engineering': 69,
        'Operating Systems': 61,
        'Computer Networks': 62,
      },
    },
    {
      id: 'mrk-5',
      examId: 'exm-ds-mid',
      studentId: 'stu-4',
      scores: {
        'Applied Statistics': 90,
        'Machine Learning': 93,
        'Python Programming': 96,
        'Data Visualization': 88,
        'SQL Warehousing': 91,
      },
    },
    {
      id: 'mrk-6',
      examId: 'exm-ds-mid',
      studentId: 'stu-5',
      scores: {
        'Applied Statistics': 78,
        'Machine Learning': 72,
        'Python Programming': 80,
        'Data Visualization': 84,
        'SQL Warehousing': 75,
      },
    },
  ];

  const marks: MarkEntry[] = rawMarkSeeds.map((item) => {
    const exam = examinations.find((e) => e.id === item.examId)!;
    const calc = computeGradeAndResult(item.scores, exam.subjects, exam.maxMarksPerSubject);
    return {
      id: item.id,
      examId: item.examId,
      studentId: item.studentId,
      subjectMarks: item.scores,
      ...calc,
      updatedAt: '2026-11-24T10:30:00.000Z',
    };
  });

  const fees: FeeRecord[] = students.map((student, idx) => {
    const course = courses.find((c) => c.id === student.courseId)!;
    const tuitionFee = course.annualFee;
    const examFee = 250;
    const libraryFee = 150;
    const totalFee = tuitionFee + examFee + libraryFee;
    const payments = [];
    let paidAmount = 0;

    if (idx % 3 === 0) {
      paidAmount = totalFee;
      payments.push({
        id: `pay-${student.id}-1`,
        receiptNumber: `RCP-2026-${1041 + idx}`,
        feeId: `fee-${student.id}`,
        studentId: student.id,
        amount: totalFee,
        paymentDate: '2026-09-05',
        method: 'Bank Transfer' as const,
        referenceNote: 'Full annual tuition & semester fees',
      });
    } else if (idx % 3 === 1) {
      paidAmount = Math.round(totalFee * 0.6);
      payments.push({
        id: `pay-${student.id}-1`,
        receiptNumber: `RCP-2026-${1041 + idx}`,
        feeId: `fee-${student.id}`,
        studentId: student.id,
        amount: paidAmount,
        paymentDate: '2026-09-12',
        method: 'Card' as const,
        referenceNote: 'First installment (60%)',
      });
    }

    const pendingAmount = Math.max(0, totalFee - paidAmount);
    const status: 'Paid' | 'Partial' | 'Pending' =
      pendingAmount === 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';

    return {
      id: `fee-${student.id}`,
      studentId: student.id,
      academicYear: '2026-2027',
      tuitionFee,
      examFee,
      libraryFee,
      totalFee,
      paidAmount,
      pendingAmount,
      dueDate: '2026-12-31',
      status,
      payments,
    };
  });

  return {
    users: [],
    courses,
    classes,
    teachers,
    students,
    attendance,
    examinations,
    marks,
    fees,
  };
}

let cachedDb: DatabaseSchema | null = null;

function ensureLoaded(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as DatabaseSchema;
      return cachedDb;
    } catch {
      // Fall back to fresh seed if corrupted
    }
  }
  cachedDb = createInitialSeed();
  persistDb(cachedDb);
  return cachedDb;
}

function persistDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function getDb(): DatabaseSchema {
  return ensureLoaded();
}

export function saveDb(updater: (db: DatabaseSchema) => void): DatabaseSchema {
  const db = ensureLoaded();
  updater(db);
  persistDb(db);
  return db;
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function hasAnyAdmin(db: DatabaseSchema): boolean {
  return db.users.some((u) => u.role === 'admin');
}

export function createUserRecord(
  db: DatabaseSchema,
  params: { id: string; fullName: string; email: string; role: UserRole; passwordHash: string },
): StoredUser {
  const user: StoredUser = {
    id: params.id,
    fullName: params.fullName,
    email: params.email.toLowerCase().trim(),
    role: params.role,
    passwordHash: params.passwordHash,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  return user;
}
