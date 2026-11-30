# Test Log Report — LearningQuest (`learn-quest`)

| Metadata | Details |
| :--- | :--- |
| **Course** | SE-3002 — Software Quality Engineering |
| **Application Under Test (AUT)** | LearningQuest (`learn-quest` v0.1.0) |
| **Build / Git Commit** | `589b30c` (`Updated LearnQuest features and added tests`) |
| **Execution Date** | 2026-11-30 |
| **Environment** | Windows (`d:\learn-quest`), Node.js / npm, ESLint 9, TypeScript 5, Playwright 1.64.1 |
| **Format Standard** | SE-3002 Lecture Slide 22 (`Test Case ID`, `Requirement ID`, `Test Description`, `Test Data`, `Expected Result`, `Actual Result`, `Pass/Fail`) |
| **Related Documents** | [Test_Plan.md](./Test_Plan.md) · [Test_Cases.md](./Test_Cases.md) · [Test_Suite.md](./Test_Suite.md) |

---

## 1. Test Log Summary Report

### 1.1 Automated Static & Harness Checks (Executed on 2026-11-30)

| Check ID | Command Executed | Scope | Result | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | `npm.cmd run lint` | Entire workspace (`eslint`) | **Pass** (0 errors, 3 warnings) | Exit code `0`; 3 `@next/next/no-img-element` warnings (`app/login/page.tsx:78`, `app/signup/page.tsx:87`, `components/CourseSlide.tsx:36`). |
| **CHK-02** | `npx.cmd tsc --noEmit` | Full TypeScript codebase | **Pass** (0 errors) | Exit code `0`; clean type check across App Router pages, components, and API routes. |
| **CHK-03** | `npx.cmd playwright test --list` | Playwright `./e2e` discovery | **Pass** (6 tests listed) | Exit code `0`; lists 2 starter specs × 3 browsers (`chromium`, `firefox`, `webkit`) in `e2e/example.spec.ts` (currently targeting `https://playwright.dev/`). |

### 1.2 Functional / System Test Case Execution Summary (`TC-01` – `TC-30`)

| Metric | Count |
| :--- | :--- |
| **Total Test Cases Planned** | 30 (`TC-01` – `TC-30`) |
| **Executed (Live Browser/DB)** | 0 *(Pending live server + Supabase/PostgreSQL execution)* |
| **Passed** | 0 |
| **Failed** | 0 |
| **Not Run (Pending Live Run)** | 30 |

> [!NOTE]
> Static quality gates (`CHK-01`, `CHK-02`, `CHK-03`) were executed directly against commit `589b30c`. Functional UI/API test cases `TC-01` through `TC-30` require a running Next.js server (`http://localhost:3000`) connected to live Supabase Auth and PostgreSQL (`DATABASE_URL`) and are recorded below in Slide 22 format ready for live QA execution logging.

---

## 2. Detailed Test Case Execution Log (Slide 22 Format)

### 2.1 Static & Harness Verification Log

| Test Case ID | Requirement ID | Test Description | Test Data | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | `NFR-1` (Code Quality) | Run ESLint static analysis across project | `npm.cmd run lint` on commit `589b30c` | Exit code `0` with 0 ESLint errors | Exit code `0`; `3 problems (0 errors, 3 warnings)` (`@next/next/no-img-element` in `app/login/page.tsx`, `app/signup/page.tsx`, `components/CourseSlide.tsx`) | **Pass** |
| **CHK-02** | `NFR-1` (Type Safety) | Run TypeScript compiler type check | `npx.cmd tsc --noEmit` on commit `589b30c` | Exit code `0` with 0 type errors | Exit code `0`; no compiler errors printed | **Pass** |
| **CHK-03** | `NFR-2` (Test Harness) | Verify Playwright test runner discovery | `npx.cmd playwright test --list` | Lists configured Playwright specs without config errors | Exit code `0`; `Total: 6 tests in 1 file` (`e2e/example.spec.ts` across `chromium`, `firefox`, `webkit`) | **Pass** |

---

### 2.2 System, Integration & Acceptance Test Log (`TC-01` – `TC-30`)

