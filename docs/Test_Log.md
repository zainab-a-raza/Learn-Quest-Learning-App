# Test Log Report — LearningQuest (`learn-quest`)

| Metadata | Details |
| :--- | :--- |
| **Course** | SE-3002 — Software Quality Engineering |
| **Application Under Test (AUT)** | LearningQuest (`learn-quest` v0.1.0) |
| **Build / Git Commit** | `589b30c` + Automated Playwright Suite (`e2e/ts01..ts06`) |
| **Execution Date** | 2026-11-30 |
| **Environment** | Windows (`d:\learn-quest`), Node.js / npm, Next.js `16.1.6` (Turbopack), ESLint 9, TypeScript 5, Playwright `1.64.1` (Chromium) |
| **Format Standard** | SE-3002 Lecture Slide 22 (`Test Case ID`, `Requirement ID`, `Test Description`, `Test Data`, `Expected Result`, `Actual Result`, `Pass/Fail`) |
| **Related Documents** | [Test_Plan.md](./Test_Plan.md) · [Test_Cases.md](./Test_Cases.md) · [Test_Suite.md](./Test_Suite.md) |

---

## 1. Test Log Summary Report

### 1.1 Automated Static & Playwright E2E Runs (Executed on 2026-11-30)

| Check ID | Command Executed | Scope | Result | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | `npm.cmd run lint` | Entire workspace (`eslint`, incl. `e2e/`) | **Pass** (0 errors, 3 warnings) | Exit code `0`; 3 pre-existing `@next/next/no-img-element` warnings (`app/login/page.tsx:78`, `app/signup/page.tsx:87`, `components/CourseSlide.tsx:36`). Zero warnings in `e2e/`. |
| **CHK-02** | `npx.cmd tsc --noEmit` | Full TypeScript codebase (`app/`, `lib/`, `e2e/`) | **Pass** (0 errors) | Exit code `0`; clean type check across app and Playwright test files. |
| **CHK-03** | `npx.cmd playwright test --project=chromium --reporter=list` | Playwright Automated Suite (`e2e/*.spec.ts`) | **Pass** (17/17 passed in `54.3s`) | Executed against local Next.js `16.1.6` dev server (`http://localhost:3000`); includes direct live server/API checks and Playwright `page.route()` stubbed Supabase/DB UI flows. |

### 1.2 Functional Test Case Execution Summary (`TC-01` – `TC-30`)

| Execution Category | Count | Test Cases |
| :--- | :---: | :--- |
| **Passed (Live Next.js Server / Unstubbed)** | **8** | `TC-01` (Home), `TC-02`, `TC-03`, `TC-04`, `TC-10`, `TC-12`, `TC-22`, `TC-25` (API & `/0` UI) *(plus `TC-06` empty check & `TC-15` `/abc`)* |
| **Passed (Playwright Chromium + `page.route()` Stubs)** | **14** | `TC-05`, `TC-06`, `TC-07`, `TC-09`, `TC-14`, `TC-15`, `TC-16`, `TC-17`, `TC-18`, `TC-19`, `TC-20`, `TC-21`, `TC-23`, `TC-24`, `TC-25` (UI ranked) |
| **Not Run (Requires Live Admin/Student DB Session)** | **8** | `TC-08`, `TC-11`, `TC-13`, `TC-26`, `TC-27`, `TC-28`, `TC-29`, `TC-30` |
| **Failed** | **0** | None |
| **Total Planned Test Cases** | **30** | `TC-01` – `TC-30` |

> [!NOTE]
> In the Playwright Chromium run (`17 passed` in `54.3s`, 4 workers), API contract checks (`TS-06`), Edge Middleware unauthenticated redirects (`TC-10`), client-side form validations (`TC-03`, `TC-04`, `TC-06`), and invalid route handling (`TC-15 /courses/abc`, `TC-25 /courses/0/leaderboard`) ran **without mocks** directly against the running Next.js `16.1.6` server. Flows requiring Supabase Auth or PostgreSQL rows (`TS-01` catalog, `TS-02` auth redirects, `TS-03` learning/quizzes/dashboard) ran in Chromium using `e2e/helpers/stubs.ts` (`page.route()` test stubs). Admin CRUD & authenticated role-escalation tests (`TC-08`, `TC-11`, `TC-13`, `TC-26`–`TC-30`) remain `Not Run` pending a live seeded Supabase/PostgreSQL test environment.

---

## 2. Detailed Test Case Execution Log (Slide 22 Format)

### 2.1 Static & Harness Verification Log

