# Anywork QA checklist

Manual end-to-end checklist covering both roles. Run in light and dark mode at
360, 768, 1024 and 1440px.

---

## 0. Shell & navigation

- [ ] Logo renders (full + mark) on light and dark backgrounds; legible at 16px.
- [ ] Public navbar: logo, Find Jobs, Sign in, Get started; sticky + blur on scroll.
- [ ] Auth navbar: role-specific links, notifications bell with unread count, avatar menu (Profile, Settings, theme toggle, Sign out).
- [ ] Role-based guards: seeker cannot reach employer-only routes (`/dashboard/jobs/*`, `/dashboard/analytics`) and is redirected to `/dashboard`; shared `/dashboard/profile` and `/dashboard/applications` render the signed-in role's view.
- [ ] Login redirects to intended page after sign-in (`?callback=`).
- [ ] 404 page renders with "Browse jobs" CTA.
- [ ] Theme toggle switches light/dark and persists; system preference respected.
- [ ] Mobile menu (drawer) works at 360px; all links tappable (≥44px).

---

## 1. Public — landing `/`

- [ ] Hero headline, subhead, combined search (keyword + location) routes to `/jobs` with only supported params.
- [ ] Category grid from `GET /categories/`.
- [ ] Latest 6 jobs from `GET /jobs/`.
- [ ] Stats strip uses real count from `/jobs/` count (no fabricated stats).
- [ ] Dual CTA (Find a role / Post a job).
- [ ] No lorem ipsum, no fake testimonials.

---

## 2. Public — jobs list `/jobs`

- [ ] Paginated (count/next/previous/results).
- [ ] Sticky filter sidebar (drawer on mobile): category, location, job type.
- [ ] Search + sort; result count shown.
- [ ] Filters sync to URL query string; back/forward works.
- [ ] Active filters shown as removable chips + "Clear all".
- [ ] JobCard: company avatar/initials, title, company, city/state, job-type badge, category chip, salary_range, relative time, closing-soon (≤7 days), closed state.
- [ ] Skeleton matches layout; empty state with "Clear filters"; error state with retry.

---

## 3. Public — job detail `/jobs/:job_id`

- [ ] Two columns desktop: details left, sticky Apply card right.
- [ ] Company fetched via `GET /employers/{user}/` with dedup cache (no duplicate requests).
- [ ] Graceful fallback if no company name.
- [ ] Closing-soon badge when `expires_at` within 7 days; closed state when inactive/expired.
- [ ] Apply flow: choose resume (`GET /resumes/`), cover letter, `POST /applications/`.
- [ ] Already applied → shows status instead of Apply button.
- [ ] Unauthenticated → login, returns to job after sign-in.
- [ ] Similar jobs section.

---

## 4. Auth — login `/login`, register `/register`

- [ ] Split layout: form + brand panel (hidden on mobile).
- [ ] Register: role choice first (two large cards), then email/password.
- [ ] Inline validation; server errors mapped to fields.
- [ ] Password visibility toggle.
- [ ] Login: friendly inline error on bad credentials.
- [ ] Specific button labels ("Sign in", "Create account"), never "Submit".

---

## 5. Job seeker — dashboard `/dashboard`

- [ ] Greeting, application status counts (pending/accepted/rejected) from `GET /applications/`.
- [ ] Recent applications; latest jobs; profile completeness from real fields.

---

## 6. Job seeker — applications `/dashboard/applications`

- [ ] Table desktop / cards mobile; job title, company, applied date, status badge.
- [ ] Status filter tabs; withdraw via ConfirmDialog.
- [ ] Empty state: "No applications yet. Browse jobs".

---

## 7. Job seeker — resumes `/dashboard/profile` (resumes tab)

- [ ] List, upload (PDF, ≤10MB), delete with ConfirmDialog.
- [ ] Drag-and-drop-style zone; file type/size validation; progress state.

---

## 8. Job seeker — profile

- [ ] Personal info from `/jobseekers/{user}/` and `/users/{user_id}/`.
- [ ] Skills multi-select from `GET /skills/`; create via `POST /skills/`.
- [ ] Avatar with initials fallback; save with toast.
- [ ] Profile completeness from real fields only.

---

## 9. Job seeker — notifications `/notifications`

- [ ] Unread highlighted; mark as read (`POST /notifications/{id}/mark-as-read/`).
- [ ] Mark all as read; delete. Grouped Today / Earlier.
- [ ] Empty state.

---

## 10. Job seeker — settings `/settings`

- [ ] Account details (email read-only), theme toggle.
- [ ] Danger zone: Delete account behind typed-confirmation ("DELETE").
- [ ] `DELETE /users/delete-account/`; sign-out + redirect after deletion.

---

## 11. Employer — dashboard `/dashboard`

- [ ] StatCards: active jobs, total views, applications, conversion rate.
- [ ] Views vs applications over time; recent applicants; "Post a job" CTA.

---

## 12. Employer — My jobs `/dashboard/jobs`

- [ ] Table: title, status (active/expired/closed), applicant count, dates.
- [ ] Row actions: Edit, View, Toggle active (PATCH), Delete (ConfirmDialog).

---

## 13. Employer — Post/edit job `/dashboard/jobs/new`, `/dashboard/jobs/:id`

- [ ] Sectioned form: Basics, Location, Compensation, Description, Expiry.
- [ ] Inline validation; description character counter; live preview.
- [ ] Location from `/locations/`; category from `/categories/`.

---

## 14. Employer — Applicants `/dashboard/applications`

- [ ] Applicant details, resume link, applied date.
- [ ] Status control via `PATCH /applications/{id}/` using backend statuses only.
- [ ] Table with status dropdown.

---

## 15. Employer — Analytics `/dashboard/analytics`

- [ ] Date-ranged charts/table; per-job table; conversion rate computed client-side.

---

## 16. Employer — Company profile `/dashboard/profile`

- [ ] View and edit via `/employers/{user}/`.

---

## 17. Data layer

- [ ] Base URL from env; auth header injection; JSON handling.
- [ ] 401 clears session and redirects to login.
- [ ] Pagination from next/previous/count; no page-size assumptions.
- [ ] UUID IDs never parsed as numbers.
- [ ] ISO 8601 UTC dates; relative time + absolute on hover.
- [ ] Cache/dedup repeat lookups (categories, locations, employers).
- [ ] Optimistic UI only where safe (mark-as-read).
- [ ] Every request view: loading, empty, error, success states.

---

## 18. Accessibility

- [ ] Semantic HTML; visible focus rings; full keyboard navigation.
- [ ] Modals trap focus and close on Esc.
- [ ] `aria-label` on icon-only buttons; errors linked with `aria-describedby`.
- [ ] WCAG AA contrast on all text/background pairs (light + dark).

---

## 19. Performance

- [ ] Route-level code splitting; skeletons prevent layout shift.
- [ ] Search debounced 300ms; no refetch storms.
- [ ] Logo SVG optimised.
