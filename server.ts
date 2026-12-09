import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  createSessionToken,
  extractBearerToken,
  hashPassword,
  isEnvAdminPasscodeConfigured,
  requireAuth,
  requireRole,
  revokeSessionToken,
  verifyEnvAdminPasscode,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import type { AuthenticatedRequest } from './server/auth.ts';
import {
  computeGradeAndResult,
  createUserRecord,
  getDb,
  hasAnyAdmin,
  saveDb,
  toPublicUser,
} from './server/db.ts';
import { PHP_KIT_FILES } from './server/phpKitData.ts';
import type {
  AttendanceStatus,
  DashboardSummary,
  Student,
  Teacher,
  UserRole,
} from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '1mb' }));

// Public non-PII overview for landing page
app.get('/api/public/overview', (_req, res) => {
  const db = getDb();
  res.json({
    coursesCount: db.courses.length,
    classesCount: db.classes.length,
    departments: Array.from(new Set(db.courses.map((c) => c.department))),
    academicYear: '2026–2027',
    modules: [
      'Student Registry & ID Cards',
      'Daily & Monthly Attendance',
      'Examinations & Auto Grading',
      'Faculty & Subject Allocation',
      'Tuition Fees & Receipts',
      'MySQL & PHP Source Kit',
    ],
  });
});

// Auth status & session inspection
app.get('/api/auth/status', (req, res) => {
  const db = getDb();
  const token = extractBearerToken(req);
  const payload = token ? verifySessionToken(token) : null;
  let user = null;
  if (payload) {
    const found = db.users.find((u) => u.id === payload.sub);
    if (found) user = toPublicUser(found);
  }
  res.json({
    adminConfigured: hasAnyAdmin(db),
    envPasscodeActive: isEnvAdminPasscodeConfigured(),
    authenticated: Boolean(user),
    user,
  });
});

// First-run admin claim (locks once any admin exists or ADMIN_PASSCODE is configured)
app.post('/api/auth/claim-admin', (req, res) => {
  const db = getDb();
  if (isEnvAdminPasscodeConfigured()) {
    res.status(409).json({
      error: 'An environment admin passcode is configured. Please use the standard login form.',
    });
    return;
  }
  if (hasAnyAdmin(db)) {
    res.status(409).json({
      error: 'Administrator account has already been claimed. Please sign in with your credentials.',
    });
    return;
  }

  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const password = String(req.body?.password ?? '');

  if (fullName.length < 2 || !email.includes('@') || password.length < 8) {
    res.status(400).json({
      error: 'Provide your full name, a valid email address, and a password of at least 8 characters.',
    });
    return;
  }

  const created = createUserRecord(db, {
    id: `usr-${crypto.randomUUID()}`,
    fullName,
    email,
    role: 'admin',
    passwordHash: hashPassword(password),
  });
  saveDb(() => {});

  const publicUser = toPublicUser(created);
  const token = createSessionToken(publicUser);
  res.status(201).json({ token, user: publicUser });
});

// User registration (Teacher / Student, or Admin only if no admin exists & env passcode unset)
app.post('/api/auth/register', (req, res) => {
  const db = getDb();
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const password = String(req.body?.password ?? '');
  const requestedRole = String(req.body?.role ?? 'student') as UserRole;

  if (fullName.length < 2 || !email.includes('@') || password.length < 8) {
    res.status(400).json({
      error: 'Enter a full name, valid email address, and a password of at least 8 characters.',
    });
    return;
  }

  let role: UserRole = 'student';
  if (requestedRole === 'teacher') {
    role = 'teacher';
  } else if (requestedRole === 'admin') {
    if (hasAnyAdmin(db) || isEnvAdminPasscodeConfigured()) {
      res.status(403).json({
        error: 'Admin registration is locked once an administrator is configured. Register as Teacher or Student.',
      });
      return;
    }
    role = 'admin';
  }

  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const created = createUserRecord(db, {
    id: `usr-${crypto.randomUUID()}`,
    fullName,
    email,
    role,
    passwordHash: hashPassword(password),
  });
  saveDb(() => {});

  const publicUser = toPublicUser(created);
  const token = createSessionToken(publicUser);
  res.status(201).json({ token, user: publicUser });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const db = getDb();
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  // If ADMIN_PASSCODE is configured in env and matches, allow admin sign-in or override
  if (isEnvAdminPasscodeConfigured() && verifyEnvAdminPasscode(password)) {
    let adminUser = db.users.find((u) => u.email === email && u.role === 'admin');
    if (!adminUser) {
      adminUser = createUserRecord(db, {
        id: `usr-${crypto.randomUUID()}`,
        fullName: 'System Administrator',
        email,
        role: 'admin',
        passwordHash: hashPassword(password),
      });
      saveDb(() => {});
    }
    const publicUser = toPublicUser(adminUser);
    const token = createSessionToken(publicUser);
    res.json({ token, user: publicUser });
    return;
  }

  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const publicUser = toPublicUser(user);
  const token = createSessionToken(publicUser);
  res.json({ token, user: publicUser });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) revokeSessionToken(token);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.authUser });
});