| Test Case ID | Requirement ID | Test Description | Test Data | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | `NFR-1` (Code Quality) | Run ESLint static analysis across project including `e2e/` | `npm.cmd run lint` | Exit code `0` with 0 ESLint errors | Exit code `0`; `3 problems (0 errors, 3 warnings)` in `app/login/page.tsx`, `app/signup/page.tsx`, `components/CourseSlide.tsx` | **Pass** |
| **CHK-02** | `NFR-1` (Type Safety) | Run TypeScript compiler type check | `npx.cmd tsc --noEmit` | Exit code `0` with 0 type errors | Exit code `0`; 0 compiler errors | **Pass** |
| **CHK-03** | `NFR-2` (Automation) | Run full Playwright Chromium suite (`TS-01`, `TS-02`, `TS-03`, `TS-06`) | `npx.cmd playwright test --project=chromium --reporter=list` | All configured Playwright specs execute and pass | Exit code `0`; `17 passed (54.3s)` across 4 workers in Chromium | **Pass** |

---

### 2.2 Functional Test Cases Log (`TC-01` – `TC-30`)

| Test Case ID | Requirement ID | Test Description | Test Data | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | `FR-1` | Verify Home page hero, preview cards, and navigation to `/courses` | URL: `/`; click `"Browse Courses"` (`e2e/ts01-public-smoke.spec.ts`) | Hero heading, stats (`12+`, `200+`, `500+`), 3 cards visible; navigates to `/courses` | Passed in Chromium (`8.8s`); all elements visible and navigated to `/courses` | **Pass** |
| **TC-02** | `FR-1` | Verify About page content and unauthenticated Navbar links | URL: `/`, click `"About"` (`e2e/ts01-public-smoke.spec.ts`) | Navbar shows `Home`, `About`, `Courses`, `Log in` (no `Dashboard`/`Admin`); `/about` shows 3 sections | Passed in Chromium (`9.4s`); exact Navbar links and `/about` headings verified | **Pass** |
| **TC-03** | `FR-2` | Verify signup validation with empty fields and mismatched passwords | Empty form; then `"Ali Raza"`, `"ali.test@example.com"`, `"Secret123"` / `"Secret456"` | Shows `"Please fill in all fields"` then `"Passwords do not match"` | Passed in Chromium (`7.9s`, combined with `TC-04`); both error banners displayed | **Pass** |
| **TC-04** | `FR-2` | Verify signup fails when password is fewer than 6 characters | `"12345"` / `"12345"` (`e2e/ts02-auth-rbac.spec.ts`) | Displays `"Password must be at least 6 characters"` | Passed in Chromium (`7.9s`, combined with `TC-03`); error banner displayed | **Pass** |
| **TC-05** | `FR-2` | Verify successful new student account creation and redirect to `/login` | `"SQE Student One"`, `"sqe.student01@example.com"`, `"Pass@1234"` (stubbed Supabase) | Alert `"Account created successfully!"`; redirects to `/login` | Passed in Chromium (`7.5s`, stubbed Supabase); alert text & `/login` URL verified | **Pass (Stubbed)** |
| **TC-06** | `FR-2` | Verify login validation for empty credentials and invalid password | Empty fields; then `"student@learnquest.test"` / `"WrongPass99"` (stubbed fail) | Shows `"Please enter both email and password"` then `"Invalid login credentials"` | Passed in Chromium (`6.0s`); both error messages displayed and stayed on `/login` | **Pass (Stubbed)** |
| **TC-07** | `FR-2` | Verify valid student login redirects to `/dashboard` and updates Navbar | `"student@learnquest.test"` / `"Student@123"` (stubbed Supabase) | Redirects to `/dashboard`; Navbar shows `Dashboard` & `"Logout"` | Passed in Chromium (`6.4s`, combined with `TC-09`, stubbed); greeting & Navbar verified | **Pass (Stubbed)** |
| **TC-08** | `FR-2` | Verify valid admin login redirects to `/admin` and shows Admin link | `"admin@learnquest.test"` / `"Admin@123"` (live DB/middleware) | Redirects to `/admin`; Navbar shows `Admin`, hides `Courses` | Pending live Supabase/DB admin account & network access | **Not Run** |
| **TC-09** | `FR-2` | Verify logout clears session and redirects to `/` | Click `"Logout"` from `/dashboard` (`e2e/ts02-auth-rbac.spec.ts`) | Redirects to `/`; Navbar shows `"Log in"` | Passed in Chromium (`6.4s`, combined with `TC-07`, stubbed); redirected to `/` | **Pass (Stubbed)** |
| **TC-10** | `FR-3` | Verify unauthenticated user accessing `/admin` is redirected to `/login` | Direct GET `/admin`, `/admin/courses` (no cookies, live middleware) | Redirected to `/login` by `middleware.ts` | Passed in Chromium (`7.0s`, live server); both routes redirected to `/login` | **Pass** |
| **TC-11** | `FR-3` | Verify authenticated student accessing `/admin` is redirected to `/dashboard` | Live student session cookie; GET `/admin`, `/admin/users` | Redirected to `/dashboard` by `middleware.ts` | Pending live Supabase session for server-side `middleware.ts` | **Not Run** |
| **TC-12** | `FR-3` | Verify unauthenticated request to `/api/admin/courses` returns `401` | `GET` & `POST /api/admin/courses` (live server, `ts06-api-contracts.spec.ts`) | HTTP `401` with `{"error":"Unauthorized"}` | Passed (`207ms`, live server); both `GET` & `POST` returned `401 {"error":"Unauthorized"}` | **Pass** |
| **TC-13** | `FR-3` | Verify student role request to `/api/admin/courses` returns `403` | Live student session cookie + `x-user-id` | HTTP `403` with `{"error":"Forbidden"}` | Pending live Supabase student session for server-side `middleware.ts` | **Not Run** |
| **TC-14** | `FR-4` | Verify course carousel navigation (`‹` / `›`) on `/courses` | `/courses` with stubbed `SQL` & `PF` (`e2e/ts01-public-smoke.spec.ts`) | `›` shows `PF`, `‹` returns to `SQL` | Passed in Chromium (`8.3s`, stubbed catalog); slide headings switched as expected | **Pass (Stubbed)** |
| **TC-15** | `FR-4` | Verify course overview displays topics/subtopics and handles invalid/missing ID | `/courses/1` (stubbed), `/courses/abc` (live), `/courses/999999` (stubbed 404) | Valid shows topics; `/abc` shows `"Invalid course ID."`; `/999999` shows `"Course not found"` | Passed in Chromium (`14.2s`); all 3 states verified | **Pass (Mixed)** |
| **TC-16** | `FR-5` | Verify unauthenticated click on `Start Learning` prompts login and redirects | Unauthenticated on `/courses`; click `"Start Learning"` | Alert `"Please login first"`; redirects to `/login` | Passed in Chromium (`4.4s`); dialog message & `/login` redirect verified | **Pass (Stubbed)** |
| **TC-17** | `FR-5` | Verify first-time enrollment creates progress and opens first lesson | Stubbed student; click `"Start Learning"` (`ts03-student-learning.spec.ts`) | Navigates to `/courses/1/learn/101` | Passed in Chromium (`15.4s` chain, stubbed); landed on `/courses/1/learn/101` | **Pass (Stubbed)** |
| **TC-18** | `FR-5` | Verify re-clicking `Start Learning` on enrolled course resumes saved subtopic | Re-click `"Start Learning"` (`alreadyEnrolled: true, subtopicId: 102`) | Alert shown; navigates to `/courses/1/learn/102` | Passed in Chromium (`15.4s` chain, stubbed); alert & `/learn/102` verified | **Pass (Stubbed)** |
| **TC-19** | `FR-6` | Verify lesson viewer renders code (`N/A` hidden) and Prev/Next buttons | Lesson `101` (with SQL) & Lesson `102` (`code_example: "N/A"`) | Lesson 1 shows code & hides Prev; Lesson 2 hides `<pre><code>` & shows Prev | Passed in Chromium (`15.4s` chain, stubbed); code visibility & Prev button verified | **Pass (Stubbed)** |
| **TC-20** | `FR-6` | Verify submitting a **correct** quiz answer shows `Correct 🎉` and auto-advances | Answer `"SELECT"` (id `1001`) -> `"Submit"` | Shows `"Correct 🎉"`; auto-advances to `/courses/1/learn/102` | Passed in Chromium (`15.4s` chain, stubbed); feedback & auto-advance verified | **Pass (Stubbed)** |
| **TC-21** | `FR-6` | Verify submitting a **wrong** quiz answer shows `Wrong ❌` without auto-advance | Answer `"ORDER BY"` (id `1004`) -> `"Submit"` | Shows `"Wrong ❌"`; stays on `/courses/1/learn/102` after `1.5s` | Passed in Chromium (`15.4s` chain, stubbed); feedback shown & URL unchanged | **Pass (Stubbed)** |
| **TC-22** | `FR-6` | Verify `POST /api/quiz/submit` rejects missing or non-numeric params with `400` | `userId: ""` and `subtopicId: "abc"` (live server, `ts06-api-contracts.spec.ts`) | HTTP `400` with `{"error":"Missing or invalid fields"}` | Passed (`1.2s`, live server); both payloads returned `400` with exact JSON | **Pass** |
| **TC-23** | `FR-7` | Verify Student Dashboard displays empty-state CTA for zero enrollments | Empty `[]` response on `/dashboard` (`ts03-student-learning.spec.ts`) | Shows `"You haven't enrolled in any courses yet."` + `"Browse Courses"` | Passed in Chromium (`6.0s`, combined with `TC-24`, stubbed) | **Pass (Stubbed)** |
| **TC-24** | `FR-7` | Verify Student Dashboard renders progress %, color class, and `Continue` | `progress_percent: 50` (`WHERE Filtering`, stubbed) | Displays `50%` and `bg-yellow-500` bar | Passed in Chromium (`6.0s`, combined with `TC-23`, stubbed) | **Pass (Stubbed)** |
| **TC-25** | `FR-8` | Verify Course Leaderboard ranking and invalid `courseId` handling | `/courses/1/leaderboard` (stubbed), `/courses/0/leaderboard` & API `/0`, `/abc` (live) | Ranked `#1 Alice 40`; `/0` UI shows `"Invalid course ID"`; API returns `400` | Passed (`7.5s` UI + `3.8s` API); ranked table & live `400` responses verified | **Pass (Mixed)** |
| **TC-26** | `FR-9` | Verify Admin Course create, auto-abbr, edit, and delete (`/admin/courses`) | Name: `"Software Quality Engineering"` -> `"Software Quality Eng Updated"` | Course created (`SQE`), updated, and deleted cleanly | Pending live admin session & PostgreSQL DB | **Not Run** |
| **TC-27** | `FR-9` | Verify Admin Topic & Subtopic create and delete (`/admin/topics`) | Topic `"SQE Automated Testing"`, Subtopic `"JUnit Basics"` | Topic and subtopic created and deleted | Pending live admin session & PostgreSQL DB | **Not Run** |
| **TC-28** | `FR-9` | Verify Admin Quiz upsert, answer add, and answer delete (`/admin/quizzes`) | Question `"What does SELECT * FROM users return?"`; 2 options | Quiz saved, answers added, and wrong option deleted cleanly | Pending live admin session & PostgreSQL DB | **Not Run** |
| **TC-29** | `FR-10` | Verify Admin Users CRUD and admin edit/delete protection (`/admin/users`) | Student `"Temp QA Student"`; attempt delete/edit on `admin` row | Student CRUD succeeds; admin delete alerts; API `PUT` returns `403` | Pending live admin session & PostgreSQL DB | **Not Run** |
| **TC-30** | `FR-10` | Verify Admin Dashboard stats cards match `/api/admin/stats` counts | Visit `/admin` and `GET /api/admin/stats` | `Users`, `Courses`, `Quizzes`, `Topics` cards match API JSON counts | Pending live admin session & PostgreSQL DB | **Not Run** |

