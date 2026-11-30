# Test Suite — LearningQuest (`learn-quest`)

| Metadata | Details |
| :--- | :--- |
| **Course** | SE-3002 — Software Quality Engineering |
| **Application Under Test (AUT)** | LearningQuest (`learn-quest` v0.1.0) |
| **Format Standard** | SE-3002 Lecture Slide 21 (Feature- & Type-Categorized Suites with Sequential Dependencies) |
| **Total Suites** | 7 (`TS-01` – `TS-07`) |
| **Related Documents** | [Test_Plan.md](./Test_Plan.md) · [Test_Cases.md](./Test_Cases.md) · [Test_Log.md](./Test_Log.md) |

---

## 1. Suite Overview

Per Slide 21, a **Test Suite** groups related test scripts/procedures for a specific test run by **core feature** or **testing type**. Within sequential end-to-end suites (such as `TS-03` and `TS-04`), each step depends on the successful completion of the preceding test case.

| Suite ID | Suite Name | Testing Level / Type | Mode | Included Test Cases | Execution Order |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TS-01** | Public Smoke & Navigation Suite | System (Smoke) | Automated + Manual | `TC-01`, `TC-02`, `TC-14`, `TC-15` | Independent / Parallel |
| **TS-02** | Authentication & RBAC Security Suite | System + Security | Automated + Manual | `TC-03`–`TC-13` | Partially Sequential (`TC-05` -> `TC-06`) |
| **TS-03** | Student End-to-End Learning Flow Suite | System + Acceptance | Automated + Manual | `TC-07` -> `TC-17` -> `TC-19` -> `TC-20` -> `TC-21` -> `TC-24` -> `TC-25` -> `TC-09` | **Strictly Sequential (Dependent)** |
| **TS-04** | Admin Content Lifecycle Suite | System + Acceptance | Manual + Automated | `TC-08` -> `TC-30` -> `TC-26` -> `TC-27` -> `TC-28` -> `TC-09` | **Strictly Sequential (Dependent)** |
| **TS-05** | Admin User Management Suite | System | Manual + Automated | `TC-08` -> `TC-29` -> `TC-09` | **Strictly Sequential (Dependent)** |
| **TS-06** | API & Integration Contract Suite | Integration (Bottom-Up) | Automated | `TC-12`, `TC-13`, `TC-18`, `TC-22`, `TC-25` (API) | Independent (`BS-06`) |
| **TS-07** | Automated Regression & Quality Gate Suite | Regression + Static | Automated | ESLint, `tsc --noEmit`, `next build`, `TS-01`, `TS-02`, `TS-03`, `TS-06` | Gate-based (CI / Pre-Release) |

---

## 2. Detailed Test Suites & Dependency Chains

### TS-01: Public Smoke & Navigation Suite
- **Objective:** Confirm the application renders public pages cleanly, loads courses from PostgreSQL, and handles invalid course IDs before deeper testing begins.
- **Entry Criteria:** Server running at `http://localhost:3000`; `BS-01` active; zero build errors.
- **Test Cases:**
  1. `TC-01`: Home page hero, stats, preview cards, and `"Browse Courses"` CTA
  2. `TC-02`: About page content and unauthenticated Navbar links
  3. `TC-14`: Course catalog carousel navigation (`‹`, `›`, dots)
  4. `TC-15`: Course overview page & invalid/missing course ID handling
