# Test Cases — LearningQuest (`learn-quest`)

| Metadata | Details |
| :--- | :--- |
| **Course** | SE-3002 — Software Quality Engineering |
| **Application Under Test (AUT)** | LearningQuest (`learn-quest` v0.1.0) |
| **Format Standard** | SE-3002 Lecture Slides 16–17 (`Name`, `Requirement`, `Preconditions`, `Steps`, `Expected results`) |
| **Total Test Cases** | 30 (`TC-01` – `TC-30`) |
| **Related Documents** | [Test_Plan.md](./Test_Plan.md) · [Test_Suite.md](./Test_Suite.md) · [Test_Log.md](./Test_Log.md) |

---

## Requirements Traceability Matrix (RTM)

| Requirement ID | Requirement Description | Mapped Test Cases |
| :--- | :--- | :--- |
| **FR-1** | Public Landing Page, About Page & Role-Aware Global Navbar | `TC-01`, `TC-02` |
| **FR-2** | Student/Admin Authentication (Signup validation, Login, Role redirect, Logout) | `TC-03`, `TC-04`, `TC-05`, `TC-06`, `TC-07`, `TC-08`, `TC-09` |
| **FR-3** | Role-Based Access Control (Middleware & `requireAdmin` enforcement) | `TC-10`, `TC-11`, `TC-12`, `TC-13` |
| **FR-4** | Course Catalog Carousel & Course Outline Overview | `TC-14`, `TC-15` |
| **FR-5** | Course Enrollment & Progress Resume Logic | `TC-16`, `TC-17`, `TC-18` |
| **FR-6** | Lesson Viewer & Quiz Submission (`submit_quiz_attempt`) | `TC-19`, `TC-20`, `TC-21`, `TC-22` |
| **FR-7** | Student Dashboard & Progress Bar Calculation | `TC-23`, `TC-24` |
| **FR-8** | Per-Course Leaderboard Ranking | `TC-25` |
| **FR-9** | Admin Content CRUD (Courses, Topics, Subtopics, Quizzes, Answers) | `TC-26`, `TC-27`, `TC-28` |
| **FR-10** | Admin User Management & Platform Statistics | `TC-29`, `TC-30` |

---

## FR-1: Public Pages & Global Navigation

### TC-01
| Field | Details |
| :--- | :--- |
| **Name** | TC-01: Verify Home page hero, course preview cards, and navigation to `/courses` |
| **Requirement** | FR-1 (Public Landing Page), Hero CTA & Course Previews |
| **Preconditions** | Browser is at base state `BS-01` (unauthenticated on `http://localhost:3000/`). |
| **Steps** | 1. Navigate to `http://localhost:3000/`.<br>2. Inspect the hero heading and platform stats (`12+ Courses`, `200+ Lessons`, `500+ Students`).<br>3. Inspect the 3 right-hand preview cards (`Structured Query Language`, `Programming Fundamentals`, `Object oriented`).<br>4. Click the `"Browse Courses"` button. |
| **Expected results** | 1. Hero heading `"Level up your coding skills like a quest"` is visible with no console errors.<br>2. All 3 course preview cards display their lesson counts and progress percentages (`62%`, `30%`, `0%`).<br>3. Browser navigates to `http://localhost:3000/courses`.<br>4. Return to base state `BS-01` by clicking `"Home"` in the Navbar. |

### TC-02
| Field | Details |
| :--- | :--- |
| **Name** | TC-02: Verify About page content and unauthenticated Navbar links |
| **Requirement** | FR-1 (Global Navbar & About Page) |
| **Preconditions** | Browser is at base state `BS-01` (unauthenticated on `http://localhost:3000/`). |
| **Steps** | 1. Inspect the top Navbar links and right-side action button.<br>2. Verify that `"Dashboard"` and `"Admin"` links are NOT rendered.<br>3. Click the `"About"` link in the Navbar.<br>4. Inspect the main heading and sections (`"🎯 Our Goal"`, `"📚 How It Works"`, `"⚡ Features"`). |
| **Expected results** | 1. Navbar displays logo `"⚡ LearningQuest"`, links `"Home"`, `"About"`, `"Courses"`, and `"Log in"` button.<br>2. `"Dashboard"` and `"Admin"` links are absent.<br>3. Browser navigates to `http://localhost:3000/about` and renders `"About This Platform"` with all 3 sections visible.<br>4. Return to base state `BS-01`. |