---

### 2.3 Additional Live Boundary API Contract Checks (`ts06-api-contracts.spec.ts`)

| Check ID | Endpoint | Test Data | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **API-01** | `GET /api/courses/abc` | Non-numeric `courseId = "abc"` | HTTP `400 {"error":"Invalid course id"}` | Returned `400 {"error":"Invalid course id"}` | **Pass** |
| **API-02** | `GET /api/courses/abc/learn/1` | Non-numeric `courseId = "abc"` | HTTP `400 {"error":"Invalid params"}` | Returned `400 {"error":"Invalid params"}` | **Pass** |
| **API-03** | `POST /api/enroll` | `{ userId: "", courseId: "bad" }` | HTTP `400 {"error":"Missing or invalid userId or courseId"}` | Returned `400 {"error":"Missing or invalid userId or courseId"}` | **Pass** |
| **API-04** | `GET /api/dashboard` | Missing `userId` query parameter | HTTP `400 {"error":"Missing userId"}` | Returned `400 {"error":"Missing userId"}` | **Pass** |

---

## 3. Audit Findings & Defect Tracking

| Finding ID | Severity | Component / File | Status | Observation & Resolution |
| :--- | :--- | :--- | :--- | :--- |
| **OBS-01** | **Medium** | `e2e/`, `playwright.config.ts`, `package.json` | **Resolved** | Replaced `e2e/example.spec.ts` (`playwright.dev` boilerplate) with LearningQuest specs (`ts01`, `ts02`, `ts03`, `ts06` + `helpers/stubs.ts`), enabled `baseURL` and `webServer` in `playwright.config.ts`, and added `test:e2e` scripts. |
| **OBS-02** | **Medium** | `app/api/admin/topics/route.ts` | **Open** | `POST` handler does not validate empty `name` or missing `courseId` before `INSERT`, and its `catch` block returns HTTP `403` for all errors (including DB/validation errors). |
| **OBS-03** | **Low** | `app/api/admin/stats/route.ts`, `app/api/admin/answers/route.ts` (`GET`) | **Open** | Route handlers rely solely on Edge `middleware.ts` for admin protection and do not invoke `requireAdmin` directly inside the handler. |
| **OBS-04** | **Info** | `app/login/page.tsx:78`, `app/signup/page.tsx:87`, `components/CourseSlide.tsx:36` | **Open** | ESLint emits 3 `@next/next/no-img-element` warnings for standard `<img>` tags. |
