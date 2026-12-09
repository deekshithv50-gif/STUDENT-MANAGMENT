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

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) errMsg = data.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(errMsg);
  }

  return (await res.json()) as T;
}

export interface AuthStatusResponse {
  adminConfigured: boolean;
  envPasscodeActive: boolean;
  authenticated: boolean;
  user: PublicUser | null;
}

export interface PublicOverviewResponse {
  coursesCount: number;
  classesCount: number;
  departments: string[];
  academicYear: string;
  modules: string[];
}

export const api = {
  getPublicOverview: () => request<PublicOverviewResponse>('/api/public/overview'),
  getAuthStatus: () => request<AuthStatusResponse>('/api/auth/status'),
  claimAdmin: (body: { fullName: string; email: string; password: string }) =>
    request<{ token: string; user: PublicUser }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  register: (body: { fullName: string; email: string; password: string; role: UserRole }) =>
    request<{ token: string; user: PublicUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: PublicUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getDashboard: () => request<DashboardSummary>('/api/dashboard'),

  getCoursesAndClasses: () => request<{ courses: Course[]; classes: ClassSection[] }>('/api/courses'),
  createCourse: (body: Partial<Course>) =>
    request<Course>('/api/courses', { method: 'POST', body: JSON.stringify(body) }),
  createClass: (body: Partial<ClassSection>) =>
    request<ClassSection>('/api/classes', { method: 'POST', body: JSON.stringify(body) }),

  getStudents: (params?: { q?: string; courseId?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.courseId) qs.set('courseId', params.courseId);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<Student[]>(`/api/students${suffix}`);
  },
  createStudent: (body: Partial<Student>) =>
    request<Student>('/api/students', { method: 'POST', body: JSON.stringify(body) }),
  updateStudent: (id: string, body: Partial<Student>) =>
    request<Student>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteStudent: (id: string) =>
    request<{ deleted: boolean }>(`/api/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getTeachers: () => request<Teacher[]>('/api/teachers'),
  createTeacher: (body: Partial<Teacher>) =>
    request<Teacher>('/api/teachers', { method: 'POST', body: JSON.stringify(body) }),
  updateTeacher: (id: string, body: Partial<Teacher>) =>
    request<Teacher>(`/api/teachers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteTeacher: (id: string) =>
    request<{ deleted: boolean }>(`/api/teachers/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getAttendance: (params?: { date?: string; classId?: string; month?: string }) => {
    const qs = new URLSearchParams();
    if (params?.date) qs.set('date', params.date);
    if (params?.classId) qs.set('classId', params.classId);
    if (params?.month) qs.set('month', params.month);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<AttendanceRecord[]>(`/api/attendance${suffix}`);
  },
  saveBulkAttendance: (body: {
    date: string;
    classId?: string;
    entries: Array<{ studentId: string; status: AttendanceStatus; remarks?: string }>;
  }) =>
    request<{ saved: number; date: string }>('/api/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getExaminations: () => request<{ examinations: Examination[]; marks: MarkEntry[] }>('/api/examinations'),
  createExamination: (body: Partial<Examination>) =>
    request<Examination>('/api/examinations', { method: 'POST', body: JSON.stringify(body) }),
  saveMarks: (body: { examId: string; studentId: string; subjectMarks: Record<string, number> }) =>
    request<MarkEntry>('/api/marks', { method: 'POST', body: JSON.stringify(body) }),

  getFees: () => request<FeeRecord[]>('/api/fees'),
  recordFeePayment: (
    feeId: string,
    body: { amount: number; method: 'Bank Transfer' | 'Card' | 'Cash' | 'UPI'; referenceNote?: string; paymentDate?: string },
  ) =>
    request<{ fee: FeeRecord; receipt: FeePayment }>(`/api/fees/${encodeURIComponent(feeId)}/payments`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getPhpKitFiles: () => request<PhpKitFile[]>('/api/php-kit/files'),
};