---

## FR-2: Authentication (Signup, Login, Logout)

### TC-03
| Field | Details |
| :--- | :--- |
| **Name** | TC-03: Verify student signup validation with empty fields and mismatched passwords |
| **Requirement** | FR-2 (User Registration — Client-Side Validation) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/signup`). |
| **Steps** | 1. Navigate to `http://localhost:3000/signup`.<br>2. Leave all 4 inputs blank and click `"Sign Up"`.<br>3. Enter `"Ali Raza"` in `"Full Name"`, `"ali.test@example.com"` in `"Email"`, `"Secret123"` in `"Password"`, and `"Secret456"` in `"Confirm Password"`.<br>4. Click `"Sign Up"`. |
| **Expected results** | 1. Step 2 displays red error banner `"Please fill in all fields"` and makes no Supabase auth call.<br>2. Step 4 displays red error banner `"Passwords do not match"`.<br>3. User remains on `/signup` with no row inserted into `users`. |

### TC-04
| Field | Details |
| :--- | :--- |
| **Name** | TC-04: Verify student signup fails when password is fewer than 6 characters |
| **Requirement** | FR-2 (User Registration — Password Minimum Length) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/signup`). |
| **Steps** | 1. Enter `"Sara Khan"` in `"Full Name"`.<br>2. Enter `"sara.short@example.com"` in `"Email"`.<br>3. Enter `"12345"` in `"Password"`.<br>4. Enter `"12345"` in `"Confirm Password"`.<br>5. Click `"Sign Up"`. |
| **Expected results** | 1. Red error banner displays `"Password must be at least 6 characters"`.<br>2. No account is created in Supabase Auth or `users`. |

### TC-05
| Field | Details |
| :--- | :--- |
| **Name** | TC-05: Verify successful new student account creation and redirect to `/login` |
| **Requirement** | FR-2 (User Registration — Happy Path) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/signup`); email `"sqe.student01@example.com"` does not exist in Supabase Auth or `users`. |
| **Steps** | 1. Enter `"SQE Student One"` in `"Full Name"`.<br>2. Enter `"sqe.student01@example.com"` in `"Email"`.<br>3. Enter `"Pass@1234"` in `"Password"`.<br>4. Enter `"Pass@1234"` in `"Confirm Password"`.<br>5. Click `"Sign Up"` and accept the browser `alert()` dialog. |
| **Expected results** | 1. Browser alert displays `"Account created successfully!"`.<br>2. A new row is created in `users` with `name = "SQE Student One"`, `email = "sqe.student01@example.com"`, `role = "student"`.<br>3. Browser redirects to `http://localhost:3000/login`. |

### TC-06
| Field | Details |
| :--- | :--- |
| **Name** | TC-06: Verify login validation for empty credentials and invalid password |
| **Requirement** | FR-2 (User Authentication — Negative Cases) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/login`); valid student `"sqe.student01@example.com"` exists. |
| **Steps** | 1. Navigate to `http://localhost:3000/login`.<br>2. Leave `"you@example.com"` and `"Enter your password"` blank and click `"Sign In"`.<br>3. Enter `"sqe.student01@example.com"` in Email and `"WrongPass99"` in Password.<br>4. Click `"Sign In"`. |
| **Expected results** | 1. Step 2 displays error `"Please enter both email and password"`.<br>2. Step 4 displays Supabase error message (e.g., `"Invalid login credentials"`).<br>3. User remains on `/login` with no active session. |

