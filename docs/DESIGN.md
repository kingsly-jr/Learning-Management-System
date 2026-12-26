# Design System — LearnSphere LMS

This document is the single source of truth for **LearnSphere LMS**'s visual identity and UI standards. All values below are extracted directly from `frontend/src/index.css`.

> **CRITICAL COLOR RESTRICTION:** Only use colors explicitly documented in this file. Do not introduce additional colors, random hex values, arbitrary gradients, or new palettes without explicit user approval and updating this document.

---

## A. Design Philosophy

- **Visual Direction:** Sleek dark-mode monochrome base with subtle glassmorphism, crisp borders, and high-contrast white typography.
- **Semantic Accents:** Status badges, role badges, toasts, and success actions use restrained emerald, amber, and red accents with translucent backgrounds.
- **Consistency:** Reuse CSS custom properties (`var(--...)`) defined in `:root` rather than hardcoding colors in new components.

---

## B. Color System (Dark Theme — Only Active Mode)

No light mode toggle is implemented in `frontend/src/index.css`.

### Core Surfaces & Neutrals

| Token / Name | Exact HEX / Value | Purpose | Usage |
|---|---|---|---|
| `--bg-primary` | `#0A0A0B` | Primary page background | `body` background |
| `--bg-secondary` | `#18181B` | Secondary surface | Sidebar, select dropdown options |
| `--bg-card` | `#18181B` | Card surface | Cards, panels |
| Surface Dark (inline) | `#131313` | Secondary dark surface | Specific dark containers |
| Gradient Dark End | `#09090B` | Card/container gradient end | `linear-gradient(135deg, #18181b 0%, #09090b 100%)` |
| `--bg-card-hover` | `rgba(255,255,255,0.03)` | Subtle hover overlay | Nav items, cards |
| `--glass` | `rgba(18, 18, 18, 0.7)` | Glassmorphic surface | `.auth-box` and frosted containers |
| `--glass-border` | `rgba(255,255,255,0.1)` | Default hairline border | Cards, sidebar, topbar, inputs |
| Topbar glass | `rgba(10,11,20,0.85)` | Sticky header backdrop | `.topbar` |
| Pure Black | `#000000` (`#000`) | Contrast text on light fills | Active auth tab, primary button text |

### Typography & Monochrome Accents

| Token / Name | Exact HEX / Value | Purpose | Usage |
|---|---|---|---|
| `--text-primary` / `--accent-blue` | `#FFFFFF` | Primary text & active accent | Headings, active nav items, primary focus borders |
| `--text-secondary` / `--accent-green` | `#E4E4E7` | Secondary text | Body copy, form labels, nav items |
| `--accent-purple` | `#D4D4D8` | Light neutral accent | Secondary highlights |
| `--text-muted` / `--accent-cyan` | `#A1A1AA` | Muted text | Captions, placeholders, section labels |
| `--accent-amber` | `#71717A` | Dim neutral / gradient start | Primary gradient start, muted elements |
| `--accent-red` | `#3F3F46` | Deep neutral border/accent | Subtle dark neutral states |
| Danger button text | `#E5E5E5` | Danger button label | `.btn-danger` |

### Gradients

| Token | Exact Value | Usage |
|---|---|---|
| `--grad-primary` | `linear-gradient(135deg, #71717A 0%, #FFFFFF 100%)` | Logo icons, logo text, `.btn-primary`, avatars |
| `--grad-card` | `linear-gradient(135deg, rgba(113,113,122,0.1) 0%, rgba(255,255,255,0.05) 100%)` | Subtle card gradient |
| `--grad-glow` | `radial-gradient(600px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.04), transparent 60%)` | Interactive hover glow |

### Semantic Status Colors (Existing Implementation)

| Role / State | Text HEX | Background | Border |
|---|---|---|---|
| Success / Published / Student role | `#10B981` | `rgba(16,185,129,0.15)` / `0.2` | `rgba(16,185,129,0.3)` |
| Warning / Draft / Instructor role | `#F59E0B` | `rgba(245,158,11,0.15)` / `0.2` | `rgba(245,158,11,0.3)` |
| Error / Admin role | `#EF4444` | `rgba(239,68,68,0.15)` | `rgba(239,68,68,0.3)` |
| Enrolled badge | `#FFFFFF` | `rgba(255,255,255,0.12)` | `rgba(255,255,255,0.2)` |

### Interactive States

- **Hover:** Slight elevation (`translateY(-2px)` on `.btn-primary`) and stronger white opacity overlays (`rgba(255,255,255,0.12)` on `.btn-secondary`).
- **Focus:** `border-color: var(--accent-blue)` (`#FFFFFF`) with `box-shadow: 0 0 0 3px rgba(255,255,255,0.1)`.
- **Disabled:** `opacity: 0.5; cursor: not-allowed;`.

---

## C. Typography

Loaded from Google Fonts in `frontend/src/index.css`:

- **Body Font:** `'Inter', sans-serif` (weights `300`, `400`, `500`, `600`, `700`, `800`).
- **Display / Brand Font:** `'Space Grotesk', sans-serif` (weights `500`, `600`, `700`) — used for logo titles (`26px` auth, `18px` sidebar).
- **Common Scale:**
  - Auth title: `26px`, weight `700`
  - Sidebar brand: `18px`, weight `700`
  - Form input / Button default: `15px`, weight `400` / `600`
  - Body / Nav item / Auth tab / Subtitle: `14px`, weight `400` / `500`
  - Form label / Small button (`.btn-sm`): `13px`, weight `500` / `600`
  - Section label (`.nav-section-label`) & Role badge: `10px`, weight `600`–`700`, uppercase, `letter-spacing: 0.05em`–`0.1em`

