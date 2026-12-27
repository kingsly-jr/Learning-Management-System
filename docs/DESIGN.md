# Design System — Skillora LMS (Brex Light Theme)

This document is the single source of truth for **Skillora LMS**'s visual identity and UI standards. Tokens are derived from the **Brex (`www.brex.com`)** theme captured via 21st.dev MCP ([hero section](https://21st.dev/community/sites?site=www.brex.com&section=02-section), [control-spending section](https://21st.dev/community/sites?site=www.brex.com&section=06-section)) and implemented in `frontend/src/index.css`.

> **CRITICAL COLOR RESTRICTION:** Only use colors explicitly documented in this file. Do not introduce additional colors, random hex values, arbitrary gradients, or new palettes without explicit user approval and updating this document.

---

## A. Design Philosophy

- **Visual Direction:** Clean, high-contrast **light fintech aesthetic** inspired by Brex — crisp white canvases, soft neutral surfaces, hairline cool-gray borders, dark ink typography, and signature **Brex Orange (`#FF3D00`)** accents.
- **Hierarchy & Clarity:** Surfaces stay quiet (`#FFFFFF`, `#F8F8F8`) so content, course cards, metrics, and primary CTAs stand out effortlessly.
- **Consistency:** Always reuse CSS custom properties (`var(--...)`) defined in `:root` of `frontend/src/index.css`.

---

## B. Color System (Light Theme — Active Mode)

### Core Surfaces & Borders

| Token / Name | Exact HEX / Value | Purpose | Usage |
|---|---|---|---|
| `--bg-primary` | `#FFFFFF` | Primary page background | `body`, `.main-content`, cards, inputs |
| `--bg-secondary` | `#F8F8F8` | Secondary muted surface | Sidebar, table headers, auth right panel, demo banner |
| `--bg-card` | `#FFFFFF` | Card & modal surface | Cards, modals, dropdowns, tables |
| `--bg-card-hover` | `rgba(235, 235, 241, 0.5)` | Subtle hover tint | Nav items, table rows, secondary button hover |
| `--glass` | `rgba(255, 255, 255, 0.88)` | Frosted light surface | Sticky `.topbar`, `.public-navbar`, `.auth-box` |
| `--glass-border` | `rgba(66, 87, 138, 0.15)` | Hairline divider/border | Cards, sidebar, topbar, inputs, tables |

### Typography & Ink

| Token / Name | Exact HEX / Value | Purpose | Usage |
|---|---|---|---|
| `--text-primary` | `#15191E` | Primary ink | Headings, primary copy, active dark text |
| `--text-secondary` | `#60646C` | Secondary ink | Subtitles, descriptions, inactive nav items |
| `--text-muted` | `#777E8B` | Muted ink | Captions, placeholders, section labels |

### Brand & Semantic Accents

| Token / Name | Exact HEX / Value | Purpose | Usage |
|---|---|---|---|
| `--accent-primary` (`--accent-blue`) | `#FF3D00` | Brex signature orange | Primary CTAs, active nav/tabs, links, focus borders |
| `--accent-primary-hover` | `#FF5900` | Primary hover | Primary button & link hover states |
| `--accent-primary-light` | `#FF6B18` | Highlight / gradient end | Primary gradient (`--grad-primary`) |
| `--accent-info` | `#006EF5` | Secondary interactive accent | Info highlights, floating chat button |
| `--accent-green` | `#067647` | Success / Published / Student role | `.badge-published`, `.role-badge.student`, `.toast-success` (`#ECFDF3` bg) |
| `--accent-amber` | `#B54708` | Warning / Draft / Instructor role | `.badge-draft`, `.role-badge.instructor` (`rgba(245,158,11,0.12)` bg) |
| `--accent-red` | `#D92D20` | Danger / Error / Admin role | `.btn-danger`, `.role-badge.admin`, `.toast-error` (`#FEF3F2` bg) |
| `--accent-red-hover` | `#BD0800` | Danger hover | Destructive hover state |

### Gradients & Shadows

| Token | Exact Value | Usage |
|---|---|---|
| `--grad-primary` | `linear-gradient(135deg, #FF3D00 0%, #FF6B18 100%)` | Logo icons, avatars, progress bars |
| `--grad-card` | `linear-gradient(135deg, #FFFFFF 0%, #F8F8F8 100%)` | Subtle elevated cards, certificate preview |
| `--shadow-card` | `0 8px 24px rgba(16, 19, 23, 0.08)` | Light-mode elevation |
| `--shadow-glow` | `0 4px 16px rgba(255, 61, 0, 0.16)` | Primary orange CTA elevation |

### Interactive States