### TC-07
| Field | Details |
| :--- | :--- |
| **Name** | TC-07: Verify valid student login redirects to `/dashboard` and updates Navbar |
| **Requirement** | FR-2 (Student Authentication & Role Routing) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/login`); seeded student `"student@learnquest.test"` / `"Student@123"` exists with `role = 'student'`. |
| **Steps** | 1. Enter `"student@learnquest.test"` in the Email input (`placeholder="you@example.com"`).<br>2. Enter `"Student@123"` in the Password input (`placeholder="Enter your password"`).<br>3. Click `"Sign In"`.<br>4. Inspect URL and Navbar after full page navigation completes. |
| **Expected results** | 1. Browser performs full reload to `http://localhost:3000/dashboard`.<br>2. Navbar displays links `"Home"`, `"About"`, `"Courses"`, `"Dashboard"`, avatar `"S"`, and `"Logout"` button (no `"Admin"` link).<br>3. Session arrives at base state `BS-03`. |

### TC-08
| Field | Details |
| :--- | :--- |
| **Name** | TC-08: Verify valid admin login redirects to `/admin` and shows Admin link |
| **Requirement** | FR-2 (Admin Authentication & Role Routing) |
| **Preconditions** | Browser is at base state `BS-02` (`http://localhost:3000/login`); seeded admin `"admin@learnquest.test"` / `"Admin@123"` exists with `role = 'admin'`. |
| **Steps** | 1. Enter `"admin@learnquest.test"` in Email.<br>2. Enter `"Admin@123"` in Password.<br>3. Press `Enter` key inside Password input.<br>4. Inspect URL and Navbar. |
| **Expected results** | 1. Browser navigates to `http://localhost:3000/admin` showing `"Admin Dashboard"`.<br>2. Navbar shows `"Home"`, `"About"`, `"Admin"`, avatar `"A"`, and `"Logout"` button (`"Courses"` link is hidden for admin).<br>3. Session arrives at base state `BS-05`. |

### TC-09
| Field | Details |
| :--- | :--- |
| **Name** | TC-09: Verify logout clears session and redirects to `/` |
| **Requirement** | FR-2 (Session Termination) |
| **Preconditions** | Browser is at base state `BS-03` (logged in as student on `/dashboard`). |
| **Steps** | 1. Click `"Logout"` in the top Navbar.<br>2. Inspect URL and Navbar.<br>3. Attempt to navigate directly to `http://localhost:3000/dashboard`. |
| **Expected results** | 1. Browser redirects to `http://localhost:3000/`.<br>2. Navbar reverts to unauthenticated state showing `"Log in"` button.<br>3. Navigating to `/dashboard` redirects back to `/login` (returns to `BS-01`). |

---

## FR-3: Role-Based Access Control (RBAC)

### TC-10
| Field | Details |
| :--- | :--- |
| **Name** | TC-10: Verify unauthenticated user accessing `/admin` is redirected to `/login` |
| **Requirement** | FR-3 (Middleware Route Protection — Unauthenticated) |
| **Preconditions** | Browser is at base state `BS-01` (no Supabase session cookie). |
| **Steps** | 1. Navigate directly to `http://localhost:3000/admin`.<br>2. Navigate directly to `http://localhost:3000/admin/courses`. |
| **Expected results** | 1. `middleware.ts` intercepts both requests and redirects browser to `http://localhost:3000/login`.<br>2. No admin statistics or course CRUD controls are exposed. |

### TC-11
| Field | Details |
| :--- | :--- |
| **Name** | TC-11: Verify authenticated student accessing `/admin` is redirected to `/dashboard` |
| **Requirement** | FR-3 (Middleware Route Protection — Student Role) |
| **Preconditions** | Browser is at base state `BS-03` (authenticated with `role = 'student'`). |
| **Steps** | 1. In the address bar, navigate to `http://localhost:3000/admin`.<br>2. Navigate to `http://localhost:3000/admin/users`. |
| **Expected results** | 1. `middleware.ts` checks `users.role` (`"student" !== "admin"`) and redirects both requests to `http://localhost:3000/dashboard`.<br>2. Admin portal content never renders. |