- **Exit Criteria:** 100% pass rate (failure triggers Suspension Criterion #4 for Smoke run).

---

### TS-02: Authentication & Role-Based Access Control (RBAC) Suite
- **Objective:** Verify client-side signup/login validation, Supabase session establishment, role-based redirects (`/dashboard` vs `/admin`), and Edge Middleware enforcement (`401`/`403`/redirects).
- **Dependencies:**
  - `TC-05` (Create `sqe.student01@example.com`) **must pass before** `TC-06` (Invalid password check on `sqe.student01@example.com`) and `TC-23` (Zero-enrollment dashboard check).
  - `TC-07` (Student login) **must pass before** `TC-11` (Student blocked from `/admin`) and `TC-09` (Logout).
- **Test Cases:**
  - Validation & Auth: `TC-03`, `TC-04`, `TC-05`, `TC-06`, `TC-07`, `TC-08`, `TC-09`
  - Authorization & Middleware: `TC-10`, `TC-11`, `TC-12`, `TC-13`, `TC-16`

---

### TS-03: Student End-to-End Learning Flow Suite *(Dependent Chain — Slide 21 Model)*
- **Objective:** Validate the complete student learning journey from login through course enrollment, lesson study, quiz submission, dashboard progress verification, leaderboard ranking, and logout.
- **Dependency Note:** *Each test case below depends on the success of the previous test cases in the sequence:*
  1. **Step 1 — `TC-07` (Student Login):** Authenticates student and establishes session (`BS-03`).
  2. **Step 2 — `TC-17` (Enroll in Course 1):** Enrolls student in Course `1` and lands on Lesson 1 (`/courses/1/learn/<s1>`). *(Depends on Step 1)*
  3. **Step 3 — `TC-19` (Lesson Navigation & Content):** Verifies lesson text, `<pre><code>` / `"N/A"` hiding, `"Next →"`, and `"← Previous Lesson"`. *(Depends on Step 2)*
  4. **Step 4 — `TC-20` (Submit Correct Quiz Answer):** Submits correct option on Lesson 1, verifies `"Correct 🎉"` and auto-advance to Lesson 2. *(Depends on Step 3)*
  5. **Step 5 — `TC-21` (Submit Wrong Quiz Answer):** Submits incorrect option on Lesson 2, verifies `"Wrong ❌"` and no auto-advance. *(Depends on Step 4)*
  6. **Step 6 — `TC-24` (Verify Dashboard Progress):** Returns to `/dashboard` and verifies updated `progress_percent`, color bar, and `"Continue"` button. *(Depends on Step 4 & 5)*
  7. **Step 7 — `TC-18` (Resume via Courses Carousel):** Re-clicks `"Start Learning"` on `/courses` and confirms `"You're already enrolled!"` resume behavior. *(Depends on Step 2)*
  8. **Step 8 — `TC-25` (Check Leaderboard):** Opens `/courses/1/leaderboard` and verifies updated score & rank. *(Depends on Step 4)*
  9. **Step 9 — `TC-09` (Logout):** Logs out and confirms session termination (`BS-01`). *(Depends on Step 1–8)*

---

### TS-04: Admin Content Lifecycle Suite *(Dependent Chain)*
- **Objective:** Validate end-to-end administrative authoring and cleanup of Courses, Topics, Subtopics, Quizzes, and Answers.
- **Dependency Chain:**
  1. **Step 1 — `TC-08` (Admin Login):** Authenticates admin and lands on `/admin` (`BS-05`).
  2. **Step 2 — `TC-30` (Verify Admin Stats):** Captures baseline `Users`, `Courses`, `Quizzes`, `Topics` counts. *(Depends on Step 1)*
  3. **Step 3 — `TC-26` (Course CRUD):** Creates, edits, and deletes a test course via `/admin/courses`. *(Depends on Step 1)*
  4. **Step 4 — `TC-27` (Topic & Subtopic CRUD):** Creates and deletes a test topic & subtopic under Course `1` via `/admin/topics`. *(Depends on Step 1)*
  5. **Step 5 — `TC-28` (Quiz & Answer CRUD):** Upserts a quiz question, adds correct/incorrect answers, and deletes an answer via `/admin/quizzes`. *(Depends on Step 1)*
  6. **Step 6 — `TC-09` (Admin Logout):** Ends admin session cleanly.

---

### TS-05: Admin User Management Suite
- **Objective:** Validate admin ability to list, create, edit, and delete student accounts while enforcing non-destructive protection for `admin` accounts.
- **Dependency Chain:**
  1. **`TC-08`** (Admin Login -> `BS-05`)
  2. **`TC-29`** (Create `"Temp QA Student"` -> Edit -> Verify admin delete/edit protection -> Delete `"Temp QA Student Edited"`)
  3. **`TC-09`** (Logout)

---

### TS-06: API & Integration Contract Suite
- **Objective:** Verify HTTP status codes, JSON schemas, PostgreSQL transaction rollbacks, and boundary/error handling directly at the REST API boundary (`/api/*`), independent of UI rendering.
- **Execution Mode:** Automated via Playwright `APIRequestContext` or `curl` / Node test driver.
- **Included Checks:**
  - `TC-12`: `GET/POST /api/admin/courses` without auth -> `401`
  - `TC-13`: `GET/DELETE /api/admin/courses` with student role -> `403`
  - `TC-18`: `POST /api/enroll` duplicate enrollment idempotency -> `200 { alreadyEnrolled: true }`
  - `TC-22`: `POST /api/quiz/submit` missing/non-numeric fields -> `400`
  - `TC-25` (API): `GET /api/leaderboard/0` -> `400 { error: "Invalid courseId" }`
  - Additional boundary checks: `GET /api/courses/abc` (`400`), `GET /api/courses/999999` (`404`), `GET /api/dashboard` without `userId` (`400`).

---

### TS-07: Automated Regression & Quality Gate Suite
- **Objective:** Prevent regressions across releases after corrective, perfective, adaptive, or preventive changes (Slide 23–24). Executed at minimum twice per release cycle (Alpha-1 & RC).
- **Stage 1 — Static & Build Gates:**
  - `npm.cmd run lint` (ESLint)
  - `npx.cmd tsc --noEmit` (TypeScript strict check)
  - `npm.cmd run build` (Next.js production build)
- **Stage 2 — Automated Functional Regression (Playwright across `chromium`, `firefox`, `webkit`):**
  - `TS-01` (Public Smoke)
  - `TS-02` (Auth & RBAC Security)
  - `TS-03` (Core Student Flow)
  - `TS-06` (API Contract Suite)

---

## 3. Automated Playwright Implementation & Execution Commands

### 3.1 Implemented Playwright Spec Files (`e2e/`)

| Spec File | Suite Mapped | Mode |
| :--- | :--- | :--- |
| [e2e/helpers/stubs.ts](../e2e/helpers/stubs.ts) | Shared Test Stubs | Supabase Auth & API route stubs (`page.route()`) |
| [e2e/ts01-public-smoke.spec.ts](../e2e/ts01-public-smoke.spec.ts) | `TS-01` | Live Next.js UI + stubbed course catalog (`TC-01`, `TC-02`, `TC-14`, `TC-15`) |
| [e2e/ts02-auth-rbac.spec.ts](../e2e/ts02-auth-rbac.spec.ts) | `TS-02` | Live validation & Middleware + stubbed Supabase Auth (`TC-03`–`TC-07`, `TC-09`, `TC-10`, `TC-16`) |
| [e2e/ts03-student-learning.spec.ts](../e2e/ts03-student-learning.spec.ts) | `TS-03` | Student E2E learning, quizzes, dashboard, leaderboard (`TC-17`–`TC-21`, `TC-23`–`TC-25`) |
| [e2e/ts04-05-live-admin-rbac.spec.ts](../e2e/ts04-05-live-admin-rbac.spec.ts) | `TS-04`, `TS-05`, `TS-02` (RBAC) | Live Supabase Auth + PostgreSQL Admin CRUD & RBAC (`TC-08`, `TC-11`, `TC-13`, `TC-26`–`TC-30`) |
| [e2e/ts06-api-contracts.spec.ts](../e2e/ts06-api-contracts.spec.ts) | `TS-06` | Live unstubbed HTTP contract & validation tests (`TC-12`, `TC-22`, `TC-25` API, boundary `400`s) |

### 3.2 Execution Commands Reference

| Action | Command (Windows PowerShell) | Notes |
| :--- | :--- | :--- |
| **Run ESLint** | `npm.cmd run lint` | Must finish with 0 errors |
| **Run TypeScript Check** | `npx.cmd tsc --noEmit` | Must finish with 0 errors |
| **Run Production Build** | `npm.cmd run build` | Verifies SSR/App Router compilation |
| **Start Dev Server** | `npm.cmd run dev` | Serves app at `http://localhost:3000` |
| **List Playwright Tests** | `npx.cmd playwright test --list` | Lists all LearningQuest specs across Chromium, Firefox, WebKit |
| **Run Playwright (Chromium)** | `npm.cmd run test:e2e:chromium` | Runs all 22 Playwright tests in Chromium (`webServer` auto-starts Next.js) |
| **Run Playwright (All Browsers)** | `npm.cmd run test:e2e` | Runs across `chromium`, `firefox`, `webkit` per `playwright.config.ts` |
| **View Playwright HTML Report** | `npx.cmd playwright show-report` | Opens detailed trace/screenshot report |