| Test Case ID | Requirement ID | Test Description | Test Data | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | `FR-1` | Verify Home page hero, preview cards, and navigation to `/courses` | URL: `/`; click `"Browse Courses"` | Hero heading, 3 preview cards (`62%`, `30%`, `0%`), and `/courses` navigation succeed | Pending live server execution | **Not Run** |
| **TC-02** | `FR-1` | Verify About page content and unauthenticated Navbar links | URL: `/`, click `"About"` | Navbar shows `Home`, `About`, `Courses`, `Log in`; `/about` renders 3 sections | Pending live server execution | **Not Run** |
| **TC-03** | `FR-2` | Verify signup validation with empty fields and mismatched passwords | Empty form; then `"Ali Raza"`, `"ali.test@example.com"`, `"Secret123"`, `"Secret456"` | Shows `"Please fill in all fields"` then `"Passwords do not match"` | Pending live server execution | **Not Run** |
| **TC-04** | `FR-2` | Verify signup fails when password is fewer than 6 characters | `"Sara Khan"`, `"sara.short@example.com"`, `"12345"`, `"12345"` | Displays `"Password must be at least 6 characters"` | Pending live server execution | **Not Run** |
| **TC-05** | `FR-2` | Verify successful new student account creation and redirect to `/login` | `"SQE Student One"`, `"sqe.student01@example.com"`, `"Pass@1234"` | Alert `"Account created successfully!"`; user inserted with `role='student'`; redirects to `/login` | Pending live server + Supabase execution | **Not Run** |
| **TC-06** | `FR-2` | Verify login validation for empty credentials and invalid password | Empty fields; then `"sqe.student01@example.com"` / `"WrongPass99"` | Shows `"Please enter both email and password"` then Supabase invalid credentials error | Pending live server + Supabase execution | **Not Run** |
| **TC-07** | `FR-2` | Verify valid student login redirects to `/dashboard` and updates Navbar | `"student@learnquest.test"` / `"Student@123"` | Redirects to `/dashboard`; Navbar shows `Dashboard`, avatar `"S"`, `"Logout"` | Pending live server + Supabase execution | **Not Run** |
| **TC-08** | `FR-2` | Verify valid admin login redirects to `/admin` and shows Admin link | `"admin@learnquest.test"` / `"Admin@123"` (Enter key) | Redirects to `/admin`; Navbar shows `Admin`, `"Logout"`, hides `Courses` | Pending live server + Supabase execution | **Not Run** |
| **TC-09** | `FR-2` | Verify logout clears session and redirects to `/` | Click `"Logout"` from `/dashboard`; visit `/dashboard` | Redirects to `/`; Navbar shows `"Log in"`; `/dashboard` redirects to `/login` | Pending live server + Supabase execution | **Not Run** |
| **TC-10** | `FR-3` | Verify unauthenticated user accessing `/admin` is redirected to `/login` | Direct GET `/admin`, `/admin/courses` (no cookies) | Redirected to `/login` by `middleware.ts` | Pending live server execution | **Not Run** |
| **TC-11** | `FR-3` | Verify authenticated student accessing `/admin` is redirected to `/dashboard` | Student session; GET `/admin`, `/admin/users` | Redirected to `/dashboard` by `middleware.ts` | Pending live server + Supabase execution | **Not Run** |
| **TC-12** | `FR-3` | Verify unauthenticated request to `/api/admin/courses` returns `401` | `GET /api/admin/courses`, `POST /api/admin/courses` (no auth) | HTTP `401` with `{"error":"Unauthorized"}` | Pending live server execution | **Not Run** |
| **TC-13** | `FR-3` | Verify student role request to `/api/admin/courses` returns `403` | Student session cookie + `x-user-id: <student_uuid>` | HTTP `403` with `{"error":"Forbidden"}` | Pending live server + Supabase execution | **Not Run** |
| **TC-14** | `FR-4` | Verify course carousel navigation (`‹` / `›` and dots) on `/courses` | URL: `/courses`; click `›`, `‹`, dot 2 | Slide transitions between `courses[0]` and `courses[1]` | Pending live server + DB execution | **Not Run** |
| **TC-15** | `FR-4` | Verify course overview page displays topics, subtopics, and handles invalid ID | `/courses/1`, `/courses/abc`, `/courses/999999` | Valid course renders topics/subtopics; `/abc` shows `"Invalid course ID."`; `/999999` shows `"Course not found"` | Pending live server + DB execution | **Not Run** |
| **TC-16** | `FR-5` | Verify unauthenticated click on `Start Learning` redirects to `/login` | Unauthenticated on `/courses`; click `"Start Learning"` | Alert `"Please login first"`; redirects to `/login` | Pending live server execution | **Not Run** |
| **TC-17** | `FR-5` | Verify first-time enrollment creates progress and opens first lesson | Student session; click `"Start Learning"` on Course `1` | `POST /api/enroll` returns `{success:true, subtopicId:s1}`; navigates to `/courses/1/learn/<s1>` | Pending live server + DB execution | **Not Run** |
| **TC-18** | `FR-5` | Verify re-clicking `Start Learning` on enrolled course resumes saved subtopic | Enrolled student (`current_subtopic_id = s2`); click `"Start Learning"` | `POST /api/enroll` returns `{alreadyEnrolled:true, subtopicId:s2}`; alert shown; opens `<s2>` | Pending live server + DB execution | **Not Run** |
| **TC-19** | `FR-6` | Verify lesson viewer renders description, code (`N/A` hidden), and Prev/Next | `/courses/1/learn/<s1>` & `<s2>` (`code_example = "N/A"`) | Counter accurate; `<pre><code>` hidden for `"N/A"`; Prev/Next buttons toggle correctly | Pending live server + DB execution | **Not Run** |
| **TC-20** | `FR-6` | Verify submitting a **correct** quiz answer shows `Correct 🎉` and auto-advances | Select `A_correct`, click `"Submit"` | `POST /api/quiz/submit` `is_correct:true`; shows `"Correct 🎉"`; auto-advances in ~1200ms | Pending live server + DB execution | **Not Run** |
| **TC-21** | `FR-6` | Verify submitting a **wrong** quiz answer shows `Wrong ❌` without auto-advance | Select `A_wrong`, click `"Submit"` | `POST /api/quiz/submit` `is_correct:false`; shows `"Wrong ❌"`; stays on page | Pending live server + DB execution | **Not Run** |
| **TC-22** | `FR-6` | Verify `POST /api/quiz/submit` rejects missing or non-numeric params with `400` | `userId: ""` and `subtopicId: "abc"` | HTTP `400` with `{"error":"Missing or invalid fields"}` | Pending live server execution | **Not Run** |
| **TC-23** | `FR-7` | Verify Student Dashboard displays empty-state CTA for zero enrollments | Student with 0 enrollments on `/dashboard` | Shows `"You haven't enrolled in any courses yet."` + `"Browse Courses"` link | Pending live server + DB execution | **Not Run** |
| **TC-24** | `FR-7` | Verify Student Dashboard renders progress %, color class, and `Continue` | Enrolled student with `50%` progress on Course `1` | Displays `50%`, `bg-yellow-500` bar, and `"Continue"` routes to current subtopic | Pending live server + DB execution | **Not Run** |
| **TC-25** | `FR-8` | Verify Course Leaderboard ranking and invalid `courseId` handling | `/courses/1/leaderboard`, `/courses/0/leaderboard`, `GET /api/leaderboard/0` | Ranked DESC by `total_score`; `/0` UI shows `"Invalid course ID"`, API returns `400` | Pending live server + DB execution | **Not Run** |
| **TC-26** | `FR-9` | Verify Admin Course create, auto-abbr, edit, and delete (`/admin/courses`) | Name: `"Software Quality Engineering"` -> `"Software Quality Eng Updated"` | Course created (`SQE`), updated, and deleted cleanly | Pending live server + DB execution | **Not Run** |
| **TC-27** | `FR-9` | Verify Admin Topic & Subtopic create and delete (`/admin/topics`) | Topic `"SQE Automated Testing"`, Subtopic `"JUnit Basics"` | Topic and subtopic created and deleted via cascading cleanup | Pending live server + DB execution | **Not Run** |
| **TC-28** | `FR-9` | Verify Admin Quiz upsert, answer add, and answer delete (`/admin/quizzes`) | Question `"What does SELECT * FROM users return?"`; 2 options | Quiz saved, answers added, and wrong option deleted cleanly | Pending live server + DB execution | **Not Run** |
| **TC-29** | `FR-10` | Verify Admin Users CRUD and admin edit/delete protection (`/admin/users`) | Student `"Temp QA Student"`; attempt delete/edit on `admin` row | Student CRUD succeeds; admin delete alerts `"Cannot delete admin user"`; API `PUT` returns `403` | Pending live server + DB execution | **Not Run** |
| **TC-30** | `FR-10` | Verify Admin Dashboard stats cards match `/api/admin/stats` counts | Visit `/admin` and `GET /api/admin/stats` | `Users`, `Courses`, `Quizzes`, `Topics` cards match API JSON counts | Pending live server + DB execution | **Not Run** |