### TC-12
| Field | Details |
| :--- | :--- |
| **Name** | TC-12: Verify unauthenticated request to `/api/admin/courses` returns HTTP `401 Unauthorized` |
| **Requirement** | FR-3 (Admin API Middleware Guard) |
| **Preconditions** | Test harness is at base state `BS-06` (no session cookies). |
| **Steps** | 1. Send `GET http://localhost:3000/api/admin/courses` with no cookies and no `x-user-id` header.<br>2. Send `POST http://localhost:3000/api/admin/courses` with body `{"name":"Test"}`. |
| **Expected results** | 1. Both requests return HTTP status `401`.<br>2. Response JSON body equals `{"error":"Unauthorized"}`. |

### TC-13
| Field | Details |
| :--- | :--- |
| **Name** | TC-13: Verify student role request to `/api/admin/courses` returns HTTP `403 Forbidden` |
| **Requirement** | FR-3 (Admin API Role Guard — Middleware + `requireAdmin`) |
| **Preconditions** | Test harness is at base state `BS-06`; valid student session cookie and student UUID `<student_uuid>` available. |
| **Steps** | 1. Send `GET http://localhost:3000/api/admin/courses` with authenticated student session cookie and header `x-user-id: <student_uuid>`.<br>2. Send `DELETE http://localhost:3000/api/admin/courses/1` with authenticated student session cookie. |
| **Expected results** | 1. Both requests return HTTP status `403`.<br>2. Response JSON body equals `{"error":"Forbidden"}` (from `middleware.ts`) or `{"error":"Unauthorized"}` (if `requireAdmin` is reached directly). |

---

## FR-4: Course Catalog & Overview

### TC-14
| Field | Details |
| :--- | :--- |
| **Name** | TC-14: Verify course carousel navigation (`‹` / `›` and pagination dots) on `/courses` |
| **Requirement** | FR-4 (Course Catalog Carousel) |
| **Preconditions** | Browser is at `BS-01`; at least 2 courses exist in `courses` table (e.g., Course 1 `SQL` and Course 2 `PF`). |
| **Steps** | 1. Navigate to `http://localhost:3000/courses`.<br>2. Observe the active slide card (`course_abbr`, description, `"Start Learning"`, `"View Details"`).<br>3. Click the right arrow button `"›"`.<br>4. Click the left arrow button `"‹"`.<br>5. Click the second pagination dot button below the carousel. |
| **Expected results** | 1. Step 1 renders the first course (`courses[0]`).<br>2. Step 3 advances slide index to `courses[1]` and highlights dot 2 (`w-6 bg-blue-500`).<br>3. Step 4 returns slide index to `courses[0]`.<br>4. Step 5 jumps directly to `courses[1]`. |

### TC-15
| Field | Details |
| :--- | :--- |
| **Name** | TC-15: Verify course overview page (`/courses/[courseId]`) displays topics, subtopics, and handles invalid ID |
| **Requirement** | FR-4 (Course Outline & Error Handling) |
| **Preconditions** | Browser is at `BS-01`; Course `1` exists with >= 1 topic and >= 1 subtopic. |
| **Steps** | 1. From `/courses`, click `"View Details"` on Course `1`.<br>2. Verify `"Course Overview"`, `"Start Learning →"`, `"🏆 Leaderboard"`, and topic/subtopic cards.<br>3. Navigate to `http://localhost:3000/courses/abc`.<br>4. Navigate to `http://localhost:3000/courses/999999`. |
| **Expected results** | 1. `/courses/1` displays course name, topic titles, and clickable subtopic links.<br>2. `/courses/abc` displays `"Invalid course ID."` and a `"Back to Courses"` link.<br>3. `/courses/999999` displays `"Course not found"` (API `404`) and a `"Back to Courses"` link. |

---

## FR-5: Course Enrollment & Resume Progress