// Dashboard Analytics
app.get('/api/dashboard', requireAuth, (_req, res) => {
  const db = getDb();
  const totalAttendanceRecords = db.attendance.length;
  const presentOrLate = db.attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const overallAttendancePct =
    totalAttendanceRecords > 0 ? Number(((presentOrLate / totalAttendanceRecords) * 100).toFixed(1)) : 100;

  const feesCollected = db.fees.reduce((sum, f) => sum + f.paidAmount, 0);
  const feesPending = db.fees.reduce((sum, f) => sum + f.pendingAmount, 0);

  // Attendance trend by date (sorted chronologically, up to last 7 dates)
  const dateMap = new Map<string, { present: number; absent: number; late: number }>();
  for (const rec of db.attendance) {
    const entry = dateMap.get(rec.date) ?? { present: 0, absent: 0, late: 0 };
    if (rec.status === 'Present') entry.present += 1;
    else if (rec.status === 'Absent') entry.absent += 1;
    else entry.late += 1;
    dateMap.set(rec.date, entry);
  }

  const attendanceTrend = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, counts]) => {
      const total = counts.present + counts.absent + counts.late;
      const rate = total > 0 ? Math.round(((counts.present + counts.late) / total) * 100) : 0;
      const dt = new Date(`${date}T00:00:00`);
      const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return { date, label, ...counts, rate };
    });

  // Grade distribution across marks
  const gradesOrder = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
  const gradeCounts = new Map<string, number>(gradesOrder.map((g) => [g, 0]));
  for (const m of db.marks) {
    gradeCounts.set(m.grade, (gradeCounts.get(m.grade) ?? 0) + 1);
  }
  const totalMarksCount = Math.max(1, db.marks.length);
  const performanceDistribution = gradesOrder.map((grade) => {
    const count = gradeCounts.get(grade) ?? 0;
    return {
      grade,
      count,
      percentage: Math.round((count / totalMarksCount) * 100),
    };
  });

  // Course enrollment & avg attendance
  const courseEnrollment = db.courses.map((course) => {
    const courseStudents = db.students.filter((s) => s.courseId === course.id);
    const studentIds = new Set(courseStudents.map((s) => s.id));
    const att = db.attendance.filter((a) => studentIds.has(a.studentId));
    const ok = att.filter((a) => a.status === 'Present' || a.status === 'Late').length;
    const avgAttendance = att.length > 0 ? Math.round((ok / att.length) * 100) : 100;
    return {
      courseCode: course.code,
      courseName: course.name,
      students: courseStudents.length,
      avgAttendance,
    };
  });

  const payload: DashboardSummary = {
    totals: {
      students: db.students.length,
      teachers: db.teachers.length,
      courses: db.courses.length,
      classes: db.classes.length,
      overallAttendancePct,
      feesCollected,
      feesPending,
    },
    attendanceTrend,
    performanceDistribution,
    courseEnrollment,
  };

  res.json(payload);
});

// Courses & Classes
app.get('/api/courses', requireAuth, (_req, res) => {
  const db = getDb();
  res.json({ courses: db.courses, classes: db.classes });
});

