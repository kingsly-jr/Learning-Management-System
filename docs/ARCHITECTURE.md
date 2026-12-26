# Technical Architecture — LearnSphere LMS

## 1. Architecture Overview

LearnSphere LMS is a **monorepo full-stack web application** consisting of:

- **Backend (`backend/`):** Layered Spring Boot `4.1.0` REST API (Java 21) with stateless JWT authentication, Spring Data JPA/Hibernate persistence on PostgreSQL, Razorpay payment integration, Gmail SMTP mail delivery, OpenPDF certificate generation, scheduled reminders, and local file storage (`backend/uploads/`).
- **Frontend (`frontend/`):** React `18.3.1` + Vite `5.3.4` Single Page Application (SPA) with a custom state-based router (`frontend/src/App.jsx`), Vanilla CSS design system (`frontend/src/index.css`), `fetch`-based API client with 20s in-memory GET caching (`frontend/src/utils/api.js`), and client-side PDF generation (`jspdf` + `html2canvas`).

## 2. Architecture Principles

- Separation of concerns across Controller → Service → Repository → Entity layers.
- DTO-driven API contracts (entities are not exposed directly over HTTP).
- Stateless backend authentication using signed Bearer JWTs.
- Single-page frontend shell with role-aware navigation and URL synchronization.

## 3. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Backend Runtime | Java | 21 |
| Backend Framework | Spring Boot | `4.1.0` (`spring-boot-starter-webmvc`, `data-jpa`, `security`, `validation`, `mail`) |
| Database | PostgreSQL | `org.postgresql.Driver`, `ddl-auto=update` |
| Auth / JWT | `io.jsonwebtoken:jjwt-*` | `0.12.5` (HMAC-SHA key) |
| Payments | `com.razorpay:razorpay-java` | `1.4.6` |
| Server PDF | `com.github.librepdf:openpdf` | `1.3.39` |
| Env Loading | `io.github.cdimascio:dotenv-java` | `3.0.0` |
| Frontend Framework | React / React DOM | `18.3.1` |
| Frontend Bundler | Vite | `5.3.4` |
| Client PDF | `jspdf` / `html2canvas` | `4.2.1` / `1.4.1` |
| Linter | ESLint | `8.57.0` |

## 4. System Architecture Diagram

```mermaid
flowchart LR
    Browser["Browser (React 18 SPA)"] -->|HTTPS / HTTP JSON + Bearer JWT| API["Spring Boot 4.1.0 REST API (:8080)"]
    Browser -->|Checkout JS| RazorpayUI["Razorpay Checkout"]
    API -->|JPA / Hibernate| PG[("PostgreSQL Database")]
    API -->|Orders & Verification| RazorpayAPI["Razorpay API"]
    API -->|SMTP TLS :587| Gmail["Gmail SMTP"]
    API -->|Read / Write| Disk["Local Disk (backend/uploads/)"]
```

## 5. Application Structure