### TC-16
| Field | Details |
| :--- | :--- |
| **Name** | TC-16: Verify unauthenticated click on `Start Learning` prompts login and redirects to `/login` |
| **Requirement** | FR-5 (Enrollment Authentication Gate) |
| **Preconditions** | Browser is at `BS-01` (unauthenticated). |
| **Steps** | 1. Navigate to `http://localhost:3000/courses`.<br>2. Click `"Start Learning"` on the active course slide.<br>3. Accept the browser `alert()` dialog. |
| **Expected results** | 1. Alert dialog displays `"Please login first"`.<br>2. No `POST /api/enroll` request is sent.<br>3. Browser redirects to `http://localhost:3000/login`. |

### TC-17
| Field | Details |
| :--- | :--- |
| **Name** | TC-17: Verify authenticated student first-time enrollment creates progress and opens first lesson |
| **Requirement** | FR-5 (Course Enrollment & Initial Progress) |
| **Preconditions** | Browser is at `BS-03` (authenticated student); student is NOT enrolled in Course `1`; Course `1` has subtopics `[s1, s2, ...]`. |
| **Steps** | 1. Navigate to `http://localhost:3000/courses`.<br>2. Ensure Course `1` is active in the carousel.<br>3. Click `"Start Learning"`. |
| **Expected results** | 1. `POST /api/enroll` returns HTTP `200` with `{"success": true, "subtopicId": <s1>}`.<br>2. Rows are inserted into `enrollments` and `user_progress` (`current_subtopic_id = <s1>`).<br>3. Browser navigates to `/courses/1/learn/<s1>`. |

### TC-18
| Field | Details |
| :--- | :--- |
| **Name** | TC-18: Verify re-clicking `Start Learning` on already-enrolled course resumes saved subtopic |
| **Requirement** | FR-5 (Resume Existing Enrollment) |
| **Preconditions** | Follows `TC-17`; student is enrolled in Course `1` with `user_progress.current_subtopic_id = <s2>`. |
| **Steps** | 1. Navigate to `http://localhost:3000/courses`.<br>2. Click `"Start Learning"` on Course `1`.<br>3. Accept the browser `alert()` dialog. |
| **Expected results** | 1. `POST /api/enroll` returns HTTP `200` with `{"alreadyEnrolled": true, "subtopicId": <s2>}`.<br>2. Alert displays `"You're already enrolled! Continuing where you left off."`.<br>3. Browser navigates directly to `/courses/1/learn/<s2>`. |

---

## FR-6: Lesson Viewer & Quiz Submission

### TC-19
| Field | Details |
| :--- | :--- |
| **Name** | TC-19: Verify lesson viewer renders description, code example (`N/A` hidden), and Next/Previous buttons |
| **Requirement** | FR-6 (Lesson Content Display & Navigation) |
| **Preconditions** | Browser is at `BS-04` on Lesson 1 of Course `1` (where `code_example` is valid SQL/code), and Course `1` also has Lesson 2 (e.g., `code_example = "N/A"`). |
| **Steps** | 1. Inspect Lesson 1 UI: counter, subtopic heading, description, `<pre><code>` block, `"Next →"`, and absence of `"← Previous Lesson"`.<br>2. Click `"Next →"` to navigate to Lesson 2.<br>3. Inspect Lesson 2 for `<pre><code>` block and `"← Previous Lesson"` button.<br>4. Click `"← Previous Lesson"`. |
| **Expected results** | 1. Lesson 1 shows `"Lesson 1 of N"`, renders the `<pre><code>` block, and hides `"← Previous Lesson"`.<br>2. Lesson 2 shows `"Lesson 2 of N"`, hides `<pre><code>` when `code_example` is `"N/A"`, and shows `"← Previous Lesson"`.<br>3. Step 4 returns to Lesson 1. |

