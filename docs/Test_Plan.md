# Test Plan — LearningQuest (`learn-quest`)

| Metadata | Details |
| :--- | :--- |
| **Course** | SE-3002 — Software Quality Engineering |
| **Application Under Test (AUT)** | LearningQuest (`learn-quest` v0.1.0) |
| **Target Repository / Baseline** | `https://github.com/zainab-a-raza/Learn-Quest-Learning-App` (`d:\learn-quest`, commit `589b30c`) |
| **Prepared By** | M. Shahmeer Latif (24K-3035), Talha Ali Khan (24K-3040), Zainab (24K-3080) |
| **Submitted To** | Ms. Syeda Rubab Jaffar |
| **Document Version** | 1.1 |
| **Date** | 2026-11-30 |
| **Related Documents** | [Test_Cases.md](./Test_Cases.md) · [Test_Suite.md](./Test_Suite.md) · [Test_Log.md](./Test_Log.md) · [Software_Testing_Project_Report.md](./Software_Testing_Project_Report.md) |

---

## 1. Purpose

**LearningQuest** (`learn-quest`) is a Next.js (App Router) full-stack web application backed by Supabase Authentication and PostgreSQL (`pg`). Its purpose is to provide an interactive, gamified, step-by-step coding and computer science learning platform with two user roles:

- **Students:** Register and authenticate via Supabase Auth, browse the course catalog, inspect course outlines, enroll in courses, read structured subtopic lessons (descriptions + code examples), attempt single-question multiple-choice quizzes per lesson (`submit_quiz_attempt`), track completion progress on their personal dashboard, and compete on per-course leaderboards.
- **Administrators:** Access a role-protected Admin Portal (`/admin`) guarded by Next.js Edge Middleware (`middleware.ts`) and server-side `requireAdmin` checks (`lib/auth.ts`) to view platform metrics and perform CRUD operations on Users, Courses, Topics, Subtopics, Quizzes, and Answer options.

The goal of this Test Plan is to establish the complete set of verification tasks, strategies, environments, schedules, entry/suspension/exit criteria, and responsibilities needed to identify unmet requirements and ensure release readiness prior to deployment. Per SE-3002 guidelines, this document is intended for inspection by the engineering team and project stakeholders/managers.

---

## 2. Features to be Tested

### 2.1 Base States

To ensure every test case is repeatable (Slide 16–17), all test cases start from and, where applicable, return to one of the following defined **Base States (`BS-xx`)**:

| Base State ID | Description | Pre-existing Condition |
| :--- | :--- | :--- |
| **BS-01** | Unauthenticated visitor on Home page (`/`) | Browser has no active Supabase session cookies; application server running at `http://localhost:3000`. |
| **BS-02** | Unauthenticated visitor on Login (`/login`) or Signup (`/signup`) page | No active Supabase session; test user credentials available in Supabase Auth + `users` table. |
| **BS-03** | Authenticated **Student** on Student Dashboard (`/dashboard`) | Logged in as seeded student (`role = 'student'`); at least one course with topics, subtopics, and quiz answers exists in PostgreSQL. |
| **BS-04** | Authenticated **Student** enrolled in Course `1` on Lesson Viewer (`/courses/1/learn/<subtopicId>`) | Student has an active row in `enrollments` and `user_progress` for Course `1`; selected subtopic has a quiz with at least 1 correct and 1 incorrect answer option. |
| **BS-05** | Authenticated **Admin** on Admin Dashboard (`/admin`) | Logged in as seeded admin (`role = 'admin'`); `users`, `courses`, `topics`, `subtopics`, `quizzes`, `answers` tables reachable. |
| **BS-06** | API Test Harness Ready (No Browser Required) | `http://localhost:3000` reachable by HTTP client (`fetch`/`curl`/Playwright `request`); valid student & admin UUIDs and invalid IDs prepared. |

### 2.2 Feature & Test Case Catalog

