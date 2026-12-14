# Anywork Design System

## Brand

**Name:** Anywork  
**Positioning:** find work anywhere, hire talent anywhere. Modern, trustworthy, approachable, credible globally and friendly to the Nigerian/African tech market.

**Logo:** an inline SVG `<Logo />` component with `variant="full" | "mark"` and a `size` prop. The mark is an upward chevron forming an "A" whose crossbar connects two nodes (seeker meets employer). Rounded joins, legible at 16px. Assets:
- `public/logo.svg` — full colour mark + wordmark
- `public/logo-mark.svg` — mark only
- `public/logo-onecolor.svg` — one-colour mark
- `public/favicon.svg` — SVG favicon

## Design tokens

All colours, radii, type scale, shadows and spacing are defined as CSS variables in `app/globals.css` (light + `.dark`) and mapped to Tailwind in `tailwind.config.ts`. Components must reference tokens only — no hardcoded colours, radii, fonts or shadows.

### Colours
| Token | Light | Dark | Use |
|-------|-------|------|-----|
| primary | #0F766E | #2DD4BF | primary actions, brand |
| primary-hover | #115E59 | #5EEADB | hover states |
| primary-subtle | #F0FDFA | rgba(45,212,191,0.10) | light backgrounds |
| accent | #F59E0B | #F59E0B | featured / highlights (sparingly) |
| success | #16A34A | #16A34A | accepted, positive |
| warning | #D97706 | #D97706 | closing soon, caution |
| danger | #DC2626 | #DC2626 | delete, rejected, closed |
| info | #0284C7 | #0284C7 | informational |
| bg | #F8FAFC | #0B1120 | page background |
| surface | #FFFFFF | #111827 | cards, panels |
| border | #E2E8F0 | #1F2937 | separators |
| text | #0F172A | #E5E7EB | body headings |
| text-muted | #475569 | #9CA3AF | secondary text |
| link | #0C5A57 | #2DD4BF | links |

WCAG AA on every text/background pair (4.5:1 body, 3:1 large text/UI).

### Type scale (12/14/16/18/20/24/30/36/48)
`--text-xs` (0.75rem) through `--text-6xl` (3rem). Headings use the display font (Syne), body uses DM Sans. Tight heading tracking, body line-height 1.6.

### Shape
- `--radius-sm`: 6px — small chips
- `--radius-control`: 8px — inputs, buttons
- `--radius-card`: 12px — cards
- `--radius-pill`: 9999px — badges, pills

### Depth
- `--shadow-soft`, `--shadow-card`, `--shadow-modal` — layered soft shadows plus 1px borders.

## Theme

Light and dark, following system preference with a manual toggle (`useTheme`, `ThemeProvider`). Stored in `localStorage` key `anywork-theme`. Respects `prefers-reduced-motion`.

## Core components (in `components/ui/`)

| Component | Purpose |
|-----------|---------|
| Button | primary/secondary/ghost/danger, sizes, loading, asChild |
| Input | text/email/password/etc with error state |
| Textarea | multi-line input |
| Select | single-select |
| Checkbox | boolean input |
| Radio | single-choice group |
| Switch | toggle |
| FileUpload | drag/drop file input |
| Badge | status/job-type chips with semantic colours |
| Avatar | image or initials fallback |
| Card | base card shell |
| Modal | overlay dialog with header/footer |
| Drawer | slide-in panel (mobile filters) |
| Tabs | tabbed navigation |
| Skeleton | loading placeholders |
| EmptyState | actionable empty screens |
| ErrorState | error screens with retry |
| Pagination | next/previous page controls |
| StatCard | KPI display |
| DataTable | responsive table |
| Stepper | multi-step progress |
| Combobox | multi-select searchable (skills) |
| Tooltip | labeled icons |
| ConfirmDialog | destructive action confirmation |
| Toast | ephemeral notifications |

## JobCard

`components/jobs/job-card.tsx` — company avatar/initials (cached employer lookup), title, company, location, job-type badge, category chip, salary_range, relative posted time, closing-soon/closed states.

## Conventions

- **No `any` types** — types derived from real API payloads in `lib/types/api.ts`.
- **IDs are UUID strings** (`job_id`, `application_id`, `resume_id`, `category_id`, `location_id`).
- **Dates** are ISO 8601 UTC; show relative time with absolute date on hover.
- **Buttons** use specific labels ("Apply now", "Post job", "Save changes"), never "Submit".
- **Errors** map DRF `{field: ["error"]}` and `{detail: "..."}` shapes to inline field errors.
- **Loading/empty/error/success** states on every request-driven view.
- **Destructive actions** confirm via ConfirmDialog; successes toast.
- **Mobile-first**; verified at 360/768/1024/1440px; 44px touch targets.
- **Dark mode** fully designed and checked on every page.

## Backend gaps

See `BACKEND_GAPS.md`.