### TC-20
| Field | Details |
| :--- | :--- |
| **Name** | TC-20: Verify submitting a **correct** quiz answer displays `Correct 🎉`, records score, and auto-advances |
| **Requirement** | FR-6 (Quiz Evaluation & Auto-Advance) |
| **Preconditions** | Browser is at `BS-04` on Lesson 1 (`/courses/1/learn/<s1>`) which has a quiz with correct answer `A_correct`. |
| **Steps** | 1. Verify `"Submit"` button is initially disabled.<br>2. Click the answer option `A_correct`.<br>3. Click `"Submit"`.<br>4. Wait 1.5 seconds and observe UI and URL. |
| **Expected results** | 1. `POST /api/quiz/submit` returns HTTP `200` with `is_correct: true`.<br>2. Selected answer highlights green (`border-green-500`), feedback text displays `"Correct 🎉"`, and button text changes to `"Submitted"`.<br>3. After ~1200 ms, browser auto-advances to `/courses/1/learn/<next_subtopic_id>` (or `/courses/1` if last lesson). |

### TC-21
| Field | Details |
| :--- | :--- |
| **Name** | TC-21: Verify submitting a **wrong** quiz answer displays `Wrong ❌` and does not auto-advance |
| **Requirement** | FR-6 (Quiz Evaluation — Incorrect Answer) |
| **Preconditions** | Browser is at `BS-04` on Lesson 2 (`/courses/1/learn/<s2>`) which has a quiz with incorrect answer `A_wrong` and correct answer `A_correct`. |
| **Steps** | 1. Click the incorrect answer option `A_wrong`.<br>2. Click `"Submit"`.<br>3. Wait 2 seconds and observe answer highlighting, feedback text, and URL. |
| **Expected results** | 1. `POST /api/quiz/submit` returns HTTP `200` with `is_correct: false`.<br>2. `A_wrong` highlights red (`border-red-500`), `A_correct` highlights green (`border-green-500`), and feedback displays `"Wrong ❌"`.<br>3. Browser remains on `/courses/1/learn/<s2>` (no auto-advance). |

### TC-22
| Field | Details |
| :--- | :--- |
| **Name** | TC-22: Verify `POST /api/quiz/submit` rejects missing or non-numeric parameters with HTTP `400` |
| **Requirement** | FR-6 (Quiz API Input Validation) |
| **Preconditions** | Test harness is at `BS-06`. |
| **Steps** | 1. Send `POST http://localhost:3000/api/quiz/submit` with body `{"userId":"","subtopicId":1,"courseId":1,"selectedAnswerId":1}`.<br>2. Send `POST http://localhost:3000/api/quiz/submit` with body `{"userId":"00000000-0000-0000-0000-000000000001","subtopicId":"abc","courseId":1,"selectedAnswerId":1}`. |
| **Expected results** | 1. Both requests return HTTP status `400`.<br>2. Both JSON responses equal `{"error":"Missing or invalid fields"}`. |

---

## FR-7: Student Dashboard & Progress Tracking

### TC-23
| Field | Details |
| :--- | :--- |
| **Name** | TC-23: Verify Student Dashboard displays empty-state CTA when user has zero enrollments |
| **Requirement** | FR-7 (Student Dashboard — Empty State) |
| **Preconditions** | Authenticated as a newly created student (`sqe.student01@example.com`, 0 rows in `enrollments`) on `/dashboard`. |
| **Steps** | 1. Navigate to `http://localhost:3000/dashboard`.<br>2. Inspect page greeting, empty-state message, and action link.<br>3. Click `"Browse Courses"`. |
| **Expected results** | 1. Greeting displays `"Welcome back, SQE Student One 👋"`.<br>2. Card displays `"You haven't enrolled in any courses yet."` and `"Browse Courses"` link.<br>3. Clicking `"Browse Courses"` navigates to `/courses`. |

### TC-24
| Field | Details |
| :--- | :--- |
| **Name** | TC-24: Verify Student Dashboard renders enrolled course progress %, color threshold, and `Continue` navigation |
| **Requirement** | FR-7 (Progress Calculation & Resume) |
| **Preconditions** | Browser is at `BS-03`; student is enrolled in Course `1` (`total_subtopics = 4`, `completed_subtopics = 2`, `progress_percent = 50`). |
| **Steps** | 1. Navigate to `http://localhost:3000/dashboard`.<br>2. Inspect the Course `1` card title, `"Current:"` subtopic label, progress percentage text, and progress bar CSS color class.<br>3. Click `"Continue"`. |
| **Expected results** | 1. Card shows `50%` and yellow progress bar (`bg-yellow-500` for `50 <= p < 80`; `bg-red-500` for `< 50`; `bg-green-500` for `>= 80`).<br>2. `"Continue"` navigates directly to `/courses/1/learn/<current_subtopic_id>`. |