All functional and non-functional requirements mapped to test cases (`TC-01` through `TC-30`, detailed in [Test_Cases.md](./Test_Cases.md)):

| Feature Area | Req ID | Test Case ID & Title |
| :--- | :--- | :--- |
| **Public Landing, About & Navbar** | `FR-1` | `TC-01`: Verify Home page hero, course preview cards, and navigation to `/courses` |
| | `FR-1` | `TC-02`: Verify About page content and unauthenticated Navbar links |
| **Authentication (Signup / Login / Logout)** | `FR-2` | `TC-03`: Verify student signup validation with empty fields and mismatched passwords |
| | `FR-2` | `TC-04`: Verify student signup fails when password is fewer than 6 characters |
| | `FR-2` | `TC-05`: Verify successful new student account creation and redirect to `/login` |
| | `FR-2` | `TC-06`: Verify login validation for empty credentials and invalid password |
| | `FR-2` | `TC-07`: Verify valid student login redirects to `/dashboard` and updates Navbar |
| | `FR-2` | `TC-08`: Verify valid admin login redirects to `/admin` and shows Admin link |
| | `FR-2` | `TC-09`: Verify logout clears session and redirects to `/` |
| **Role-Based Access Control (RBAC)** | `FR-3` | `TC-10`: Verify unauthenticated user accessing `/admin` is redirected to `/login` |
| | `FR-3` | `TC-11`: Verify authenticated student accessing `/admin` is redirected to `/dashboard` |
| | `FR-3` | `TC-12`: Verify unauthenticated request to `/api/admin/courses` returns HTTP `401 Unauthorized` |
| | `FR-3` | `TC-13`: Verify student role request to `/api/admin/courses` returns HTTP `403 Forbidden` |
| **Course Catalog & Overview** | `FR-4` | `TC-14`: Verify course carousel navigation (`‹` / `›` and pagination dots) on `/courses` |
| | `FR-4` | `TC-15`: Verify course overview page (`/courses/[courseId]`) displays topics, subtopics, and handles invalid ID |
| **Course Enrollment & Resume** | `FR-5` | `TC-16`: Verify unauthenticated click on `Start Learning` prompts login and redirects to `/login` |
| | `FR-5` | `TC-17`: Verify authenticated student first-time enrollment creates progress and opens first lesson |
| | `FR-5` | `TC-18`: Verify re-clicking `Start Learning` on already-enrolled course resumes saved subtopic |
| **Lesson Viewer & Quiz Submission** | `FR-6` | `TC-19`: Verify lesson viewer renders description, code example (`N/A` hidden), and Next/Previous buttons |
| | `FR-6` | `TC-20`: Verify submitting a **correct** quiz answer displays `Correct 🎉`, records score, and auto-advances |
| | `FR-6` | `TC-21`: Verify submitting a **wrong** quiz answer displays `Wrong ❌` and does not auto-advance |
| | `FR-6` | `TC-22`: Verify `POST /api/quiz/submit` rejects missing or non-numeric parameters with HTTP `400` |
| **Student Dashboard & Progress** | `FR-7` | `TC-23`: Verify Student Dashboard displays empty-state CTA when user has zero enrollments |
| | `FR-7` | `TC-24`: Verify Student Dashboard renders enrolled course progress %, color threshold, and `Continue` navigation |
| **Course Leaderboard** | `FR-8` | `TC-25`: Verify Course Leaderboard displays ranked users ordered by `total_score` DESC and rejects invalid `courseId` |
| **Admin Portal — Content CRUD** | `FR-9` | `TC-26`: Verify Admin Course creation, auto-abbreviation generation, update, and deletion (`/admin/courses`) |
| | `FR-9` | `TC-27`: Verify Admin Topic & Subtopic creation and deletion (`/admin/topics`) |
| | `FR-9` | `TC-28`: Verify Admin Quiz question upsert, answer creation, and answer deletion (`/admin/quizzes`) |
| **Admin Portal — Users & Stats** | `FR-10` | `TC-29`: Verify Admin Users CRUD and protection against editing or deleting an `admin` user (`/admin/users`) |
| | `FR-10` | `TC-30`: Verify Admin Dashboard statistics cards match database counts (`/admin` & `/api/admin/stats`) |

