export type UserRole = 'admin' | 'teacher' | 'student';

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  durationSemesters: number;
  annualFee: number;
  subjects: string[];
}

export interface ClassSection {
  id: string;
  name: string;
  courseId: string;
  semester: number;
  room: string;
  advisorTeacherId: string;
}

export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  courseId: string;
  classId: string;
  enrollmentDate: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  status: 'Active' | 'On Leave' | 'Graduated';
}

export interface Teacher {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  qualification: string;
  joiningDate: string;
  assignedSubjects: string[];
  courseIds: string[];
  status: 'Active' | 'Sabbatical';
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
}

export interface Examination {
  id: string;
  title: string;
  courseId: string;
  semester: number;
  examDate: string;
  maxMarksPerSubject: number;
  subjects: string[];
  status: 'Scheduled' | 'Completed';
}

export interface MarkEntry {
  id: string;
  examId: string;
  studentId: string;
  subjectMarks: Record<string, number>;
  totalMarks: number;
  maxTotalMarks: number;
  percentage: number;
  grade: string;
  result: 'Pass' | 'Fail';
  updatedAt: string;
}

export interface FeePayment {
  id: string;
  receiptNumber: string;
  feeId: string;
  studentId: string;
  amount: number;
  paymentDate: string;
  method: 'Bank Transfer' | 'Card' | 'Cash' | 'UPI';
  referenceNote: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  academicYear: string;
  tuitionFee: number;
  examFee: number;
  libraryFee: number;
  totalFee: number;
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  status: 'Paid' | 'Partial' | 'Pending';
  payments: FeePayment[];
}

export interface DashboardSummary {
  totals: {
    students: number;
    teachers: number;
    courses: number;
    classes: number;
    overallAttendancePct: number;
    feesCollected: number;
    feesPending: number;
  };
  attendanceTrend: Array<{
    date: string;
    label: string;
    present: number;
    absent: number;
    late: number;
    rate: number;
  }>;
  performanceDistribution: Array<{
    grade: string;
    count: number;
    percentage: number;
  }>;
  courseEnrollment: Array<{
    courseCode: string;
    courseName: string;
    students: number;
    avgAttendance: number;
  }>;
}

export interface PhpKitFile {
  path: string;
  language: 'sql' | 'php' | 'css' | 'js' | 'md';
  description: string;
  content: string;
}