---

## FR-8: Course Leaderboard

### TC-25
| Field | Details |
| :--- | :--- |
| **Name** | TC-25: Verify Course Leaderboard displays ranked users ordered by `total_score` DESC and rejects invalid `courseId` |
| **Requirement** | FR-8 (Course Leaderboard UI & API) |
| **Preconditions** | Browser is at `BS-01` / API at `BS-06`; Course `1` has quiz attempts recorded for >= 2 users. |
| **Steps** | 1. Navigate to `http://localhost:3000/courses/1/leaderboard`.<br>2. Verify table headers (`Rank`, `Name`, `Score`) and descending order of `total_score` with `#1`, `#2`, ... ranks.<br>3. Navigate to `http://localhost:3000/courses/0/leaderboard`.<br>4. Send `GET http://localhost:3000/api/leaderboard/0`. |
| **Expected results** | 1. `/courses/1/leaderboard` renders ranked table sorted by highest `total_score` first.<br>2. `/courses/0/leaderboard` displays `"Invalid course ID"`.<br>3. `GET /api/leaderboard/0` returns HTTP `400` with `{"error":"Invalid courseId","received":"0"}`. |

---

## FR-9: Admin Content Management (Courses, Topics, Subtopics, Quizzes)

### TC-26
| Field | Details |
| :--- | :--- |
| **Name** | TC-26: Verify Admin Course creation, auto-abbreviation generation, update, and deletion (`/admin/courses`) |
| **Requirement** | FR-9 (Admin Course CRUD) |
| **Preconditions** | Browser is at `BS-05` (`http://localhost:3000/admin`). |
| **Steps** | 1. Click `"Manage Courses"` to open `/admin/courses`.<br>2. Enter `"Software Quality Engineering"` in `"Name"` and `"SQE test course"` in `"Description"`, then click `"Create"`.<br>3. Click `"Edit"` on `"Software Quality Engineering"`, change `"Name"` to `"Software Quality Eng Updated"`, and click `"Update"`.<br>4. Click `"Delete"` on `"Software Quality Eng Updated"`. |
| **Expected results** | 1. Step 2 executes `POST /api/admin/courses`, generates `course_abbr = "SQE"` (with timestamp suffix if duplicate), and displays the course in the list.<br>2. Step 3 executes `PUT /api/admin/courses/<id>` and updates the displayed name to `"Software Quality Eng Updated"`.<br>3. Step 4 executes `DELETE /api/admin/courses/<id>` and removes the course from the list. |

### TC-27
| Field | Details |
| :--- | :--- |
| **Name** | TC-27: Verify Admin Topic & Subtopic creation and deletion (`/admin/topics`) |
| **Requirement** | FR-9 (Admin Topic & Subtopic CRUD) |
| **Preconditions** | Browser is at `BS-05`; Course `1` exists. |
| **Steps** | 1. Click `"Manage Topics"` to open `/admin/topics`.<br>2. Select Course `1` from the `"Select Course"` dropdown.<br>3. Enter `"SQE Automated Testing"` in `"New topic"` and click `"Add"`.<br>4. Click `"SQE Automated Testing"` in the Topics list.<br>5. Enter `"JUnit Basics"` in `"Name"`, `"Intro to unit tests"` in `"Description"`, `"assertEquals(5, add(2,3));"` in `"Code"`, and click `"Add Subtopic"`.<br>6. Click `"Delete"` on `"JUnit Basics"`, then click `"Delete"` on `"SQE Automated Testing"`. |
| **Expected results** | 1. Topic `"SQE Automated Testing"` appears in Topics list (`POST /api/admin/topics`).<br>2. Subtopic `"JUnit Basics"` appears in Subtopics list (`POST /api/admin/subtopics`).<br>3. Deleting the subtopic and topic removes both cleanly via `DELETE /api/admin/subtopics/<id>` and `DELETE /api/admin/topics/<id>`. |

