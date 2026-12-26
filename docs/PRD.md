# Product Requirements Document (PRD) — LearnSphere LMS

## 1. Product Introduction

LearnSphere LMS is a multi-role online learning platform supporting course publishing, structured learning content, assessments, live sessions, Razorpay payments, verifiable certificates, community discussions, and administrative analytics.

## 2. Product Vision

Deliver a unified, reliable, and role-segmented learning ecosystem where learners achieve measurable progress, instructors efficiently manage coursework, and administrators govern quality, users, and revenue.

## 3. Business Objectives

- Streamline course creation, review, approval, and publication.
- Monetize courses via Razorpay with automated GST (`18.0%`) and revenue-split (`80.0%` Admin / `20.0%` Instructor) accounting.
- Increase learner engagement through progress tracking, XP, streaks, leaderboards, and certificates.
- Provide actionable operational metrics to Admins and Instructors.

## 4. Target Users & 5. User Personas

- **Student Learner:** Registers publicly, discovers courses, completes lessons/quizzes/assignments, and earns verifiable certificates.
- **Course Instructor:** Created/managed by Admin, authors courses, uploads materials, hosts live classes, and grades student submissions.
- **Platform Administrator:** Oversees user lifecycle, course approvals, categories, finances, announcements, and feedback.

## 6. User Roles and Permissions

| Capability | Public | STUDENT | INSTRUCTOR | ADMIN |
|---|:---:|:---:|:---:|:---:|
| Browse public catalog & categories | ✅ | ✅ | ✅ | ✅ |
| View course detail, lessons, reviews, rating summary | ✅ | ✅ | ✅ | ✅ |
| Verify certificate by code | ✅ | ✅ | ✅ | ✅ |
| Register student account | ✅ | — | — | — |
| Enroll & pay for courses (Razorpay) | — | ✅ | — | — |
| Complete lessons, attempt quizzes, submit assignments | — | ✅ | — | — |
| Generate/download own certificates | — | ✅ | — | — |
| Post course reviews | — | ✅ | — | — |
| Create/update/delete courses & submit for review | — | — | ✅ | ✅ (CRUD/publish) |
| Manage lessons & assignments | — | — | ✅ | — |
| Manage quizzes | — | — | ✅ | ✅ |
| Schedule live classes | — | — | ✅ | — |
| Grade assignment submissions | — | — | ✅ | ✅ |
| Approve / reject courses | — | — | — | ✅ |
| Full user & category CRUD | — | — | — | ✅ |
| View all transactions & platform analytics | — | — | — | ✅ |
| Manage announcements, reminders & feedback inbox | — | — | — | ✅ |

## 7. Functional Requirements & 9. Feature-by-Feature Specifications