---

## D. Spacing System & E. Layout System

- **Sidebar width:** `--sidebar-w: 260px` (fixed left; collapses off-canvas on `≤768px` with `--sidebar-w: 0px`).
- **Topbar:** Sticky (`position: sticky; top: 0; z-index: 90`), padding `16px 28px`, flex space-between.
- **Auth box:** Max width `460px`, padding `48px 40px`.
- **Forms:** `.form-group` bottom margin `18px`; `.form-label` bottom margin `8px`; `.form-input` padding `12px 16px`.
- **Buttons:** Default padding `12px 22px`, gap `8px`; `.btn-sm` padding `7px 14px`.
- **Border Radius Tokens:**
  - `--radius-sm`: `8px` (inputs, buttons, nav items, auth tabs)
  - `--radius-md`: `14px`
  - `--radius-lg`: `20px`
  - `--radius-xl`: `28px` (auth box)
- **Shadows:**
  - `--shadow-glow`: `0 0 40px rgba(255,255,255,0.05)`
  - `--shadow-card`: `0 8px 32px rgba(0,0,0,0.8)`

---

## F. Responsive Design

Actual breakpoints defined in `frontend/src/index.css`:

- **`@media (max-width: 992px)`:** `.about-grid` collapses to a single column (`grid-template-columns: 1fr`).
- **`@media (max-width: 768px)`:** `--sidebar-w` becomes `0px` and `.sidebar` slides off-canvas (`transform: translateX(-260px); width: 260px`).

---

## G. Component Design Standards

- **Buttons:** `.btn` base (`inline-flex`, centered, `gap: 8px`) with `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-success`, `.btn-sm`, `.btn-full`.
- **Inputs & Selects:** `.form-input` with translucent `rgba(255,255,255,0.05)` fill and `rgba(255,255,255,0.1)` border; `<option>` uses `#18181B` background.
- **Auth Screens:** Centered `#auth-screen` with frosted `.auth-box` (`backdrop-filter: blur(24px)`) and `.auth-tabs`.
- **Sidebar & Navigation:** Fixed `260px` `.sidebar` with logo header, user avatar/role badge, grouped `.nav-section-label` + `.nav-item` buttons, and footer logout action.
- **Badges:** `.role-badge` (`admin`, `instructor`, `student`) and status badges (`.badge-draft`, `.badge-enrolled`, `.badge-published`).
- **Toasts:** `.toast-container` rendered at root in `App.jsx` with `.toast-success` / `.toast-error` / info styles (auto-dismiss after `4000ms`).
- **Modals / Cards / Tables / Empty States:** Reuse existing dark card (`--bg-card`) and `--glass-border` styling defined in `frontend/src/index.css`.

---

## H. Icons and Assets

- **Icons:** Currently uses **Unicode emojis** (e.g., in toasts `✅`, `❌`, `ℹ️`, nav items, and UI controls) — no third-party icon library is installed in `frontend/package.json`. Do not add an icon library without explicit approval.
- **Static Assets:** Stored in `frontend/public/` (e.g., `certificate-template.png`).

---

## I. Interaction and Motion

- **Default Transition:** `--transition: all 0.25s cubic-bezier(0.4,0,0.2,1)`.
- **Sidebar Transition:** `transform 0.3s ease`.
- **Scroll Behavior:** `html { scroll-behavior: smooth; }`, plus `window.scrollTo(0, 0)` on SPA page transitions.
- **Button Feedback:** Hover lift (`translateY(-2px)`) and active reset (`translateY(0)`).

---

## J. Accessibility

- Form inputs include `.form-label` and clear white focus rings (`box-shadow: 0 0 0 3px rgba(255,255,255,0.1)`).
- Keep contrast high on dark backgrounds; **note:** automated WCAG contrast auditing has not yet been performed (especially `#71717A` on `#0A0A0B` / `#18181B` and `#EF4444` on dark translucent surfaces).

---

## K. Page-Specific Design Guidelines

- **Public & Auth Pages (`LandingPage`, `AdminLogin`, `InstructorLogin`, `PublicRegister`):** Full-viewport dark ambient radial gradients with centered glassmorphic card layouts.
- **Authenticated App Shell (`App.jsx`):** Fixed left `Sidebar` + sticky blurred `topbar` (back button, page title, `NotificationBell`) + scrollable `page-content` area.
- **Certificates (`CertificateGenerator`, `VerifyCertificate`):** Uses `frontend/public/certificate-template.png` rendered with `html2canvas` / `jsPDF`.

---

## L. Strict Design Rules

1. Always consult `docs/DESIGN.md` before creating or modifying any UI.
2. Never introduce colors outside the documented color palette.
3. Never hardcode arbitrary hex colors into new components.
4. Reuse existing CSS variables (`var(--...)`), border radii, shadows, and transition tokens.
5. Never introduce a new CSS framework, UI library, or icon library without approval.
6. Maintain consistent typography (`Inter` for UI, `Space Grotesk` for brand/headings).
7. Maintain responsive behavior across `992px` and `768px` breakpoints.
8. Avoid inconsistent component styling across portals.
9. Do not redesign existing pages unless explicitly requested.
10. Any proposed design-system change requires explicit user approval and an update to this document.

## Related Documentation

- [Project Overview](PROJECT_OVERVIEW.md)
- [Product Requirements Document](PRD.md)
- [Development Guidelines](DEVELOPMENT_GUIDELINES.md)