app.post('/api/courses', requireAuth, requireRole(['admin']), (req, res) => {
  const code = String(req.body?.code ?? '').trim().toUpperCase();
  const name = String(req.body?.name ?? '').trim();
  const department = String(req.body?.department ?? '').trim();
  const credits = Number(req.body?.credits ?? 120);
  const durationSemesters = Number(req.body?.durationSemesters ?? 6);
  const annualFee = Number(req.body?.annualFee ?? 4500);
  const subjects = Array.isArray(req.body?.subjects)
    ? req.body.subjects.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];

  if (!code || !name || !department) {
    res.status(400).json({ error: 'Course code, name, and department are required.' });
    return;
  }

  const newCourse = {
    id: `crs-${crypto.randomUUID().slice(0, 8)}`,
    code,
    name,
    department,
    credits,
    durationSemesters,
    annualFee,
    subjects: subjects.length > 0 ? subjects : ['Core Foundations', 'Applied Seminar'],
  };

  saveDb((db) => {
    db.courses.push(newCourse);
  });

  res.status(201).json(newCourse);
});

app.post('/api/classes', requireAuth, requireRole(['admin']), (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const courseId = String(req.body?.courseId ?? '').trim();
  const semester = Number(req.body?.semester ?? 1);
  const room = String(req.body?.room ?? '').trim();
  const advisorTeacherId = String(req.body?.advisorTeacherId ?? '').trim();

  if (!name || !courseId || !room) {
    res.status(400).json({ error: 'Class name, course, and room are required.' });
    return;
  }

  const newClass = {
    id: `cls-${crypto.randomUUID().slice(0, 8)}`,
    name,
    courseId,
    semester,
    room,
    advisorTeacherId,
  };

  saveDb((db) => {
    db.classes.push(newClass);
  });

  res.status(201).json(newClass);
});

// Students CRUD
app.get('/api/students', requireAuth, (req, res) => {
  const db = getDb();
  const q = String(req.query.q ?? '').toLowerCase().trim();
  const courseId = String(req.query.courseId ?? '').trim();
  const status = String(req.query.status ?? '').trim();

  const filtered = db.students.filter((s) => {
    const matchesQuery =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.studentCode.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchesCourse = !courseId || s.courseId === courseId;
    const matchesStatus = !status || s.status === status;
    return matchesQuery && matchesCourse && matchesStatus;
  });

  res.json(filtered);
});

app.post('/api/students', requireAuth, requireRole(['admin', 'teacher']), (req, res) => {
  const db = getDb();
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const phone = String(req.body?.phone ?? '').trim();
  const dateOfBirth = String(req.body?.dateOfBirth ?? '2005-01-01').trim();
  const gender = (req.body?.gender as Student['gender']) || 'Other';
  const courseId = String(req.body?.courseId ?? '').trim();
  const classId = String(req.body?.classId ?? '').trim();
  const enrollmentDate = String(req.body?.enrollmentDate ?? new Date().toISOString().slice(0, 10));
  const guardianName = String(req.body?.guardianName ?? '').trim();
  const guardianPhone = String(req.body?.guardianPhone ?? '').trim();
  const address = String(req.body?.address ?? '').trim();
  const status = (req.body?.status as Student['status']) || 'Active';

  if (!fullName || !email || !courseId) {
    res.status(400).json({ error: 'Student full name, email, and course are required.' });
    return;
  }

  const nextNum = db.students.length + 1;
  const studentCode =
    String(req.body?.studentCode ?? '').trim() || `SMS-2026-${String(nextNum).padStart(3, '0')}`;

  const newStudent: Student = {
    id: `stu-${crypto.randomUUID().slice(0, 8)}`,
    studentCode,
    fullName,
    email,
    phone,
    dateOfBirth,
    gender,
    courseId,
    classId: classId || db.classes.find((c) => c.courseId === courseId)?.id || db.classes[0]?.id || '',
    enrollmentDate,
    guardianName,
    guardianPhone,
    address,
    status,
  };

  const course = db.courses.find((c) => c.id === courseId);
  const tuitionFee = course?.annualFee ?? 4500;
  const totalFee = tuitionFee + 400;

  saveDb((store) => {
    store.students.unshift(newStudent);
    store.fees.unshift({
      id: `fee-${newStudent.id}`,
      studentId: newStudent.id,
      academicYear: '2026-2027',
      tuitionFee,
      examFee: 250,
      libraryFee: 150,
      totalFee,
      paidAmount: 0,
      pendingAmount: totalFee,
      dueDate: '2026-12-31',
      status: 'Pending',
      payments: [],
    });
  });

  res.status(201).json(newStudent);
});