---

## 3. Features Not to be Tested

The following areas are explicitly **excluded** from this test cycle:

1. **Supabase Managed Auth Internal Flows:** Email confirmation delivery, SMTP latency, JWT signing internals, OAuth providers, and password recovery flows (managed externally by Supabase).
2. **External Storage / CDN Availability:** Uptime and image delivery of external Supabase Storage URLs (`https://lolowxdmtfzceuilcbxu.supabase.co/storage/v1/object/public/course_images/dsfinal.png`) beyond verifying `<img>` element rendering in the DOM.
3. **Boilerplate Template Playwright Specs:** The starter files `e2e/example.spec.ts` and `tests/example.spec.ts` target `https://playwright.dev/` rather than LearningQuest and are excluded from LearningQuest functional test runs until replaced with application specs.
4. **PostgreSQL Stored Function Internals:** Internal SQL implementation details of database functions (`submit_quiz_attempt`, `update_course`, `delete_course`) are verified strictly at the API integration boundary rather than via direct PL/pgSQL unit harnesses in this cycle.
5. **Load, Stress & Penetration Testing:** High-concurrency load testing (>100 simultaneous quiz submissions) and formal security penetration audits are out of scope for the current alpha release.

---

## 4. Approach

Following the **Abstraction Levels of Testing** and **Manual vs. Automation Strategy** from SE-3002:

### 4.1 Testing Levels (Abstraction Hierarchy)

1. **Unit / Component Testing (White-Box — Developers):**
   - Isolate individual functions and React components before integration.
   - Examples: `requireAdmin(user_id)` in `lib/auth.ts` (mocking `pool.query` to test missing ID, user not found, student role, and admin role), `getProgressColor(p)` in `app/dashboard/page.tsx` (`>= 80` green, `>= 50` yellow, `< 50` red), `hasCode` guard (`"N/A"` / blank filtering) in `app/courses/[courseId]/learn/[subtopicId]/page.tsx`, `QuizBox` state transitions, and course abbreviation logic in `app/api/admin/courses/route.ts`.
2. **Integration Testing (Bottom-Up then Top-Down with Stubs & Drivers — Developers / QA):**
   - **Bottom-Up (with Test Drivers):** Verify database query helpers and API route handlers (`/api/courses`, `/api/enroll`, `/api/quiz/submit`, `/api/dashboard`, `/api/leaderboard/[courseId]`, `/api/admin/*`) using dedicated HTTP/driver scripts that supply both valid and malformed payloads.
   - **Top-Down (with Test Stubs / Mocks):** Test UI pages and Next.js Edge Middleware (`middleware.ts`) in isolation from live Supabase/PostgreSQL where needed by stubbing `supabase.auth.getSession()` / `pool.query` responses (mirroring the `InventoryStub` pattern from Slide 7).
3. **System Testing (Black-Box — Independent Testing Team):**
   - Execute full end-to-end workflows on the integrated Next.js + Supabase + PostgreSQL stack in a staging/local environment mirroring production, validating all `FR-1` through `FR-10` requirements without inspecting internal state.
4. **Acceptance Testing (End-User / Stakeholder Validation):**
   - Validate business and usability expectations using pre-written acceptance scenarios (`TS-03` Student Learning Journey and `TS-04` Admin Content Lifecycle) to grant or withhold release approval.

### 4.2 Manual vs. Automated Testing Strategy