### Backend (`backend/src/main/java/com/lms/backend/`)
- `BackendApplication.java` — Entry point; loads `.env` via `dotenv-java`, enables `@EnableAsync` and `@EnableScheduling`.
- `config/` — `SecurityConfig`, `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `WebConfig`, `AppDatabaseInitializer`, `DataSeeder`.
- `controller/` — 18 REST controllers.
- `dto/` — 35+ DTO classes.
- `entity/` — 25+ JPA entities (`BaseUser` inheritance for `AdminUser`, `Instructor`, `Student`).
- `exception/` — `GlobalExceptionHandler`, `ErrorResponse`.
- `repository/` — Spring Data JPA repositories.
- `service/` & `service/impl/` — Business logic, email, PDF generation, file storage, payments, and scheduled reminders.

### Frontend (`frontend/src/`)
- `main.jsx` — React root mount.
- `App.jsx` — Auth state, custom state-based router, URL sync, toast container, 30s notification polling.
- `index.css` — Complete design tokens, glassmorphic styles, responsive media queries (1,244 lines).
- `utils/api.js` — `apiFetch()` wrapper with Bearer JWT injection, 401 handler, 20s in-memory GET cache, and `esc()` HTML escaping helper.
- `components/` — `Sidebar`, `NotificationBell`, `DiscussionBoard`, `CertificateGenerator`, `SearchableSelect`, `StudentRegistrationForm`, and dashboard mock components (`AdminDashboardMock`, `InstructorDashboardMock`, `StudentDashboardMock`).
- `pages/` — 20 page components covering public, student, instructor, and admin workflows.

## 6. Frontend Architecture & 10. Routing Structure

Instead of `react-router-dom`, `frontend/src/App.jsx` maintains `currentPage`, `currentParams`, and `navigationHistory` state, synchronized with `window.history.pushState`:

- **Unauthenticated routes:** `/admin` (`AdminLogin`), `/instructor` (`InstructorLogin`), `course-detail`, `verify-certificate`, `register`, default (`LandingPage`).
- **Authenticated routes:** `dashboard`, `student-profile`, `verify-certificate`, `course-detail`, `lesson-workspace`, `student-lesson-view`, `my-learning`, `catalog`, `certificates`, `my-courses` / `create-course` / `edit-course` / `instructor-students`, `admin-courses`, `admin-users`, `admin-add-instructor` / `admin-edit-instructor` / `admin-view-instructor`, `admin-add-student`, `admin-cats`, `admin-payments`, `admin-announcements`, `payment-success`.

## 7. Backend Architecture & 9. API Architecture

| Controller | Base Path | Notable Endpoints / Access |
|---|---|---|
| `AuthController` | `/api/auth` | `POST /register`, `/login`, `/forgot-password`, `/reset-password`; `GET /instructors` (public) |
| `UserController` | `/api/users` | `/profile`, `/me`, `/me/update`, `GET /public/instructors` (public); Admin CRUD & enrollments |
| `CourseController` | `/api` | Categories CRUD (Admin), Courses CRUD/publish/thumbnail, review workflow (`/submit-review`, `/approve`, `/reject`), `/courses/public` |
| `CourseItemController` | `/api/courses/{courseId}` | Lessons, Quizzes, Assignments CRUD |
| `CourseReviewController` | `/api/courses` | Reviews & rating summaries |
| `StudentActionController` | `/api/student` | Enroll, complete lesson, quiz attempts, assignment submissions & grading, certificates generate/list/verify/download |
| `StudentDashboardController` | `/api/student/dashboard` | `/data`, `/leaderboard` |
| `InstructorController` | `/api/instructor` | `/submissions`, `/dashboard/data`, `/live-classes` |
| `PaymentController` | `/api/payments` | `POST /create-order/{courseId}`, `POST /verify-payment`, `GET /transactions` (Admin) |
| `DiscussionController` | `/api/discussions` | Course threads & replies |
| `FeedbackController` | `/api/feedbacks` | Submit feedback (`STUDENT`/`INSTRUCTOR`); Admin list/read/reply/delete |
| `AnnouncementController` | `/api/announcements` | `GET` (authenticated); `POST`/`DELETE` (Admin) |
| `NotificationController` | `/api/notifications` | List, unread count, mark read, clear all |
| `AnalyticsController` | `/api/analytics` | `/admin`, `/instructor`, `/student` |
| `AdminActivityLogController` | `/api/admin/activities` | `GET` (Admin) |
| `AdminReminderController` | `/api/admin/reminders` | `POST /send` (Admin) |
| `FileUploadController` | `/api/files` | `POST /upload`, `GET /download/{fileName:.+}` (public download) |
| `DataCleanupController` | `/api/cleanup-db` | `GET` — Guarded with `@Profile("dev")` + `@PreAuthorize("hasRole('ADMIN')")` |
| `SeedController` | `/api` | `GET /seed-data-now`, `GET /reset-instructors` — Guarded with `@Profile("dev")` + `@PreAuthorize("hasRole('ADMIN')")` |

## 8. Database Architecture & 17. Schema Relationships

```mermaid
erDiagram
    ROLES ||--o{ ADMIN_USERS : assigns
    ROLES ||--o{ INSTRUCTORS : assigns
    ROLES ||--o{ STUDENTS : assigns
    CATEGORIES ||--o{ COURSES : contains
    INSTRUCTORS ||--o{ COURSES : teaches
    COURSES ||--o{ LESSONS : has
    LESSONS ||--o{ QUIZZES : has
    LESSONS ||--o{ ASSIGNMENTS : has
    QUIZZES ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ OPTIONS : offers
    STUDENTS ||--o{ ENROLLMENTS : enrolls
    COURSES ||--o{ ENROLLMENTS : tracks
    ENROLLMENTS ||--o| CERTIFICATES : issues
    STUDENTS ||--o{ TRANSACTIONS : pays
    COURSES ||--o{ TRANSACTIONS : purchases
    STUDENTS ||--o{ ASSIGNMENT_SUBMISSIONS : submits
    ASSIGNMENTS ||--o{ ASSIGNMENT_SUBMISSIONS : receives
    STUDENTS ||--o{ QUIZ_ATTEMPTS : attempts
    QUIZZES ||--o{ QUIZ_ATTEMPTS : records
    COURSES ||--o{ LIVE_CLASSES : schedules
```

Additional tables include `activity_logs`, `admin_activity_logs`, `announcements`, `notifications`, `enrollment_completed_lessons` (`@ElementCollection`), `discussion_threads`, `discussion_replies`, `course_reviews`, `feedbacks`, `badges`, and `student_badges`.

## 11. Component Architecture, 12. Service Layer & 13. State Management

- **State Management:** React `useState` / `useEffect` in `App.jsx` and page components, backed by `localStorage` (`lms_token`, `lms_user`) and a 20-second `Map`-based GET cache in `frontend/src/utils/api.js`.
- **Service Layer:** Interfaces in `backend/src/main/java/com/lms/backend/service/` with implementations under `service/impl/`.

## 14. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant U as React SPA
    participant F as JwtAuthenticationFilter
    participant C as AuthController
    participant S as CustomUserDetailsService
    participant J as JwtTokenProvider
    U->>C: POST /api/auth/login (username/email, password)
    C->>S: loadUserByUsername (Admin -> Instructor -> Student)
    S-->>C: UserDetails + ROLE_*
    C->>J: generateToken(Authentication)
    J-->>U: Signed JWT (subject=username, claim role)
    U->>F: Subsequent request with Authorization: Bearer <JWT>
    F->>J: validateToken(JWT) & getUsernameFromJWT
    F->>S: loadUserByUsername
    F-->>U: Request proceeds with SecurityContext populated
```

## 15. Middleware & 16. Data Flow

- **Backend filter:** `JwtAuthenticationFilter` (`OncePerRequestFilter`) extracts Bearer tokens, validates them, and populates `SecurityContextHolder`.
- **CORS & Static files:** `WebConfig.java` allows `http://localhost:5173`, `http://127.0.0.1:5173`, and `https://learning-management-system-1-79m3.onrender.com`, and serves `/uploads/**` from disk.
- **Exception handling:** `GlobalExceptionHandler` (`@RestControllerAdvice`) translates `IllegalArgumentException` (`400`), `BadCredentialsException` (`401`), `AccessDeniedException` (`403`), `MethodArgumentNotValidException` (`400`), and `Exception` (`500`) into `ErrorResponse`.

## 18. Database Indexes & Query Strategy

- Unique constraints exist on `users`/`BaseUser` (`username`, `email`), `roles.name`, `categories.name`, `certificates.certificate_code`, and `enrollments (student_id, course_id)`.
- `spring.jpa.open-in-view=false` is enabled.
- **Note:** `Enrollment.completedLessonIds` uses `FetchType.EAGER` and `BaseUser.role` uses `FetchType.EAGER`. Other `@ManyToOne` relationships generally use `FetchType.LAZY`.

## 19. External Integrations

- Razorpay (`com.razorpay:razorpay-java`, `checkout.razorpay.com`)
- Gmail SMTP (`smtp.gmail.com:587` with STARTTLS)
- PostgreSQL (SSL supported via `DB_URL`)

## 20. Error Handling & 21. Security Architecture

**Security Hardening Applied:**

1. `GET /api/cleanup-db` (`DataCleanupController.java`) and `GET /api/seed-data-now` / `GET /api/reset-instructors` (`SeedController.java`) are removed from `.permitAll()` and gated behind `@Profile("dev")` + `@PreAuthorize("hasRole('ADMIN')")`.
2. `JwtTokenProvider.java` loads `JWT_SECRET` (required, ≥ 32 bytes) and `JWT_EXPIRATION_MS` from environment/properties and fails fast if invalid or missing.
3. `/api/student/certificates/*/download` is removed from `.permitAll()` so it aligns with `@PreAuthorize("hasRole('STUDENT')")` in `StudentActionController.java`.
4. `AppDatabaseInitializer.java` no longer force-resets the admin (`kingsly`) password or drops `badges`/`student_badges` tables on startup.
5. `FileUploadController.java` validates resolved download paths against path traversal and delegates uploads to Cloudinary via `FileStorageServiceImpl.java`.
6. `GlobalExceptionHandler.handleGeneralException` returns a generic message on HTTP 500 instead of exposing `ex.getMessage()`.

## 22. Performance Considerations

- 20-second in-memory GET cache reduces duplicate frontend reads.
- 30-second notification polling balances freshness with server load.
- Local disk uploads do not scale horizontally across multiple container instances.

## 23. Environment Configuration, 24. Build Process & 25. Deployment Architecture

- **Backend `.env` variables:** `SERVER_PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` (plus `JWT_SECRET` and `JWT_EXPIRATION_MS` documented in `.env.example`).
- **Docker:** `backend/Dockerfile` builds the Spring Boot JAR with Maven (`maven:3.9.9-eclipse-temurin-21`) and runs on `eclipse-temurin:21`.
- **Frontend hosting:** Static `frontend/dist/` bundle with SPA fallback rewrites in `frontend/vercel.json` and `frontend/public/_redirects`.

## 26. Testing Architecture

- Backend includes `BackendApplicationTests.java`, `JwtTokenProviderTest.java` (4 tests), and `FileStorageServiceImplTest.java` (3 tests).
- Frontend has no automated test runner or ESLint config file (`.eslintrc.*`) configured yet.

## 27. Architectural Limitations & 28. Future Considerations

- Custom state-based router does not cover deep-linked routes cleanly for all instructor/admin sub-pages (they push `/admin` or `/instructor`).
- `frontend/src/utils/api.js` hardcodes `API_BASE = 'http://localhost:8080/api'`, diverging from `vite.config.js` proxy target.
- No Flyway/Liquibase migrations or centralized object storage.
- `User.java` exists alongside `BaseUser` / `AdminUser` / `Instructor` / `Student` hierarchy; verify whether it is still actively referenced before touching.

## Related Documentation

- [Project Overview](PROJECT_OVERVIEW.md)
- [Product Requirements Document](PRD.md)
- [Development Guidelines](DEVELOPMENT_GUIDELINES.md)