app.put('/api/students/:id', requireAuth, requireRole(['admin', 'teacher']), (req, res) => {
  const { id } = req.params;
  let updated: Student | null = null;

  saveDb((db) => {
    const idx = db.students.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const existing = db.students[idx];
    updated = {
      ...existing,
      fullName: req.body?.fullName !== undefined ? String(req.body.fullName).trim() : existing.fullName,
      email: req.body?.email !== undefined ? String(req.body.email).toLowerCase().trim() : existing.email,
      phone: req.body?.phone !== undefined ? String(req.body.phone).trim() : existing.phone,
      dateOfBirth: req.body?.dateOfBirth !== undefined ? String(req.body.dateOfBirth) : existing.dateOfBirth,
      gender: req.body?.gender !== undefined ? req.body.gender : existing.gender,
      courseId: req.body?.courseId !== undefined ? String(req.body.courseId) : existing.courseId,
      classId: req.body?.classId !== undefined ? String(req.body.classId) : existing.classId,
      guardianName: req.body?.guardianName !== undefined ? String(req.body.guardianName).trim() : existing.guardianName,
      guardianPhone: req.body?.guardianPhone !== undefined ? String(req.body.guardianPhone).trim() : existing.guardianPhone,
      address: req.body?.address !== undefined ? String(req.body.address).trim() : existing.address,
      status: req.body?.status !== undefined ? req.body.status : existing.status,
    };
    db.students[idx] = updated;
  });

  if (!updated) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  res.json(updated);
});

app.delete('/api/students/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  let removed = false;
  saveDb((db) => {
    const before = db.students.length;
    db.students = db.students.filter((s) => s.id !== id);
    if (db.students.length < before) {
      removed = true;
      db.attendance = db.attendance.filter((a) => a.studentId !== id);
      db.marks = db.marks.filter((m) => m.studentId !== id);
      db.fees = db.fees.filter((f) => f.studentId !== id);
    }
  });

  if (!removed) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Teachers CRUD
app.get('/api/teachers', requireAuth, (_req, res) => {
  const db = getDb();
  res.json(db.teachers);
});

app.post('/api/teachers', requireAuth, requireRole(['admin']), (req, res) => {
  const db = getDb();
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const phone = String(req.body?.phone ?? '').trim();
  const department = String(req.body?.department ?? '').trim();
  const qualification = String(req.body?.qualification ?? '').trim();
  const joiningDate = String(req.body?.joiningDate ?? new Date().toISOString().slice(0, 10));
  const assignedSubjects = Array.isArray(req.body?.assignedSubjects)
    ? req.body.assignedSubjects.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];
  const courseIds = Array.isArray(req.body?.courseIds)
    ? req.body.courseIds.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];

  if (!fullName || !email || !department) {
    res.status(400).json({ error: 'Teacher name, email, and department are required.' });
    return;
  }

  const teacher: Teacher = {
    id: `tch-${crypto.randomUUID().slice(0, 8)}`,
    employeeCode: `FAC-${101 + db.teachers.length}`,
    fullName,
    email,
    phone,
    department,
    qualification,
    joiningDate,
    assignedSubjects,
    courseIds,
    status: 'Active',
  };

  saveDb((store) => {
    store.teachers.unshift(teacher);
  });

  res.status(201).json(teacher);
});

app.put('/api/teachers/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  let updated: Teacher | null = null;

  saveDb((db) => {
    const idx = db.teachers.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const existing = db.teachers[idx];
    updated = {
      ...existing,
      fullName: req.body?.fullName !== undefined ? String(req.body.fullName).trim() : existing.fullName,
      email: req.body?.email !== undefined ? String(req.body.email).toLowerCase().trim() : existing.email,
      phone: req.body?.phone !== undefined ? String(req.body.phone).trim() : existing.phone,
      department: req.body?.department !== undefined ? String(req.body.department).trim() : existing.department,
      qualification:
        req.body?.qualification !== undefined ? String(req.body.qualification).trim() : existing.qualification,
      assignedSubjects: Array.isArray(req.body?.assignedSubjects)
        ? req.body.assignedSubjects.map((s: unknown) => String(s).trim()).filter(Boolean)
        : existing.assignedSubjects,
      courseIds: Array.isArray(req.body?.courseIds)
        ? req.body.courseIds.map((s: unknown) => String(s).trim()).filter(Boolean)
        : existing.courseIds,
      status: req.body?.status !== undefined ? req.body.status : existing.status,
    };
    db.teachers[idx] = updated;
  });

  if (!updated) {
    res.status(404).json({ error: 'Teacher not found.' });
    return;
  }
  res.json(updated);
});