---

## 3. Pre-Execution Static Audit Findings & Observations

During codebase inspection (`commit 589b30c`) prior to live system testing, the following verified observations were logged for defect tracking and test-readiness remediation:

| Finding ID | Severity | Component / File | Observation | Recommended Action |
| :--- | :--- | :--- | :--- | :--- |
| **OBS-01** | **Medium** | `e2e/example.spec.ts`, `tests/example.spec.ts`, `playwright.config.ts` | Both Playwright spec files still contain default `playwright.dev` starter tests (`has title`, `get started link`), and `playwright.config.ts` has `baseURL` and `webServer` commented out. | Implement automated LearningQuest specs (`TS-01`, `TS-02`, `TS-03`, `TS-06`) in `e2e/` and enable `baseURL` / `webServer` in `playwright.config.ts`. |
| **OBS-02** | **Medium** | `app/api/admin/topics/route.ts` | `POST` handler does not validate empty `name` or missing `courseId` before `INSERT`, and its `catch` block returns HTTP `403` for all errors (including DB/validation errors). | Add explicit `400` validation matching `app/api/admin/courses/route.ts` and distinguish `403` auth errors from `500` DB errors. |
| **OBS-03** | **Low** | `app/api/admin/stats/route.ts`, `app/api/admin/answers/route.ts` (`GET`) | Route handlers rely solely on Edge `middleware.ts` for admin protection and do not invoke `requireAdmin` directly inside the handler (unlike `POST /api/admin/answers` or `/api/admin/courses`). | Add defense-in-depth admin verification if handlers may be called outside middleware context. |
| **OBS-04** | **Info** | `app/login/page.tsx:78`, `app/signup/page.tsx:87`, `components/CourseSlide.tsx:36` | ESLint emits 3 `@next/next/no-img-element` warnings for standard `<img>` tags. | Optionally migrate to `next/image` (`<Image />`) with configured `remotePatterns` in `next.config.ts`. |