- **Manual Testing (Slides 26–28):** Used for exploratory testing, visual layout inspection across viewports (`1440×900` desktop and `390×844` mobile), verifying native `alert()` dialogs, color gradient rendering (`primary_color` / `secondary_color`), and unscripted edge-case interactions.
- **Automated Testing (Slides 24, 29–38):**
  - **Static Quality Gates:** `eslint` (`npm.cmd run lint`) and TypeScript compiler (`npx.cmd tsc --noEmit`) run on every commit.
  - **Playwright (`@playwright/test` v1.64.1):** Selected over Selenium/UFT/Ranorex because LearningQuest is a TypeScript/Next.js web application and Playwright is already configured in `package.json` and `playwright.config.ts` with multi-browser support (`chromium`, `firefox`, `webkit`), zero license cost, and native API + UI assertion capabilities.
- **Regression Testing (Slides 19, 23–24):**
  - Executed after any corrective, perfective, adaptive, or preventive code change.
  - A minimum of **two full regression cycles** (Alpha-1 and Release Candidate) will run the automated regression suite (`TS-07`) plus high-risk manual checks.

---

## 5. Suspension Criteria and Resumption Requirements

### 5.1 Suspension Criteria (Halt Testing Immediately If Any Occur)
1. **Build / Compilation Failure:** `next build` or `tsc --noEmit` fails with errors preventing server startup.
2. **Environment / Backend Unavailability:** Supabase Auth service or PostgreSQL `DATABASE_URL` is unreachable or misconfigured (`.env.local` missing).
3. **Blocker Auth Defect:** Login (`/login`) or Middleware (`middleware.ts`) blocks all valid users or fails to enforce admin protection (`TC-07`, `TC-10`, `TC-12`).
4. **High Failure Rate:** More than **30%** of P0/Critical test cases fail during Smoke/Sanity execution (`TS-01` / `TS-02`).