app.delete('/api/teachers/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  let removed = false;
  saveDb((db) => {
    const before = db.teachers.length;
    db.teachers = db.teachers.filter((t) => t.id !== id);
    removed = db.teachers.length < before;
  });
  if (!removed) {
    res.status(404).json({ error: 'Teacher not found.' });
    return;
  }
  res.json({ deleted: true });
});

// Attendance Management
app.get('/api/attendance', requireAuth, (req, res) => {
  const db = getDb();
  const date = String(req.query.date ?? '').trim();
  const classId = String(req.query.classId ?? '').trim();
  const month = String(req.query.month ?? '').trim(); // YYYY-MM

  const records = db.attendance.filter((a) => {
    if (date && a.date !== date) return false;
    if (classId && a.classId !== classId) return false;
    if (month && !a.date.startsWith(month)) return false;
    return true;
  });

  res.json(records);
});

app.post('/api/attendance/bulk', requireAuth, requireRole(['admin', 'teacher']), (req, res) => {
  const date = String(req.body?.date ?? '').trim();
  const classId = String(req.body?.classId ?? '').trim();
  const entries = Array.isArray(req.body?.entries) ? req.body.entries : [];

  if (!date || entries.length === 0) {
    res.status(400).json({ error: 'Date and attendance entries are required.' });
    return;
  }

  const validStatuses = new Set<AttendanceStatus>(['Present', 'Absent', 'Late']);

  saveDb((db) => {
    for (const item of entries) {
      const studentId = String(item?.studentId ?? '').trim();
      const status = String(item?.status ?? 'Present') as AttendanceStatus;
      const remarks = String(item?.remarks ?? '').trim();
      if (!studentId || !validStatuses.has(status)) continue;

      const student = db.students.find((s) => s.id === studentId);
      const effectiveClassId = classId || student?.classId || '';

      const existingIdx = db.attendance.findIndex((a) => a.studentId === studentId && a.date === date);
      const record = {
        id: existingIdx >= 0 ? db.attendance[existingIdx].id : `att-${studentId}-${date}`,
        studentId,
        classId: effectiveClassId,
        date,
        status,
        remarks,
      };
      if (existingIdx >= 0) {
        db.attendance[existingIdx] = record;
      } else {
        db.attendance.push(record);
      }
    }
  });

  res.json({ saved: entries.length, date });
});

// Examinations & Marks Management
app.get('/api/examinations', requireAuth, (_req, res) => {
  const db = getDb();
  res.json({ examinations: db.examinations, marks: db.marks });
});

app.post('/api/examinations', requireAuth, requireRole(['admin', 'teacher']), (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const courseId = String(req.body?.courseId ?? '').trim();
  const semester = Number(req.body?.semester ?? 1);
  const examDate = String(req.body?.examDate ?? '').trim();
  const maxMarksPerSubject = Number(req.body?.maxMarksPerSubject ?? 100);
  const subjects = Array.isArray(req.body?.subjects)
    ? req.body.subjects.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];

  if (!title || !courseId || !examDate || subjects.length === 0) {
    res.status(400).json({ error: 'Examination title, course, date, and subjects are required.' });
    return;
  }

  const exam = {
    id: `exm-${crypto.randomUUID().slice(0, 8)}`,
    title,
    courseId,
    semester,
    examDate,
    maxMarksPerSubject,
    subjects,
    status: 'Scheduled' as const,
  };

  saveDb((db) => {
    db.examinations.unshift(exam);
  });

  res.status(201).json(exam);
});