- **Primary Button (`.btn-primary`):** `#FF3D00` background, `#FFFFFF` text; hover `#FF5900` with `translateY(-2px)`.
- **Secondary Button (`.btn-secondary`):** `#FFFFFF` background, `#15191E` text, `--glass-border` border; hover `--bg-card-hover`.
- **Focus:** `border-color: #FF3D00` with `box-shadow: 0 0 0 3px rgba(255, 61, 0, 0.14)`.
- **Disabled:** `opacity: 0.5; cursor: not-allowed;`.

---

## C. Typography

- **Primary Font:** `'Inter', Arial, sans-serif` (weights `300`–`800`, `-webkit-font-smoothing: antialiased`).
- **Display Font:** `'Space Grotesk', 'Inter', sans-serif` (used for brand titles, headings, KPI stats with tight negative tracking `-0.02em` to `-0.03em`).
- **Scale:** Auth title `26px`, Sidebar brand `18px`, Topbar heading `20px`, Hero title `48px`, Body/nav `14px`–`15px`, Small/label `13px`, Micro badge/section label `10px`–`11px`.

---

## D. Spacing, Layout & Responsive Breakpoints

- **Sidebar width:** `--sidebar-w: 260px` (collapses off-canvas at `≤768px`).
- **Border Radius:** `--radius-sm: 8px`, `--radius-md: 14px`, `--radius-lg: 20px`, `--radius-xl: 28px`.
- **Breakpoints:**
  - `@media (max-width: 992px)`: `.about-grid` collapses to 1 column; tighter navbar padding.
  - `@media (max-width: 768px)`: `--sidebar-w: 0px`, off-canvas `.sidebar`, compact topbar/page/auth padding.

---

## E. Certificate Exception

- `frontend/src/components/CertificateGenerator.jsx` retains colors aligned with `frontend/public/certificate-template.png` so exported PDF certificates stay visually consistent.

---

## F. Strict Design Rules

1. Always consult `docs/DESIGN.md` before creating or modifying any UI.
2. Never introduce colors outside the documented Brex Light Theme palette.
3. Prefer CSS variables (`var(--...)`) over hardcoded hex values in new components.
4. Keep primary CTA buttons Brex Orange (`#FF3D00`) with white (`#FFFFFF`) text.
5. Maintain consistent typography (`Inter` / `Space Grotesk`) and responsive behavior (`992px`, `768px`).
6. Any design-system change requires explicit user approval and an update to this document.

## Related Documentation

- [Project Overview](PROJECT_OVERVIEW.md)
- [Product Requirements Document](PRD.md)
- [Development Guidelines](DEVELOPMENT_GUIDELINES.md)


---

## G. Dark Mode Palette (`html[data-theme="dark"]`)

Toggled via the floating `ThemeToggle` button (`Sun` / `Moon` Lucide icons) positioned directly above `BackToTop` and persisted in `localStorage` (`skillora_theme`).

| Token | Dark Mode Value | Purpose |
|---|---|---|
| `--bg-primary` | `#0F1115` | Primary page background |
| `--bg-secondary` | `#181B22` | Sidebar, section bands, footer |
| `--bg-card` | `#181B22` | Cards, inputs, modals, tables |
| `--bg-card-hover` | `rgba(255, 255, 255, 0.06)` | Hover overlay |
| `--glass` | `rgba(15, 17, 21, 0.88)` | Frosted sticky header/topbar |
| `--glass-border` | `rgba(255, 255, 255, 0.12)` | Hairline borders |
| `--text-primary` | `#F4F5F7` | Headings & primary ink |
| `--text-secondary` | `#B4B8C2` | Descriptions & secondary ink |
| `--text-muted` | `#8A909E` | Captions, placeholders, labels |
| `--accent-primary` | `#FF3D00` | Signature orange accent (`#FF5900` hover) |
| `--accent-info` | `#3B82F6` | Info semantic |
| `--accent-green` | `#10B981` | Success semantic |
| `--accent-amber` | `#F59E0B` | Warning semantic |
| `--accent-red` | `#EF4444` | Danger semantic |

---

## H. Favicon, Tab Titles, Toasts, Skeletons & Collapsible Sidebar

- **Favicon:** `frontend/public/favicon.png` (128×128 circular white-background PNG derived from `logo.png`).
- **Browser `<title>`:** Shows `Skillora — Learn Today. Lead Tomorrow.` on `/` (Home) only; all other pages display only their page name (`Categories`, `Courses`, `Instructors`, `Dashboard`, etc.).
- **Toast Notifications:** Rendered via `ToastContainer.jsx` with Lucide status icon and a close (`X`) dismiss button.
- **Skeleton Loaders:** Rendered via `Skeleton.jsx` (`CourseGridSkeleton`, `CategoryGridSkeleton`, `InstructorGridSkeleton`, `DashboardSkeleton`) with theme-aware shimmer animation.
- **Collapsible Sidebar:** `Sidebar.jsx` toggles smoothly between `260px` (expanded) and `72px` (icon-rail with hover `title` tooltips), persisted in `localStorage` (`skillora_sidebar_collapsed`).