### 5.2 Resumption Requirements (Conditions to Restart Testing)
1. Development team resolves the blocking defect and pushes a verified commit with passing `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build`.
2. Test environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL`) and seeded test accounts (`student` + `admin`) are restored to Base States `BS-01`–`BS-06`.
3. A smoke test pass (`TS-01`) succeeds at **100%** before resuming full suite execution.

---

## 6. Environmental Needs

| Category | Specification |
| :--- | :--- |
| **Hardware (Client/Runner)** | x64 PC/VM, minimum 8 GB RAM, 4 CPU cores, 10 GB free disk space |
| **Operating System** | Windows 10/11 (primary dev/QA host) or Ubuntu 22.04+ (CI runner) |
| **Runtime & Framework** | Node.js v20+, npm v10+, Next.js `16.1.6`, React `19.2.3`, TypeScript `5.x` |
| **Database & Auth** | PostgreSQL (via `pg` `8.20.0` with SSL) + Supabase Auth (`@supabase/ssr` `0.10.2`, `@supabase/supabase-js` `2.105.1`) |
| **Test & Lint Tools** | Playwright Test `@playwright/test` `1.64.1` (Chromium, Firefox, WebKit), ESLint `9.x` |
| **Networking** | Localhost HTTP (`http://localhost:3000`); outbound HTTPS/TLS required for Supabase Auth, Storage CDN, and PostgreSQL host |
| **Configuration** | `.env.local` containing valid `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `DATABASE_URL` |
| **Test Data Accounts** | 1 seeded Student account, 1 seeded Admin account, 1 zero-enrollment Student account, 1+ seeded Course with Topic, Subtopics, Quiz, and Answers |

---

## 7. Schedule

| Milestone | Activities | Start Date | End Date | Owner |
| :--- | :--- | :--- | :--- | :--- |
| **M1: Test Planning & Review** | Draft Test Plan, Test Cases, Test Suites; peer inspection | 2026-11-30 | 2026-12-01 | QA Lead & Dev Lead |
| **M2: Static Checks & Environment Setup** | Run ESLint, `tsc`, Next.js build; seed test DB & `.env.local` | 2026-11-30 | 2026-12-02 | Development Team |
| **M3: Unit & Integration Testing** | Execute white-box unit tests & API integration suite (`TS-06`) | 2026-12-02 | 2026-12-04 | Development Team |
| **M4: System Testing (Alpha Build — Iteration 1)** | Execute `TS-01` through `TS-05` (Manual + Playwright) and log defects | 2026-12-05 | 2026-12-08 | Independent QA Team |
| **M5: Defect Fixing & Regression Cycle 1** | Fix reported bugs; run Regression Suite (`TS-07`) | 2026-12-09 | 2026-12-11 | Dev Team & QA Team |
| **M6: Regression Cycle 2 & Acceptance Testing** | Final full regression (`TS-07`) + Acceptance walkthrough | 2026-12-12 | 2026-12-13 | QA Team & Stakeholders |
| **M7: Release Sign-off** | Finalize Test Log Summary Report & release decision | 2026-12-14 | 2026-12-14 | Project Manager / Lead |

---

## 8. Acceptance Criteria

Adapted from *Table 8-6: Acceptance criteria from a test plan* (Slide 20), LearningQuest is ready for release only when all objective standards below are met:

1. Successful completion of all planned testing tasks (`M1`–`M7`) as documented in the Test Schedule.
2. **Zero (0) Critical/Blocker** defects and **Zero (0) High-priority** open defects; quantity of medium- and low-level defects is within an acceptable threshold (<= 3 Medium, <= 5 Low) approved by the QA Lead.
3. User interfaces for all in-scope features (`/`, `/about`, `/login`, `/signup`, `/courses`, `/courses/[courseId]`, `/courses/[courseId]/learn/[subtopicId]`, `/courses/[courseId]/leaderboard`, `/dashboard`, `/admin/*`) are functionally complete.
4. Environment setup, `.env.local` requirements, and installation/run instructions are documented and verified.
5. Code reviews, `npm.cmd run lint` (0 errors), and `npx.cmd tsc --noEmit` (0 errors) pass cleanly.
6. All outstanding issues pertinent to this release are resolved and closed in the issue tracker.
7. All current code is committed under Git source control, builds cleanly (`npm.cmd run build`), and release commits are tagged/versioned.
8. All high-priority defects are corrected and re-tested via regression (`TS-07`) prior to release.
9. Any minor/low defects deferred past release have been reviewed and signed off as acceptable by project stakeholders.
10. End-user experience (navigation clarity, quiz feedback, progress bar updates) meets agreed usability standards.
11. Operational procedures exist for deployment, environment configuration, error recovery, and incident escalation.
12. Testing and release actions cause zero adverse effects on existing production Supabase user data or database schema integrity.

---

## 9. Roles and Responsibilities

| Role | Assigned Member(s) | Testing Level Ownership | Specific Responsibilities |
| :--- | :--- | :--- | :--- |
| **Software Developers** | Zainab (24K-3080) | Unit Testing & Bottom-Up Integration Testing | Write and run white-box component/API checks; fix ESLint/TypeScript issues; resolve defects; maintain stubs/drivers during development. |
| **QA / Independent Test Team** | Talha Ali Khan (24K-3040) | System Testing & Regression Testing | Inspect Test Plan; execute `TC-01`–`TC-30` (`TS-01`–`TS-07`); author and maintain Playwright E2E scripts (`e2e/`); record evidence in `Test_Log.md`; verify bug fixes. |
| **QA / Test Team Lead** | M. Shahmeer Latif (24K-3035) | Test Governance & Defect Triage | Manage test schedule, suspension/resumption decisions, defect severity triage, and final Test Log Summary Report sign-off. |
| **Project Manager / Stakeholders** | Ms. Syeda Rubab Jaffar (Instructor) | Acceptance Testing & Release Approval | Review Test Plan and Acceptance Criteria; participate in Acceptance Testing walkthrough; grant final release green light. |