app.post('/api/marks', requireAuth, requireRole(['admin', 'teacher']), (req, res) => {
  const db = getDb();
  const examId = String(req.body?.examId ?? '').trim();
  const studentId = String(req.body?.studentId ?? '').trim();
  const subjectMarks = (req.body?.subjectMarks ?? {}) as Record<string, number>;

  const exam = db.examinations.find((e) => e.id === examId);
  if (!exam) {
    res.status(404).json({ error: 'Examination not found.' });
    return;
  }
  const student = db.students.find((s) => s.id === studentId);
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const sanitizedMarks: Record<string, number> = {};
  for (const subj of exam.subjects) {
    const val = Number(subjectMarks[subj] ?? 0);
    sanitizedMarks[subj] = Math.max(0, Math.min(exam.maxMarksPerSubject, isNaN(val) ? 0 : val));
  }

  const calc = computeGradeAndResult(sanitizedMarks, exam.subjects, exam.maxMarksPerSubject);
  let savedEntry = null;

  saveDb((store) => {
    const idx = store.marks.findIndex((m) => m.examId === examId && m.studentId === studentId);
    savedEntry = {
      id: idx >= 0 ? store.marks[idx].id : `mrk-${crypto.randomUUID().slice(0, 8)}`,
      examId,
      studentId,
      subjectMarks: sanitizedMarks,
      ...calc,
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      store.marks[idx] = savedEntry;
    } else {
      store.marks.unshift(savedEntry);
    }

    const examIdx = store.examinations.findIndex((e) => e.id === examId);
    if (examIdx >= 0) {
      store.examinations[examIdx].status = 'Completed';
    }
  });

  res.status(201).json(savedEntry);
});

// Fees Management
app.get('/api/fees', requireAuth, (_req, res) => {
  const db = getDb();
  res.json(db.fees);
});

app.post('/api/fees/:feeId/payments', requireAuth, requireRole(['admin']), (req, res) => {
  const { feeId } = req.params;
  const amount = Number(req.body?.amount ?? 0);
  const method = String(req.body?.method ?? 'Bank Transfer') as 'Bank Transfer' | 'Card' | 'Cash' | 'UPI';
  const referenceNote = String(req.body?.referenceNote ?? '').trim() || 'Tuition installment payment';
  const paymentDate = String(req.body?.paymentDate ?? new Date().toISOString().slice(0, 10));

  if (!(amount > 0)) {
    res.status(400).json({ error: 'Payment amount must be greater than 0.' });
    return;
  }

  let updatedFee = null;
  let receipt = null;
  let errorMsg = '';

  saveDb((db) => {
    const fee = db.fees.find((f) => f.id === feeId);
    if (!fee) {
      errorMsg = 'Fee record not found.';
      return;
    }
    if (amount > fee.pendingAmount) {
      errorMsg = `Payment exceeds pending balance of $${fee.pendingAmount}.`;
      return;
    }

    const receiptNum = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    receipt = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      receiptNumber: receiptNum,
      feeId: fee.id,
      studentId: fee.studentId,
      amount,
      paymentDate,
      method,
      referenceNote,
    };

    fee.payments.unshift(receipt);
    fee.paidAmount = Number((fee.paidAmount + amount).toFixed(2));
    fee.pendingAmount = Number(Math.max(0, fee.totalFee - fee.paidAmount).toFixed(2));
    fee.status = fee.pendingAmount === 0 ? 'Paid' : fee.paidAmount > 0 ? 'Partial' : 'Pending';
    updatedFee = fee;
  });

  if (errorMsg) {
    res.status(400).json({ error: errorMsg });
    return;
  }
  res.status(201).json({ fee: updatedFee, receipt });
});

// PHP / MySQL / XAMPP Kit API (readable both before and after login)
app.get('/api/php-kit/files', (_req, res) => {
  res.json(PHP_KIT_FILES);
});

app.get('/api/php-kit/download-sql', (_req, res) => {
  const sqlFile = PHP_KIT_FILES.find((f) => f.path.endsWith('.sql'));
  if (!sqlFile) {
    res.status(404).send('SQL file not found.');
    return;
  }
  res.setHeader('Content-Type', 'application/sql; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="student_management_system.sql"');
  res.send(sqlFile.content);
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Management System server listening on http://localhost:${PORT}`);
  });
}

startServer();