### TC-28
| Field | Details |
| :--- | :--- |
| **Name** | TC-28: Verify Admin Quiz question upsert, answer creation, and answer deletion (`/admin/quizzes`) |
| **Requirement** | FR-9 (Admin Quiz & Answer CRUD) |
| **Preconditions** | Browser is at `BS-05`; Course `1` -> Topic `T1` -> Subtopic `S1` exists. |
| **Steps** | 1. Click `"Manage Quizzes"` to open `/admin/quizzes`.<br>2. Select Course `1`, Topic `T1`, and Subtopic `S1`.<br>3. Enter `"What does SELECT * FROM users return?"` in `"Question text"` and click `"Save Question"`.<br>4. Enter `"All rows and columns"` in `"New answer option"`, check `"Correct"`, and click `"Add Answer"`.<br>5. Enter `"Only user IDs"` in `"New answer option"`, leave `"Correct"` unchecked, and click `"Add Answer"`.<br>6. Click `"Delete"` next to `"Only user IDs"`. |
| **Expected results** | 1. `"Save Question"` creates/updates the quiz question (`POST /api/admin/quizzes`).<br>2. `"All rows and columns ✔"` and `"Only user IDs"` appear in the answer list.<br>3. Deleting `"Only user IDs"` sets any referencing `quiz_attempts.selected_answer_id` to `NULL` and removes the answer row. |

---

## FR-10: Admin Users & Platform Statistics

### TC-29
| Field | Details |
| :--- | :--- |
| **Name** | TC-29: Verify Admin Users CRUD and protection against editing or deleting an `admin` user (`/admin/users`) |
| **Requirement** | FR-10 (Admin User Management & Admin Protection) |
| **Preconditions** | Browser is at `BS-05`; at least 1 `admin` user exists. |
| **Steps** | 1. Click `"Manage Users"` to open `/admin/users`.<br>2. Create student: enter `"Temp QA Student"` (`Name`), `"temp.qa@example.com"` (`Email`), select `"Student"`, click `"Create"`.<br>3. Click `"Edit"` on `"Temp QA Student"`, update Name to `"Temp QA Student Edited"`, click `"Update"`.<br>4. Click `"Delete"` on an `admin` row in the users table and accept the `alert()`.<br>5. Send `PUT /api/admin/users/<admin_id>?user_id=<admin_id>` via API.<br>6. Click `"Delete"` on `"Temp QA Student Edited"`. |
| **Expected results** | 1. Student user is created, updated, and finally deleted cleanly.<br>2. Step 4 triggers client-side alert `"Cannot delete admin user"` without deleting the admin.<br>3. Step 5 returns HTTP `403` with `{"error":"Cannot edit admin user"}`. |

### TC-30
| Field | Details |
| :--- | :--- |
| **Name** | TC-30: Verify Admin Dashboard statistics cards match database counts (`/admin` & `/api/admin/stats`) |
| **Requirement** | FR-10 (Admin Statistics Accuracy) |
| **Preconditions** | Browser is at `BS-05` (`http://localhost:3000/admin`). |
| **Steps** | 1. Inspect the 4 stat cards (`Users`, `Courses`, `Quizzes`, `Topics`) on `/admin`.<br>2. With admin session cookie, request `GET http://localhost:3000/api/admin/stats`.<br>3. Compare `Users`, `Courses`, `Quizzes`, `Topics` card numbers against `total_users`, `total_courses`, `total_quizzes`, `total_topics` in the API JSON response. |
| **Expected results** | 1. All 4 stat cards render non-negative integer counts.<br>2. `/api/admin/stats` returns HTTP `200` with `total_users`, `total_courses`, `total_topics`, `total_subtopics`, `total_quizzes`, `total_attempts`.<br>3. Displayed card counts match the API/database counts identically. |
