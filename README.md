# LearnSphere LMS

LearnSphere LMS is a full-stack Learning Management System connecting **Students**, **Instructors**, and **Administrators**. It supports course discovery, paid and free enrollments (Razorpay), structured lessons/quizzes/assignments/live classes, progress tracking, certificates, discussions, announcements, notifications, and role-based analytics.

---

## Features

- **Students:** Browse and search the course catalog, enroll in free or paid courses (Razorpay checkout), watch lessons, submit quizzes and assignments, join live classes, earn XP/streaks/certificates, verify certificates publicly, review courses, and participate in discussion boards.
- **Instructors:** Create and manage courses, add lessons/quizzes/assignments, schedule live classes, submit courses for admin review, view enrolled students, grade submissions, and track analytics.
- **Administrators:** Manage students and instructors, manage course categories, approve/reject/publish courses, monitor Razorpay transactions and revenue splits (GST + 80/20 split), post announcements, send reminders, review feedback, and view platform activity logs and analytics.

---

## Technology Stack

### Backend (`backend/`)
- **Language & Runtime:** Java 21
- **Framework:** Spring Boot `4.1.0`
- **Security:** Spring Security (stateless JWT using `jjwt 0.12.5`, BCrypt password hashing, RBAC via `@PreAuthorize`)
- **Data Access:** Spring Data JPA / Hibernate
- **Database:** PostgreSQL (`org.postgresql.Driver`)
- **Integrations:** Razorpay (`razorpay-java 1.4.6`), Gmail SMTP (`spring-boot-starter-mail`), OpenPDF (`1.3.39`), `dotenv-java 3.0.0`
- **Build Tool:** Maven (with Maven Wrapper `mvnw` / `mvnw.cmd`)

### Frontend (`frontend/`)
- **Library & Build Tool:** React `18.3.1`, Vite `5.3.4`
- **Routing:** Custom state-based router with URL synchronization (`frontend/src/App.jsx`)
- **Styling:** Vanilla CSS custom design system with dark glassmorphism (`frontend/src/index.css`)
- **PDF Generation:** `jspdf 4.2.1` + `html2canvas 1.4.1`
- **Linting:** ESLint `8.57.0`

---

## High-Level Architecture

- **`backend/`** exposes a stateless REST API under `/api/**` on port `8080` (configurable via `SERVER_PORT`), persists data in PostgreSQL, stores uploaded files locally under `backend/uploads/`, and handles scheduled/async reminders and emails.
- **`frontend/`** is a Single Page Application (SPA) served by Vite on port `5173` in development. It communicates with the backend via `frontend/src/utils/api.js` using Bearer JWT tokens stored in `localStorage`.

For diagrams, data flow, and database schema, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Prerequisites

- **Java Development Kit (JDK) 21**
- **Node.js 18+** and **npm**
- **PostgreSQL** database instance
- **Maven** (or use the bundled `backend/mvnw` / `backend/mvnw.cmd`)
- **Razorpay** account keys (optional for testing free courses, required for paid checkout)
- **Gmail SMTP** app password (required for emails/reminders/password reset)

---

## Installation & Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kingsly-jr/Learning-Management-System.git
cd Learning-Management-System
```

### 2. Configure Backend Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your credentials:

```env
SERVER_PORT=8080

DB_URL=jdbc:postgresql://your-db-host:5432/your-db-name?sslmode=require
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRATION_MS=86400000

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-char-app-password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

> **Note:** `BackendApplication.java` automatically loads `.env` via `dotenv-java` into Java system properties. `JwtTokenProvider.java` requires `JWT_SECRET` (minimum 32 bytes for HS256) and fails fast at startup if unset. File uploads use Cloudinary (`CLOUDINARY_*` variables).

### 3. Start the Backend

```bash
cd backend
# Windows
.\mvnw.cmd spring-boot:run
# macOS / Linux
./mvnw spring-boot:run
```

The backend API runs at `http://localhost:8080`.

### 4. Install Frontend Dependencies & Start Dev Server

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

> **API Base URL Note:** `frontend/src/utils/api.js` reads `import.meta.env.VITE_API_BASE` and defaults to `/api`, which `frontend/vite.config.js` proxies to `http://localhost:8080` in development. See `frontend/.env.example`.

