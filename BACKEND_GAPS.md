# Backend gaps

Fields, filters, endpoints, or behaviours the frontend needed but the API did not
provide. Each entry describes the gap, the client-side workaround, and a
suggested backend fix.

---

## 1. Company name on job list

**Gap:** `GET /jobs/` returns `employer` as a UUID string only. There is no
displayable company name on the job list, so job cards cannot show "Company •
Location" without an extra request.

**Workaround:** `lib/cache.ts` dedupes `GET /employers/{user}/` lookups so a list
of 20 jobs fires at most one request per employer, cached in memory.

**Suggested fix:** Include `company_name` (or an `employer` object with `name`)
on each job in `GET /jobs/` and `GET /jobs/{id}/`.

---

## 2. Unread notification count

**Gap:** No endpoint returns the count of unread notifications. The navbar bell
badge fetches the full notifications list and counts client-side.

**Workaround:** `NotificationProvider` loads all notifications and derives
`unreadCount` locally.

**Suggested fix:** Add `GET /notifications/unread-count/` returning `{ count }`,
or include `unread_count` in the notifications list response.

---

## 3. Bulk mark-notifications-as-read

**Gap:** No single endpoint to mark all notifications as read. The UI loops
client-side over unread notifications calling `POST
/notifications/{id}/mark-as-read/` for each.

**Workaround:** `markAllAsRead()` iterates unread notifications client-side.

**Suggested fix:** Add `POST /notifications/mark-all-as-read/`.

---

## 4. Applicant count per job

**Gap:** `GET /employer/jobs/` returns jobs but no applicant count, so the
employer dashboard and "My Jobs" can't show how many candidates applied.

**Workaround:** Count returned applications per job client-side.

**Suggested fix:** Include `applicant_count` on each job object in employer job
list responses.

---

## 5. Saved jobs / bookmarks

**Gap:** No saved-jobs or bookmarks feature exists in the API (no
`GET /saved-jobs/`, `POST /saved-jobs/`, `DELETE /saved-jobs/{id}/`). The task
describes saved jobs as a backend gap.

**Workaround:** None — feature not built.

**Suggested fix:** Add saved-jobs endpoints so seekers can bookmark jobs and
view them from their dashboard.

---

## 6. "Already applied" check

**Gap:** No single endpoint to check whether the current seeker has already
applied to a specific job. The job detail fetches all applications and filters
by `job_id` client-side.

**Workaround:** `GET /applications/` filtered client-side to find an existing
application for the job.

**Suggested fix:** Add a lightweight endpoint such as `GET
/applications/?job={job_id}&job_seeker={seeker_id}` or a dedicated
`GET /jobs/{job_id}/has-applied/` returning `{ applied: true, application_id }`.

---

## 7. Structured salary filtering

**Gap:** `JobSearchFilters` includes `salary_min` / `salary_max`, but
`Job.salary_range` is a free-text string. The UI displays the string as-is and
cannot filter by structured salary bounds.

**Workaround:** Salary filter is not exposed on the jobs list (only search,
job type, location, category).

**Suggested fix:** Store salary as structured `salary_min` / `salary_max` fields
and support `salary_min` / `salary_max` query params on `GET /jobs/`.

---

## 8. Similar jobs

**Gap:** No dedicated "similar jobs" endpoint. The job detail shows a placeholder.

**Workaround:** Fetch `GET /jobs/?category={category_id}` client-side and
exclude the current job.

**Suggested fix:** Add `GET /jobs/{id}/similar/` returning jobs in the same
category.

---

## 9. Employer logo / avatar

**Gap:** `Employer` has no logo or avatar field, so job cards and employer
dashboards use initials avatars.

**Workaround:** `Avatar` renders initials from the company name.

**Suggested fix:** Add `logo_url` to the `Employer` model.

---

## 10. Application count on job detail

**Gap:** The job detail doesn't show how many people have applied.

**Workaround:** None.

**Suggested fix:** Include `application_count` on `GET /jobs/{id}/`.

---

## 11. Resume file URL vs file_path

**Gap:** `Resume.file_path` is stored, but applications expose
`resume_details.file_url` for download. Inconsistent naming between resume
upload (`file_path`) and application resume details (`file_url`).

**Workaround:** Use `file_url` from `resume_details` when downloading.

**Suggested fix:** Normalize to a single `file_url` field.
