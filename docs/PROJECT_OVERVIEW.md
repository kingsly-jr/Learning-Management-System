# Project Overview — LearnSphere LMS

## 1. Project Introduction

**LearnSphere LMS** is a full-stack Learning Management System designed to deliver online courses with structured lessons, quizzes, assignments, live classes, paid and free enrollments, verifiable completion certificates, and role-specific dashboards for **Students**, **Instructors**, and **Administrators**.

## 2. Project Background

The application is structured as a monorepo combining a **Spring Boot 4.1.0** (Java 21) REST backend with a **React 18.3.1** (Vite 5.3.4) single-page application (SPA) frontend backed by **PostgreSQL**. The frontend was migrated from separate multi-page HTML entry points into a unified SPA (as noted in the deprecated `frontend/admin-login.html`).

## 3. Problem Statement

Educational platforms need a single system where administrators can govern users, categories, course quality, and revenue; instructors can author structured content and grade learner submissions; and students can discover courses, learn interactively, track progress, and earn verifiable credentials.

## 4. Project Vision

Provide a clean, modern, role-aware LMS platform with a dark glassmorphic interface, automated enrollment and payment tracking, gamified student motivation (XP, streaks, leaderboard, badges), and clear operational oversight for platform administrators.

## 5. Project Objectives

- Enable end-to-end course lifecycle management (draft → submit for review → admin approve/reject → publish).
- Support both free and Razorpay-powered paid enrollments with transparent GST and revenue-split tracking.
- Give students a focused learning workspace combining video lessons, quizzes, assignments, discussions, and progress tracking.
- Issue verifiable completion certificates (both server-side via OpenPDF and client-side via `jsPDF` + `html2canvas`).
- Maintain role-based access control (RBAC) across Student, Instructor, and Admin workflows.
- Automate notifications and scheduled email reminders.

## 6. Target Audience

- **Students / Learners:** Individuals browsing courses, enrolling, completing coursework, and earning certificates.
- **Instructors / Educators:** Subject-matter experts creating curricula, scheduling live sessions, and grading assignments.
- **Platform Administrators:** Operators managing user accounts, categories, course approvals, payments, announcements, feedback, and platform analytics.

## 7. User Roles

| Role | Table | Primary Responsibilities |
|---|---|---|
| **Student** (`STUDENT`) | `students` | Browse catalog, register/login, enroll/pay, complete lessons/quizzes/assignments, earn XP/streaks/certificates, review courses, post discussions |
| **Instructor** (`INSTRUCTOR`) | `instructors` | Create/edit courses, add lessons/quizzes/assignments, schedule live classes, submit courses for review, view enrolled students, grade submissions |
| **Admin** (`ADMIN`) | `admin_users` | Manage students/instructors/categories, approve/reject/publish courses, monitor transactions and revenue splits, publish announcements, handle feedback, send reminders, inspect analytics & activity logs |

## 8. Main Features & 9. Feature Descriptions

| Module | Description | Status |
|---|---|---|
| **Authentication & Account Management** | Register, login (username or email), JWT issuance, forgot/reset password via email, profile updates | Implemented |
| **Course Catalog & Categories** | Public course browsing, category filtering, category CRUD (Admin), course details & rating summary | Implemented |
| **Course Authoring & Review Workflow** | Instructors create/update courses, upload thumbnails, submit for review; Admins approve/reject/publish | Implemented |
| **Curriculum Items** | Lessons (video URL, duration, ordering), quizzes (questions/options/attempts), assignments (instructions, file upload, max score, due date) | Implemented |
| **Live Classes** | Instructors schedule live classes with start/end times and Zoom links | Implemented |
| **Enrollments & Payments** | Free enrollment and Razorpay paid order creation + verification, `Transaction` records with 18% GST and 80%/20% Admin/Instructor revenue split | Implemented |
| **Student Progress & Gamification** | Lesson completion tracking, progress percentage, XP, current streak, learning hours, leaderboard, badges | Implemented (badges entity/repository exist; full UI coverage needs verification) |
| **Certificates & Verification** | Certificate generation upon completion, public verification by code (`/api/student/certificates/verify/{code}`), server/client PDF download | Implemented |
| **Discussions & Course Reviews** | Threaded course discussions and replies; student ratings/reviews and summary | Implemented |
| **Feedback, Announcements & Notifications** | Admin announcements by audience, user feedback with admin reply/read status, 30s polled in-app notifications | Implemented |
| **Analytics & Activity Logs** | Role-specific analytics endpoints (`/admin`, `/instructor`, `/student`) and audit logs (`admin_activity_logs`, `activity_logs`) | Implemented |
| **Scheduled Reminders** | `ReminderSchedulerService` + manual admin trigger `/api/admin/reminders/send` | Implemented |

## 10. Core User Workflows

