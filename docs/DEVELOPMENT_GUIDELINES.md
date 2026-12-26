# Development Guidelines — LearnSphere LMS

## 1. Development Philosophy

Make minimal, well-scoped, verifiable changes that respect the existing architecture, DTO contracts, and visual design system. Never replace working frameworks, routers, or libraries without explicit approval.

## 2. Project Architecture Rules

- Keep backend and frontend responsibilities strictly separated.
- Follow the existing layered Spring Boot flow: `controller` → `service` (`service/impl`) → `repository` → `entity`.
- Use DTOs for all request/response payloads; never return raw JPA entities from controllers.
- Reuse existing React components and `frontend/src/utils/api.js` (`apiFetch`) rather than duplicating HTTP logic.

## 3. Folder Organization

- Backend Java packages live under `backend/src/main/java/com/lms/backend/`: `config`, `controller`, `dto`, `entity`, `exception`, `repository`, `service`, `service/impl`.
- Frontend source lives under `frontend/src/`: `components/`, `pages/`, `utils/`, `App.jsx`, `main.jsx`, `index.css`.
- Documentation lives solely in root (`AGENTS.md`, `README.md`) and `docs/`.

## 4. Naming Conventions & 5. File Naming Conventions

- **Java classes & files:** `PascalCase` (e.g., `CourseController.java`, `CourseServiceImpl.java`, `CourseDTO.java`).
- **REST paths:** Lowercase kebab-case plural resources under `/api/` (e.g., `/api/student/courses/{courseId}/lessons/{lessonId}/complete`).
- **Database tables/columns:** Lowercase `snake_case` via `@Table(name = "...")` and `@Column(name = "...")`.
- **React components & pages:** `PascalCase.jsx` (e.g., `CourseDetail.jsx`, `NotificationBell.jsx`).
- **Frontend utilities:** `camelCase.js` (e.g., `api.js`).
- **CSS classes & custom properties:** `kebab-case` (e.g., `.sidebar-nav`, `--bg-secondary`).

## 6. Component Development Standards & 7. Function Standards

- Write functional React components with hooks (`useState`, `useEffect`).
- Keep components focused on rendering and UI interaction; delegate API calls through `apiFetch()`.
- Keep Java service methods single-purpose and clearly named.
- Annotate mutating JPA service operations with `@Transactional` where appropriate.

## 8. Language-Specific Standards

- **Java 21:** Follow existing Spring Boot `4.1.0` idioms, constructor injection (preferred over field `@Autowired`), and clean exception handling via `GlobalExceptionHandler`.
- **JavaScript (ES Modules / React 18):** Comply with ESLint rules configured for `frontend/` (`npm run lint` runs with `--max-warnings 0`).

## 9. Frontend Development Standards

- Always pass API calls through `apiFetch()` from `frontend/src/utils/api.js` so JWT headers, 401 handling, and cache invalidation work uniformly.
- Respect the custom state-based router in `App.jsx` (`navigate(pageId, params)` and `goBack()`).
- Use `esc()` from `utils/api.js` when handling untrusted strings outside normal JSX rendering.
- Follow [DESIGN.md](DESIGN.md) strictly — do not introduce undocumented colors.

## 10. Backend Development Standards & 11. API Development Standards

- Protect every non-public endpoint with explicit `@PreAuthorize` role checks matching `SecurityConfig.java`.
- Keep endpoint HTTP verbs semantic (`GET` for reads, `POST` for create/actions, `PUT` for updates, `DELETE` for removals). Never perform destructive operations or password resets via `GET`.
- Use `ResponseEntity` with appropriate HTTP status codes.
- Update `GlobalExceptionHandler` only when adding genuinely new exception mappings.

## 12. Database Development Standards

- Map entities with explicit `@Table` and `@Column` names.
- Define foreign keys with `FetchType.LAZY` by default; avoid adding new `FetchType.EAGER` collections.
- Be cautious when changing entity columns because `spring.jpa.hibernate.ddl-auto=update` alters tables directly on startup and does not safely drop/rename columns.
- Never run destructive SQL (`TRUNCATE`, `DROP`) without explicit user approval.

## 13. Validation Standards & 14. Error Handling Standards

- Annotate request DTOs with Jakarta Bean Validation annotations (`@NotBlank`, `@Email`, etc.) and use `@Valid` on controller `@RequestBody` parameters.
- Return structured `ErrorResponse` JSON from `GlobalExceptionHandler`.
- Never expose stack traces, passwords, tokens, or internal SQL errors to clients.

## 15. Authentication & Authorization Standards

- Authenticate requests via `JwtAuthenticationFilter` + `Authorization: Bearer <token>`.
- Verify both URL-level rules in `SecurityConfig.java` and method-level `@PreAuthorize` rules stay aligned.
- Hash all passwords with `BCryptPasswordEncoder`.

## 16. Security Practices

- Never hardcode secrets, API keys, JWT signing keys, or SMTP passwords in source code.
- Never commit `.env` files or credentials.
- Validate uploaded file types, sizes (max `50MB`), and filenames (`FileStorageService`) to prevent path traversal.
- Sanitize or validate user-provided URLs where rendered in links or iframes.

## 17. Performance Practices

- Leverage `apiFetch()`'s 20-second GET cache; avoid bypassing it without reason.
- Avoid N+1 queries when fetching courses, lessons, enrollments, or submissions.
- Do not lower the notification polling interval in `App.jsx` below 30 seconds without justification.

## 18. Accessibility & 19. Responsive Development Standards

- Provide meaningful labels/titles for interactive buttons and form controls.
- Maintain responsive layouts across the documented breakpoints (`992px` and `768px` in `frontend/src/index.css`).

## 20. Testing Standards

- **Backend:** Run `.\mvnw.cmd test` (Windows) or `./mvnw test` (Unix) in `backend/`. Add unit/integration tests for new business logic and security-sensitive endpoints.
- **Frontend:** Run `npm run lint` (0 warnings allowed) and `npm run build` in `frontend/`.

## 21. Dependency Management

- Add dependencies to `backend/pom.xml` or `frontend/package.json` only when genuinely necessary and approved.
- Never remove existing dependencies without evaluating their impact across the codebase.

## 22. Environment Variable Management

- Keep `backend/.env.example` synchronized with all required runtime variables (without real secrets).
- Never commit `backend/.env` or `frontend/.env`.

## 23. Git Conventions

- Target branch: `main` on configured remote `origin`.
- Use Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `test:`, `perf:`, `chore:`.
- Review `git status` and `git diff` before staging.
- Never force push or commit unrelated user changes.

## 24. Code Review Standards & 25. Documentation Maintenance

- Verify RBAC, validation, error handling, cache invalidation, and design-token compliance in every review.
- Keep `README.md` and `docs/*.md` updated whenever routes, APIs, env vars, schema, or UI tokens change.

## 26. Prohibited Practices

- Skipping the eight-step workflow defined in [AGENTS.md](../AGENTS.md).
- Introducing colors outside [DESIGN.md](DESIGN.md).
- Exposing unauthenticated destructive endpoints (like `GET /api/cleanup-db`) or password resets (`GET /api/reset-instructors`).
- Hardcoding secrets or committing `.env` files.
- Deleting files without explicit user permission.

## Related Documentation

- [Technical Architecture](ARCHITECTURE.md)
- [Design System](DESIGN.md)
- [AI Agent Instructions](../AGENTS.md)