---

## Verified Commands

### Backend (`backend/`)

| Task | Command (Windows) | Command (Unix) |
|---|---|---|
| Run dev server | `.\mvnw.cmd spring-boot:run` | `./mvnw spring-boot:run` |
| Run tests | `.\mvnw.cmd test` | `./mvnw test` |
| Build JAR (skip tests) | `.\mvnw.cmd clean package -DskipTests` | `./mvnw clean package -DskipTests` |
| Build JAR (with tests) | `.\mvnw.cmd clean package` | `./mvnw clean package` |

### Frontend (`frontend/`)

| Task | Command |
|---|---|
| Install dependencies | `npm install` |
| Start dev server | `npm run dev` |
| Lint code | `npm run lint` |
| Build production bundle | `npm run build` |
| Preview production build | `npm run preview` |

---

## Database Setup

Database schema is managed by **Flyway** (`backend/src/main/resources/db/migration/`):

```properties
spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.flyway.baseline-on-migrate=true
spring.flyway.baseline-version=0
```

- `V1__initial_schema.sql` defines the baseline PostgreSQL schema matching all JPA entities.
- `V2__seed_roles.sql` idempotently seeds `ADMIN`, `INSTRUCTOR`, and `STUDENT` roles.
- `AppDatabaseInitializer` ensures the default admin account (`kingsly`) is created only if missing (without overwriting an existing password).

---

## Production Build & Deployment

### Backend (Docker)
`backend/Dockerfile` builds a multi-stage container image using `maven:3.9.9-eclipse-temurin-21` and runs it on `eclipse-temurin:21`, exposing port `8080`:

```bash
cd backend
docker build -t learnsphere-backend .
docker run -p 8080:8080 --env-file .env learnsphere-backend
```

### Frontend (Static SPA Hosting)
Run `npm run build` inside `frontend/` to generate `frontend/dist/`. SPA fallback routing is preconfigured for Vercel (`frontend/vercel.json`) and Render/Netlify-style hosts (`frontend/public/_redirects`).

---

## Project Folder Structure

```text
Project LMS/
├── AGENTS.md                 # Central instructions for AI coding agents
├── README.md                 # Setup, commands, and getting started
├── docs/
│   ├── PROJECT_OVERVIEW.md   # Purpose, roles, features, scope, and status
│   ├── PRD.md                # Functional requirements and business rules
│   ├── ARCHITECTURE.md       # System architecture, APIs, DB schema, diagrams
│   ├── DEVELOPMENT_GUIDELINES.md # Coding, security, testing, and Git rules
│   └── DESIGN.md             # Color palette, typography, spacing, UI standards
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   ├── .env.example
│   ├── uploads/              # Local uploaded files (runtime)
│   └── src/
│       ├── main/java/com/lms/backend/
│       │   ├── BackendApplication.java
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   └── service/
│       ├── main/resources/application.properties
│       └── test/java/com/lms/backend/BackendApplicationTests.java
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── vercel.json
    ├── public/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── utils/api.js
        ├── components/
        └── pages/
```

---

## Troubleshooting

- **Backend fails to start (`DB_URL` missing):** Ensure `backend/.env` exists and defines `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.
- **CORS errors from frontend:** Confirm your frontend origin is listed in `WebConfig.java` (`http://localhost:5173`, `http://127.0.0.1:5173`, `https://learning-management-system-1-79m3.onrender.com`).
- **Frontend calls wrong backend:** Check `API_BASE` in `frontend/src/utils/api.js` (currently hardcoded to `http://localhost:8080/api`).
- **401 reload loop:** Expired or invalid JWT tokens in `localStorage` (`lms_token`) trigger a logout and page reload inside `apiFetch()`. Clear `localStorage` if stuck.
- **Email sending fails:** Verify `MAIL_USERNAME` and a valid 16-character Gmail app password in `MAIL_PASSWORD`.

---

## Documentation

- [AI Agent Instructions (`AGENTS.md`)](AGENTS.md)
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Product Requirements Document (PRD)](docs/PRD.md)
- [Technical Architecture](docs/ARCHITECTURE.md)
- [Development Guidelines](docs/DEVELOPMENT_GUIDELINES.md)
- [Design System](docs/DESIGN.md)