### 7.1 Authentication & Account Recovery
- **Purpose:** Authenticate Students, Instructors, and Admins and enable password resets.
- **Responsible Roles:** Public / All authenticated roles.
- **Preconditions:** Account exists (for login/reset) or unique username/email (for register).
- **Endpoints:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/users/me`, `PUT /api/users/me/update`.
- **Business Logic:** `CustomUserDetailsService` resolves credentials across `admin_users` → `instructors` → `students` by username or email. Passwords are hashed with `BCryptPasswordEncoder`. Successful login returns a signed JWT (`role` claim + username subject).
- **Error Scenarios:** Duplicate username/email (`400`), invalid credentials (`401`), unauthorized access (`403`).
- **Acceptance Criteria:** Users receive a valid Bearer JWT and are routed to the appropriate portal dashboard.

### 7.2 Course Catalog, Authoring & Review Workflow
- **Purpose:** Manage course lifecycle from creation to public listing.
- **Responsible Roles:** Instructor (author & submit), Admin (approve/reject/publish/CRUD), Public/Student (browse).
- **Business Logic:** Courses start with `published = false` and `reviewStatus = "DRAFT"`. Instructors submit courses (`POST /api/courses/{id}/submit-review`), triggering notifications; Admins approve (`POST /api/courses/{id}/approve`) or reject (`POST /api/courses/{id}/reject`).
- **Data Requirements:** `title` (required), `category` (required), `price` (default `0.0`), optional `subtitle`, `description`, `thumbnailUrl`, `instructor`.
- **Acceptance Criteria:** Only published/approved courses appear in the public catalog; instructors cannot self-approve.

### 7.3 Lessons, Quizzes, Assignments & Live Classes
- **Purpose:** Provide structured learning units inside a course.
- **Responsible Roles:** Instructor (create/edit/delete), Student (view/complete/submit).
- **Business Logic:** Lessons belong to a `Course` ordered by `sequenceOrder` with `videoUrl` and `duration`. Quizzes and Assignments belong to a `Lesson`. Live classes store `zoomLink`, start/end times, and link to course/instructor.
- **Validation Rules:** Multipart uploads capped at `50MB`.
- **Acceptance Criteria:** Enrolled students can view course items, mark lessons complete, attempt quizzes, and submit assignments (URL or file upload).

### 7.4 Enrollments & Razorpay Payments
- **Purpose:** Enroll students in free or paid courses and record financial transactions.
- **Responsible Roles:** Student (enroll/pay), Admin (view all transactions).
- **Endpoints:** `POST /api/student/enroll/{courseId}`, `POST /api/student/courses/{courseId}/enroll`, `POST /api/payments/create-order/{courseId}`, `POST /api/payments/verify-payment`, `GET /api/payments/transactions`.
- **Business Logic:** Duplicate enrollments are prevented by unique constraint `(student_id, course_id)` on `enrollments`. Paid orders create `Transaction` rows recording `razorpayOrderId`, `razorpayPaymentId`, `amount`, `status` (`PENDING`, `PAID`, `FAILED`), `gstPercentage` (`18.0`), `gstAmount`, `netRevenue`, `adminPercentage` (`80.0`), `adminEarnings`, `instructorPercentage` (`20.0`), and `instructorEarnings`.
- **Acceptance Criteria:** Verified payments update status to `PAID`, grant enrollment, and appear in Admin Payments.

### 7.5 Progress Tracking, Gamification & Certificates
- **Purpose:** Track course completion and issue verifiable certificates.
- **Responsible Roles:** Student (complete lessons, generate/download certificates), Public (verify certificate).
- **Business Logic:** `Enrollment` stores `progressPercentage`, `completedLessonIds` (`enrollment_completed_lessons`), `certificateGenerated`, and `completedAt`. `Student` tracks `xp`, `currentStreak`, `learningHours`, and `lastActiveDate`. `Certificate` stores a unique `certificateCode` linked 1-to-1 with `Enrollment`.
- **Acceptance Criteria:** Students can verify certificates publicly via code and download generated PDFs.

### 7.6 Discussions, Reviews, Feedback & Announcements
- **Purpose:** Enable communication, course ratings, and platform broadcasts.
- **Business Logic:** Course discussion threads support replies. Students can rate/review courses; rating summaries are publicly readable. Admins publish targeted announcements (`targetAudience`) and manage feedback read/reply states.

## 8. Non-Functional Requirements

- **Security:** Stateless JWT authentication, BCrypt password hashing, RBAC via `@PreAuthorize`, CORS restricted to configured origins.
- **Performance:** 20-second frontend in-memory GET cache (`apiFetch`), 30-second notification polling interval.
- **Reliability:** Global exception handling returning structured JSON `ErrorResponse` objects.
- **Usability:** Dark glassmorphic UI with toast notifications and responsive breakpoints at `992px` and `768px`.

## 10. User Workflows

- See [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md#10-core-user-workflows) for high-level Student, Instructor, and Admin flows.

## 11. Business Rules

1. One enrollment per `(student_id, course_id)` pair.
2. Default GST is `18.0%`; default revenue split is `80.0%` Admin / `20.0%` Instructor.
3. Course review statuses govern publication visibility (`DRAFT` → submitted → approved/rejected).
4. Certificate codes must be unique across all `certificates`.
5. Admin accounts take lookup precedence over Instructors and Students during login resolution.

## 12. Data Requirements, 13. Input Validation & 14. Error Handling

- Validation uses `spring-boot-starter-validation` (`MethodArgumentNotValidException` handled in `GlobalExceptionHandler.java`).
- Structured error payload (`ErrorResponse`): `{ timestamp, status, error, message }`.
- Frontend handles `401` by clearing `localStorage` (`lms_token`, `lms_user`) and reloading.

## 15. Authentication & 16. Authorization Requirements

- Stateless session policy (`SessionCreationPolicy.STATELESS`).
- JWT passed in `Authorization: Bearer <token>`.
- Method-level role guards via `@EnableMethodSecurity` and `@PreAuthorize`.

## 17. API Requirements & 18. Database Requirements

- Full endpoint catalog and database entity schema are documented in [ARCHITECTURE.md](ARCHITECTURE.md).

## 19. Security Requirements

- **Implemented Controls:**
  - `/api/cleanup-db`, `/api/reset-instructors`, and `/api/seed-data-now` are excluded from `.permitAll()` and gated behind `@Profile("dev")` + `@PreAuthorize("hasRole('ADMIN')")`.
  - `JwtTokenProvider.java` requires `JWT_SECRET` (≥ 32 bytes) from environment variables and fails fast at startup if missing.
  - `/api/student/certificates/*/download` requires `@PreAuthorize("hasRole('STUDENT')")` consistently in both `SecurityConfig.java` and `StudentActionController.java`.
  - `FileUploadController.java` checks for path traversal on local legacy downloads and stores new uploads in Cloudinary.

## 20. Performance Requirements & 21. Accessibility Requirements

- Keep API responses compact using DTOs.
- Maintain responsive layout support on mobile (`≤768px`), tablet (`≤992px`), and desktop viewports.
- **Needs Verification:** Formal WCAG contrast auditing (especially muted text on dark surfaces and glass backgrounds) and keyboard-only navigation audits have not been executed.

## 22. Acceptance Criteria

A feature is accepted when its backend endpoint(s) enforce proper RBAC, validate input, persist/retrieve accurate DTOs, update the UI consistently with [DESIGN.md](DESIGN.md), and pass relevant build/lint/test checks.

## 23. Current Limitations & 24. Future Requirements

- Limited automated test coverage (only `BackendApplicationTests.java`).
- No formal migration tool (Flyway/Liquibase).
- Hardcoded frontend `API_BASE` URL.
- Badge awarding UI and formal accessibility verification need confirmation/expansion.

## Related Documentation

- [Project Overview](PROJECT_OVERVIEW.md)
- [Technical Architecture](ARCHITECTURE.md)
- [Design System](DESIGN.md)