1. **Student Learning Flow:** Visit Landing Page → Register/Login → Browse Catalog → View Course Detail → Enroll (free) or Pay via Razorpay → Watch Lessons & Complete → Attempt Quizzes / Submit Assignments → Reach 100% Progress → Generate & Download Certificate → Verify Certificate publicly.
2. **Instructor Course Flow:** Login via `/instructor` → Create Course (draft) → Add Lessons, Quizzes, Assignments & Live Classes → Submit Course for Review → Admin approves → Course becomes published → View Enrolled Students & Grade Submissions → Monitor Instructor Analytics.
3. **Admin Governance Flow:** Login via `/admin` → Manage Categories, Students & Instructors → Review Pending Courses (Approve/Reject) → Monitor Razorpay Transactions & Revenue Splits → Post Announcements & Reply to Feedback → Send Reminders → Monitor Activity Logs & Analytics.

## 11. System Capabilities

- Stateless JWT-based authentication across three distinct user tables (`admin_users`, `instructors`, `students`) sharing `BaseUser`.
- File upload and download API with 50 MB multipart limits stored locally in `backend/uploads/`.
- Async email delivery via Spring Mail (Gmail SMTP) and `@EnableScheduling` background reminders.
- In-memory 20-second GET cache in the frontend API client with automatic mutation invalidation.

## 12. Technology Stack

- **Backend:** Java 21, Spring Boot `4.1.0`, Spring Security, Spring Data JPA (Hibernate), PostgreSQL, `jjwt 0.12.5`, `razorpay-java 1.4.6`, `openpdf 1.3.39`, `dotenv-java 3.0.0`, Maven.
- **Frontend:** React `18.3.1`, Vite `5.3.4`, Vanilla CSS, `jspdf 4.2.1`, `html2canvas 1.4.1`, ESLint `8.57.0`.

## 13. High-Level Architecture

Monorepo with `backend/` (layered Spring Boot REST API) and `frontend/` (React SPA using a custom state-based router). See [ARCHITECTURE.md](ARCHITECTURE.md) for diagrams and module details.

## 14. External Integrations

- **PostgreSQL:** Primary relational database.
- **Razorpay:** Payment order creation, checkout (`https://checkout.razorpay.com/v1/checkout.js` in `frontend/index.html`), and payment verification.
- **Gmail SMTP:** Transactional emails (password resets, reminders).
- **Google Fonts:** `Inter` and `Space Grotesk` loaded in `frontend/src/index.css`.

## 15. Project Scope & 16. Out-of-Scope Functionality

- **In scope:** Full LMS web application (student portal, instructor workspace, admin panel, payments, certificates, discussions, notifications, analytics).
- **Out of scope / not present in repository:** Native mobile apps, external cloud object storage (S3/Cloudinary — local disk `uploads/` is used), automated CI/CD pipelines, Flyway/Liquibase migrations, WebSocket real-time server (even though `/ws-endpoint/**` is listed in `SecurityConfig.java`).

## 17. Current Implementation Status

- **Implemented:** Core backend REST API (18 controllers), 25+ JPA entities, full React SPA (20 pages, 9 components), Razorpay integration, JWT auth, certificates, discussions, notifications, analytics, Docker build.
- **Partially Implemented / Inconsistent:**
  - `JWT_SECRET` exists in `.env.example`, but `JwtTokenProvider.java` still uses a hardcoded secret.
  - `frontend/vite.config.js` proxies `/api` to Render while `frontend/src/utils/api.js` hardcodes `http://localhost:8080/api`.
  - `/api/student/certificates/*/download` is permitted in `SecurityConfig.java` but annotated `@PreAuthorize("hasRole('STUDENT')")` in `StudentActionController.java`.
- **Not Implemented:** Comprehensive unit/integration test suite (only default `BackendApplicationTests.java` exists), frontend automated tests, database migration scripts, centralized env-based API URL configuration.

## 18. Known Limitations

- Critical security gaps exist in unauthenticated utility endpoints (`GET /api/cleanup-db`, `GET /api/reset-instructors`) and hardcoded JWT signing key.
- Local file uploads (`backend/uploads/`) are ephemeral on containerized hosts without persistent volumes.
- `spring.jpa.hibernate.ddl-auto=update` is unsuitable for strict production schema evolution.
- `frontend/admin-login.html` is deprecated and left in place.
- Minimal automated test coverage.

## 19. Future Improvement Opportunities

- Lock down or remove `/api/cleanup-db`, `/api/reset-instructors`, and `/api/seed-data-now`.
- Externalize `JWT_SECRET` to environment variables and fail fast if unset in production.
- Move frontend `API_BASE` to `import.meta.env.VITE_API_BASE`.
- Introduce Flyway/Liquibase database migrations.
- Move file uploads to object storage (e.g., S3-compatible).
- Add backend integration tests and frontend component/E2E tests.

## 20. Related Documentation

- [Product Requirements Document](PRD.md)
- [Technical Architecture](ARCHITECTURE.md)
- [Setup & Getting Started](../README.md)
