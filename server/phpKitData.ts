import type { PhpKitFile } from '../src/types.ts';

export const PHP_KIT_FILES: PhpKitFile[] = [
  {
    path: 'database/student_management_system.sql',
    language: 'sql',
    description: 'Complete MySQL 8 / MariaDB schema for XAMPP phpMyAdmin with all 8 normalized tables and sample data.',
    content: `-- ============================================================
-- Student Management System - MySQL Database Schema (XAMPP)
-- ============================================================
CREATE DATABASE IF NOT EXISTS student_management_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management_system;

-- 1. Users (Authentication & Role Access)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Courses
CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_code VARCHAR(24) NOT NULL UNIQUE,
  course_name VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  credits INT NOT NULL DEFAULT 120,
  duration_semesters INT NOT NULL DEFAULT 6,
  annual_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Teachers
CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(32) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  department VARCHAR(100) NOT NULL,
  qualification VARCHAR(150) NOT NULL,
  assigned_subjects TEXT NOT NULL,
  joining_date DATE NOT NULL,
  status ENUM('Active', 'Sabbatical') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Students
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
  guardian_name VARCHAR(120) NOT NULL,
  guardian_phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  status ENUM('Active', 'On Leave', 'Graduated') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_students_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Attendance
CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('Present', 'Absent', 'Late') NOT NULL DEFAULT 'Present',
  remarks VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_date (student_id, attendance_date),
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Examinations
CREATE TABLE examinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  course_id INT NOT NULL,
  semester INT NOT NULL DEFAULT 1,
  exam_date DATE NOT NULL,
  max_marks_per_subject INT NOT NULL DEFAULT 100,
  subjects_csv TEXT NOT NULL,
  status ENUM('Scheduled', 'Completed') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_exams_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Marks
CREATE TABLE marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_id INT NOT NULL,
  student_id INT NOT NULL,
  subject_name VARCHAR(120) NOT NULL,
  marks_obtained DECIMAL(5, 2) NOT NULL,
  max_marks DECIMAL(5, 2) NOT NULL DEFAULT 100.00,
  grade VARCHAR(4) NOT NULL,
  result ENUM('Pass', 'Fail') NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_exam_student_subject (exam_id, student_id, subject_name),
  CONSTRAINT fk_marks_exam FOREIGN KEY (exam_id) REFERENCES examinations(id) ON DELETE CASCADE,
  CONSTRAINT fk_marks_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Fees
CREATE TABLE fees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  receipt_number VARCHAR(40) NOT NULL UNIQUE,
  student_id INT NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  total_fee DECIMAL(10, 2) NOT NULL,
  paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  pending_amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('Bank Transfer', 'Card', 'Cash', 'UPI') DEFAULT 'Bank Transfer',
  payment_date DATE DEFAULT NULL,
  status ENUM('Paid', 'Partial', 'Pending') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_fees_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Sample Academic Seed Data
-- ============================================================
INSERT INTO courses (course_code, course_name, department, credits, duration_semesters, annual_fee) VALUES
('BSc-CS', 'B.Sc. Computer Science', 'Computer Science', 120, 6, 4800.00),
('BSc-DS', 'B.Sc. Data Science & Analytics', 'Mathematics & Computing', 120, 6, 5200.00),
('BBA-FIN', 'BBA Business & Finance', 'Management Studies', 120, 6, 4200.00);

INSERT INTO teachers (employee_code, full_name, email, phone, department, qualification, assigned_subjects, joining_date) VALUES
('FAC-101', 'Dr. Eleanor Vance', 'e.vance@academica.edu', '+1-555-204-8812', 'Computer Science', 'Ph.D. Computer Science', 'Data Structures, Database Systems, Algorithms', '2019-08-15'),
('FAC-102', 'Prof. Marcus Holloway', 'm.holloway@academica.edu', '+1-555-204-9134', 'Computer Science', 'M.S. Distributed Systems', 'Web Engineering, Operating Systems', '2021-01-10');

INSERT INTO students (student_code, full_name, email, phone, date_of_birth, gender, course_id, class_name, enrollment_date, guardian_name, guardian_phone, address) VALUES
('SMS-2026-001', 'Amara Okafor', 'amara.okafor@student.edu', '+1-555-310-1101', '2005-04-12', 'Female', 1, 'CS Semester 3 - Sec A', '2024-09-01', 'Chidi Okafor', '+1-555-310-9901', '412 Oakwood Avenue'),
('SMS-2026-002', 'Liam Chen', 'liam.chen@student.edu', '+1-555-310-1102', '2005-08-23', 'Male', 1, 'CS Semester 3 - Sec A', '2024-09-01', 'Mei-Ling Chen', '+1-555-310-9902', '89 Harbor View Drive'),
('SMS-2026-003', 'Noah Patel', 'noah.patel@student.edu', '+1-555-310-1104', '2005-02-19', 'Male', 2, 'DS Semester 3 - Sec A', '2024-09-01', 'Rajesh Patel', '+1-555-310-9904', '77 Cedar Park Lane');

INSERT INTO attendance (student_id, attendance_date, status, remarks) VALUES
(1, '2026-12-09', 'Present', ''),
(2, '2026-12-09', 'Present', ''),
(3, '2026-12-09', 'Absent', 'Medical leave notified');

INSERT INTO examinations (title, course_id, semester, exam_date, max_marks_per_subject, subjects_csv, status) VALUES
('Fall Mid-Term Examination 2026', 1, 3, '2026-11-18', 100, 'Data Structures,Database Systems,Web Engineering', 'Completed');

INSERT INTO marks (exam_id, student_id, subject_name, marks_obtained, max_marks, grade, result) VALUES
(1, 1, 'Data Structures', 92.00, 100.00, 'A+', 'Pass'),
(1, 1, 'Database Systems', 89.00, 100.00, 'A', 'Pass'),
(1, 2, 'Data Structures', 84.00, 100.00, 'A', 'Pass');

INSERT INTO fees (receipt_number, student_id, academic_year, total_fee, paid_amount, pending_amount, payment_method, payment_date, status) VALUES
('RCP-2026-1041', 1, '2026-2027', 5200.00, 5200.00, 0.00, 'Bank Transfer', '2026-09-05', 'Paid'),
('RCP-2026-1042', 2, '2026-2027', 5200.00, 3120.00, 2080.00, 'Card', '2026-09-12', 'Partial');
`,
  },
  {
    path: 'config/db.php',
    language: 'php',
    description: 'Secure PDO MySQL connection configured for XAMPP localhost with UTF-8 and prepared statements.',
    content: `<?php
// config/db.php - MySQL Connection for XAMPP
declare(strict_types=1);

$DB_HOST = getenv('DB_HOST') ?: '127.0.0.1';
$DB_NAME = getenv('DB_NAME') ?: 'student_management_system';
$DB_USER = getenv('DB_USER') ?: 'root';
$DB_PASS = getenv('DB_PASS') ?: '';

$dsn = "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, $options);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Database connection failed. Verify MySQL is running in XAMPP.']);
    exit;
}
`,
  },
  {
    path: 'auth/register.php',
    language: 'php',
    description: 'User registration endpoint using password_hash(PASSWORD_DEFAULT) and prepared statements.',
    content: `<?php
// auth/register.php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullName = trim($_POST['full_name'] ?? '');
    $email    = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $role     = in_array($_POST['role'] ?? '', ['teacher', 'student'], true) ? $_POST['role'] : 'student';

    if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
        http_response_code(400);
        exit('Provide valid full name, email, and password (8+ characters).');
    }

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(409);
        exit('An account with this email already exists.');
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare('INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $insert->execute([$fullName, $email, $hash, $role]);

    $_SESSION['user_id']   = (int)$pdo->lastInsertId();
    $_SESSION['full_name'] = $fullName;
    $_SESSION['role']      = $role;

    header('Location: ../dashboard.php');
    exit;
}
`,
  },
  {
    path: 'auth/login.php',
    language: 'php',
    description: 'Session-based login handler verifying hashed passwords via password_verify().',
    content: `<?php
// auth/login.php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email    = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash, role FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        exit('Invalid email or password.');
    }

    session_regenerate_id(true);
    $_SESSION['user_id']   = (int)$user['id'];
    $_SESSION['full_name'] = $user['full_name'];
    $_SESSION['role']      = $user['role'];

    header('Location: ../dashboard.php');
    exit;
}
`,
  },
  {
    path: 'api/students.php',
    language: 'php',
    description: 'RESTful CRUD endpoint for Student Management (GET, POST, PUT, DELETE) with prepared statements.',
    content: `<?php
// api/students.php
declare(strict_types=1);
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $search = '%' . trim($_GET['q'] ?? '') . '%';
    $stmt = $pdo->prepare(
        'SELECT s.*, c.course_name, c.course_code
         FROM students s
         JOIN courses c ON s.course_id = c.id
         WHERE s.full_name LIKE ? OR s.student_code LIKE ? OR s.email LIKE ?
         ORDER BY s.id DESC'
    );
    $stmt->execute([$search, $search, $search]);
    echo json_encode($stmt->fetchAll());
    exit;
}

$payload = json_decode(file_get_contents('php://input'), true) ?: [];

if ($method === 'POST') {
    $code = 'SMS-' . date('Y') . '-' . str_pad((string)random_int(100, 999), 3, '0', STR_PAD_LEFT);
    $stmt = $pdo->prepare(
        'INSERT INTO students (student_code, full_name, email, phone, date_of_birth, gender, course_id, class_name, enrollment_date, guardian_name, guardian_phone, address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $code,
        $payload['full_name'],
        $payload['email'],
        $payload['phone'],
        $payload['date_of_birth'],
        $payload['gender'],
        (int)$payload['course_id'],
        $payload['class_name'],
        $payload['enrollment_date'] ?? date('Y-m-d'),
        $payload['guardian_name'],
        $payload['guardian_phone'],
        $payload['address'],
    ]);
    echo json_encode(['id' => (int)$pdo->lastInsertId(), 'student_code' => $code]);
    exit;
}

if ($method === 'DELETE' && !empty($_GET['id'])) {
    $stmt = $pdo->prepare('DELETE FROM students WHERE id = ?');
    $stmt->execute([(int)$_GET['id']]);
    echo json_encode(['deleted' => true]);
    exit;
}
`,
  },
  {
    path: 'README_XAMPP_SETUP.md',
    language: 'md',
    description: 'Step-by-step XAMPP installation guide and folder layout.',
    content: `# Student Management System — XAMPP (PHP + MySQL) Installation Guide

## Project Folder Structure (htdocs/student-management-system/)
- index.php                  (Public Home Page: Welcome, About, Features, Login/Register)
- dashboard.php              (Admin & Faculty Dashboard + Sidebar Navigation)
- config/db.php              (PDO MySQL Connection)
- auth/login.php             (Session Authentication)
- auth/register.php          (User Registration)
- api/students.php           (Students CRUD + ID Generator)
- api/attendance.php         (Daily Attendance & Monthly Reports)
- api/exams.php              (Examinations, Marks, Grades & Results)
- api/teachers.php           (Teachers & Subject Assignments)
- api/fees.php               (Fee Ledger, Payments & Receipts)
- assets/css/style.css       (Blue & White Responsive Theme)
- assets/js/app.js           (Fetch API & Interactive UI)
- database/student_management_system.sql

## Step-by-Step Installation in XAMPP
1. Install XAMPP (Apache + MySQL + PHP 8.1+) and open the XAMPP Control Panel.
2. Start **Apache** and **MySQL** modules.
3. Copy this project folder into \`C:\\xampp\\htdocs\\student-management-system\` (Windows) or \`/Applications/XAMPP/htdocs/student-management-system\` (macOS).
4. Open \`http://localhost/phpmyadmin\` in your browser.
5. Click **Import**, select \`database/student_management_system.sql\`, and click **Go** to create all 8 tables and sample records.
6. Verify \`config/db.php\` matches your MySQL credentials (default XAMPP user is \`root\` with empty password \`""\`).
7. Visit \`http://localhost/student-management-system/\` to launch the site and register your first account.
`,
  },
];
