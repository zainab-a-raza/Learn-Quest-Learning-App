import fs from "fs";
import path from "path";
import { test, expect, Page } from "@playwright/test";
import { Pool } from "pg";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2]
        .trim()
        .replace(/^['"]|['"]$/g, "");
    }
  }
}

loadEnvLocal();

const DATABASE_URL = process.env.DATABASE_URL!;

async function createConfirmedSupabaseUser(
  pool: Pool,
  email: string,
  password: string,
  name: string,
  role: "student" | "admin"
): Promise<string> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userRes = await client.query<{ id: string }>(
      `INSERT INTO auth.users (
         instance_id,
         id,
         aud,
         role,
         email,
         encrypted_password,
         email_confirmed_at,
         raw_app_meta_data,
         raw_user_meta_data,
         created_at,
         updated_at,
         confirmation_token,
         recovery_token,
         email_change_token_new,
         email_change,
         is_sso_user,
         is_anonymous
       )
       VALUES (
         '00000000-0000-0000-0000-000000000000',
         gen_random_uuid(),
         'authenticated',
         'authenticated',
         $1,
         extensions.crypt($2, extensions.gen_salt('bf')),
         NOW(),
         '{"provider":"email","providers":["email"]}'::jsonb,
         jsonb_build_object('name', $3::text),
         NOW(),
         NOW(),
         '',
         '',
         '',
         '',
         false,
         false
       )
       RETURNING id`,
      [email, password, name]
    );
    const userId = userRes.rows[0].id;

    await client.query(
      `INSERT INTO auth.identities (
         id,
         user_id,
         identity_data,
         provider,
         provider_id,
         last_sign_in_at,
         created_at,
         updated_at
       )
       VALUES (
         gen_random_uuid(),
         $1::uuid,
         jsonb_build_object('sub', $2::text, 'email', $3::text),
         'email',
         $2::text,
         NOW(),
         NOW(),
         NOW()
       )`,
      [userId, userId, email]
    );

    await client.query(
      `INSERT INTO public.users (id, name, email, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, role = EXCLUDED.role`,
      [userId, name, email, role]
    );

    await client.query("COMMIT");
    return userId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function cleanupUser(pool: Pool, userId: string | undefined) {
  if (!userId) return;
  await pool.query(`DELETE FROM quiz_attempts WHERE user_id = $1`, [userId]);
  await pool.query(`DELETE FROM user_progress WHERE user_id = $1`, [userId]);
  await pool.query(`DELETE FROM leaderboard WHERE user_id = $1`, [userId]);
  await pool.query(`DELETE FROM enrollments WHERE user_id = $1`, [userId]);
  await pool.query(`DELETE FROM public.users WHERE id = $1`, [userId]);
  await pool.query(`DELETE FROM auth.users WHERE id = $1`, [userId]);
}

async function loginViaUi(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByPlaceholder("you@example.com").fill(email);
  await page.getByPlaceholder("Enter your password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
}

test.describe.serial(
  "TS-04 & TS-05 & Live RBAC: Live Supabase + PostgreSQL Tests",
  () => {
    test.setTimeout(60000);
    let pool: Pool;
    let adminId: string;
    let studentId: string;
    const runTag = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const adminEmail = `sqe.admin.${runTag}@gmail.com`;
    const studentEmail = `sqe.student.${runTag}@gmail.com`;
    const testPass = "SqeTest@1234";
    const createdCourseIds: number[] = [];

    test.beforeAll(async () => {
      pool = new Pool({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      });
      adminId = await createConfirmedSupabaseUser(
        pool,
        adminEmail,
        testPass,
        "SQE Live Admin",
        "admin"
      );
      studentId = await createConfirmedSupabaseUser(
        pool,
        studentEmail,
        testPass,
        "SQE Live Student",
        "student"
      );
    });

    test.afterAll(async () => {
      if (!pool) return;
      for (const cid of createdCourseIds) {
        await pool.query(
          `DELETE FROM quiz_attempts WHERE subtopic_id IN (
             SELECT s.id FROM subtopics s JOIN topics t ON t.id = s.topic_id WHERE t.course_id = $1
           )`,
          [cid]
        );
        await pool.query(`DELETE FROM user_progress WHERE course_id = $1`, [
          cid,
        ]);
        await pool.query(`DELETE FROM leaderboard WHERE course_id = $1`, [cid]);
        await pool.query(`DELETE FROM enrollments WHERE course_id = $1`, [cid]);
        await pool.query(`DELETE FROM courses WHERE course_id = $1`, [cid]);
      }
      await pool.query(
        `DELETE FROM public.users WHERE email = $1`,
        [`temp.qa.${runTag}@gmail.com`]
      );
      await cleanupUser(pool, studentId);
      await cleanupUser(pool, adminId);
      await pool.end();
    });

    test("TC-11 & TC-13: Authenticated live student is blocked from /admin (redirect) and /api/admin/courses (403)", async ({
      page,
    }) => {
      await loginViaUi(page, studentEmail, testPass);
      await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });

      // TC-11: middleware redirects student away from /admin and /admin/users
      await page.goto("/admin");
      await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });

      await page.goto("/admin/users");
      await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });

      // TC-13: middleware blocks student role API call with 403 Forbidden
      const getRes = await page.request.get("/api/admin/courses", {
        headers: { "x-user-id": studentId },
      });
      expect(getRes.status()).toBe(403);
      expect(await getRes.json()).toEqual({ error: "Forbidden" });

      const delRes = await page.request.delete("/api/admin/courses/1");
      expect(delRes.status()).toBe(403);
      expect(await delRes.json()).toEqual({ error: "Forbidden" });
    });

    test("TC-08 & TC-30: Valid admin login redirects to /admin, updates Navbar, and stats match /api/admin/stats", async ({
      page,
    }) => {
      await page.goto("/login");
      await page.getByPlaceholder("you@example.com").fill(adminEmail);
      const pwdInput = page.getByPlaceholder("Enter your password");
      await pwdInput.fill(testPass);
      await pwdInput.press("Enter");

      await expect(page).toHaveURL(/\/admin$/, { timeout: 20000 });
      await expect(
        page.getByRole("heading", { name: "Admin Dashboard" })
      ).toBeVisible({ timeout: 20000 });
      await expect(page.getByText("Welcome, SQE Live Admin")).toBeVisible({
        timeout: 15000,
      });

      const nav = page.locator("nav");
      await expect(nav.getByRole("link", { name: "Admin" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Courses" })).toHaveCount(0);

      // TC-30: Compare dashboard stat cards against /api/admin/stats
      const statsRes = await page.request.get("/api/admin/stats");
      expect(statsRes.status()).toBe(200);
      const stats = (await statsRes.json()) as {
        total_users: number;
        total_courses: number;
        total_quizzes: number;
        total_topics: number;
      };

      const cardValue = async (title: string) => {
        const card = page
          .locator("div.bg-gray-800", {
            has: page.locator("p", { hasText: new RegExp(`^${title}$`) }),
          })
          .first();
        return Number(await card.locator("p").nth(1).innerText());
      };

      expect(await cardValue("Users")).toBe(stats.total_users);
      expect(await cardValue("Courses")).toBe(stats.total_courses);
      expect(await cardValue("Quizzes")).toBe(stats.total_quizzes);
      expect(await cardValue("Topics")).toBe(stats.total_topics);
    });

    test("TC-26: Admin Course create, auto-abbr, update, and delete (/admin/courses)", async ({
      page,
    }) => {
      await loginViaUi(page, adminEmail, testPass);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20000 });

      const manageCoursesBtn = page.getByRole("button", {
        name: "Manage Courses",
      });
      await expect(manageCoursesBtn).toBeVisible({ timeout: 20000 });
      await manageCoursesBtn.click();
      await expect(page).toHaveURL(/\/admin\/courses$/, { timeout: 15000 });
      await expect(page.getByText("Loading courses...")).toHaveCount(0, {
        timeout: 20000,
      });

      const courseName = `Software Quality Engineering ${runTag}`;
      const updatedName = `Software Quality Eng Updated ${runTag}`;

      await page.getByPlaceholder("Name").fill(courseName);
      await page.getByPlaceholder("Description").fill("SQE test course");
      await page.getByRole("button", { name: "Create" }).click();

      const createdRow = page.locator("div.bg-gray-800", {
        hasText: courseName,
      });
      await expect(createdRow).toBeVisible({ timeout: 10000 });

      // Track DB ID for safe cleanup if anything fails later
      const dbRow = await pool.query(
        `SELECT course_id, course_abbr FROM courses WHERE course_name = $1`,
        [courseName]
      );
      expect(dbRow.rowCount).toBe(1);
      expect(dbRow.rows[0].course_abbr).toMatch(/^SQE/);
      createdCourseIds.push(dbRow.rows[0].course_id);

      // Edit & Update
      await createdRow.getByRole("button", { name: "Edit" }).click();
      await page.getByPlaceholder("Name").fill(updatedName);
      await page.getByRole("button", { name: "Update" }).click();

      const updatedRow = page.locator("div.bg-gray-800", {
        hasText: updatedName,
      });
      await expect(updatedRow).toBeVisible({ timeout: 10000 });

      // Delete
      await updatedRow.getByRole("button", { name: "Delete" }).click();
      await expect(
        page.locator("div.bg-gray-800", { hasText: updatedName })
      ).toHaveCount(0, { timeout: 10000 });
    });

    test("TC-27 & TC-28: Admin Topic, Subtopic, Quiz question, and Answer CRUD", async ({
      page,
    }) => {
      // Seed an isolated temporary course so existing courses are untouched
      const tempCourseName = `SQE Sandbox Course ${runTag}`;
      const insCourse = await pool.query(
        `INSERT INTO courses (course_abbr, course_name, semester, description, primary_color, secondary_color)
         VALUES ($1, $2, 1, 'Isolated SQE test course', '#1e293b', '#0f172a')
         RETURNING course_id`,
        [`SQET${String(runTag).slice(-4)}`, tempCourseName]
      );
      const tempCourseId: number = insCourse.rows[0].course_id;
      createdCourseIds.push(tempCourseId);

      await loginViaUi(page, adminEmail, testPass);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20000 });

      // TC-27: Manage Topics & Subtopics
      const manageTopicsBtn = page.getByRole("button", {
        name: "Manage Topics",
      });
      await expect(manageTopicsBtn).toBeVisible({ timeout: 20000 });
      await manageTopicsBtn.click();
      await expect(page).toHaveURL(/\/admin\/topics$/, { timeout: 15000 });
      await expect(
        page.locator(`select option[value="${tempCourseId}"]`)
      ).toBeAttached({ timeout: 20000 });

      await page.locator("select").selectOption(String(tempCourseId));
      const topicName = `SQE Automated Testing ${runTag}`;
      await page.getByPlaceholder("New topic").fill(topicName);
      await page.getByRole("button", { name: "Add", exact: true }).click();

      const topicRow = page.locator("div", {
        has: page.locator("span", { hasText: topicName }),
      }).filter({ has: page.getByRole("button", { name: "Delete" }) }).last();
      await expect(topicRow).toBeVisible({ timeout: 10000 });

      // Select topic to add subtopic
      await topicRow.locator("span", { hasText: topicName }).click();
      const subName = "JUnit Basics";
      await page.getByPlaceholder("Name").fill(subName);
      await page.getByPlaceholder("Description").fill("Intro to unit tests");
      await page.getByPlaceholder("Code").fill("assertEquals(5, add(2,3));");
      await page.getByRole("button", { name: "Add Subtopic" }).click();

      const subRow = page.locator("div.bg-gray-800", { hasText: subName });
      await expect(subRow).toBeVisible({ timeout: 10000 });

      // TC-28: Manage Quizzes on the newly created Topic & Subtopic
      await page.goto("/admin/quizzes");
      await page.locator("select").nth(0).selectOption(String(tempCourseId));
      await expect(
        page.locator("select").nth(1).locator("option", { hasText: topicName })
      ).toBeAttached({ timeout: 10000 });
      await page.locator("select").nth(1).selectOption({ label: topicName });
      await expect(
        page.locator("select").nth(2).locator("option", { hasText: subName })
      ).toBeAttached({ timeout: 10000 });
      await page.locator("select").nth(2).selectOption({ label: subName });

      await page
        .getByPlaceholder("Question text")
        .fill("What does SELECT * FROM users return?");
      await page.getByRole("button", { name: "Save Question" }).click();

      // Wait until Add Answer becomes enabled (quiz loaded)
      const addAnswerBtn = page.getByRole("button", { name: "Add Answer" });
      await expect(addAnswerBtn).toBeEnabled({ timeout: 10000 });

      await page
        .getByPlaceholder("New answer option")
        .fill("All rows and columns");
      await page.locator('input[type="checkbox"]').check();
      await addAnswerBtn.click();

      await expect(page.getByText("All rows and columns ✔")).toBeVisible({
        timeout: 10000,
      });

      await page.getByPlaceholder("New answer option").fill("Only user IDs");
      await expect(page.locator('input[type="checkbox"]')).not.toBeChecked();
      await addAnswerBtn.click();

      const wrongAnswerRow = page.locator("div.bg-gray-900.flex", {
        hasText: "Only user IDs",
      });
      await expect(wrongAnswerRow).toBeVisible({ timeout: 10000 });
      await wrongAnswerRow.getByRole("button", { name: "Delete" }).click();
      await expect(
        page.locator("div.bg-gray-900.flex", { hasText: "Only user IDs" })
      ).toHaveCount(0, { timeout: 10000 });

      // Complete TC-27 cleanup via UI: delete subtopic and topic
      await page.goto("/admin/topics");
      await page.locator("select").selectOption(String(tempCourseId));
      const tRow = page
        .locator("div", { has: page.locator("span", { hasText: topicName }) })
        .filter({ has: page.getByRole("button", { name: "Delete" }) })
        .last();
      await tRow.locator("span", { hasText: topicName }).click();
      const sRow = page.locator("div.bg-gray-800", { hasText: subName });
      await expect(sRow).toBeVisible({ timeout: 10000 });
      await sRow.getByRole("button", { name: "Delete" }).click();
      await expect(
        page.locator("div.bg-gray-800", { hasText: subName })
      ).toHaveCount(0, { timeout: 10000 });

      await tRow.getByRole("button", { name: "Delete" }).click();
      await expect(
        page.locator("span", { hasText: topicName })
      ).toHaveCount(0, { timeout: 10000 });
    });

    test("TC-29: Admin Users CRUD and protection against editing/deleting an admin user", async ({
      page,
    }) => {
      await loginViaUi(page, adminEmail, testPass);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20000 });

      const manageUsersBtn = page.getByRole("button", {
        name: "Manage Users",
      });
      await expect(manageUsersBtn).toBeVisible({ timeout: 20000 });
      await manageUsersBtn.click();
      await expect(page).toHaveURL(/\/admin\/users$/, { timeout: 15000 });
      await expect(page.locator("tr", { hasText: adminEmail })).toBeVisible({
        timeout: 20000,
      });

      const tempUserName = `Temp QA Student ${runTag}`;
      const editedUserName = `Temp QA Student Edited ${runTag}`;
      const tempUserEmail = `temp.qa.${runTag}@gmail.com`;

      await page.getByPlaceholder("Name").fill(tempUserName);
      await page.getByPlaceholder("Email").fill(tempUserEmail);
      await page.locator("select").selectOption("student");
      await page.getByRole("button", { name: "Create" }).click();

      const userRow = page.locator("tr", { hasText: tempUserEmail });
      await expect(userRow).toBeVisible({ timeout: 10000 });

      // Edit student
      await userRow.getByRole("button", { name: "Edit" }).click();
      await page.getByPlaceholder("Name").fill(editedUserName);
      await page.getByRole("button", { name: "Update" }).click();
      await expect(page.locator("tr", { hasText: editedUserName })).toBeVisible(
        { timeout: 10000 }
      );

      // Attempt to delete admin user via UI -> client alert
      const adminRow = page.locator("tr", { hasText: adminEmail });
      await expect(adminRow).toBeVisible();
      let deleteAlert = "";
      page.once("dialog", async (dialog) => {
        deleteAlert = dialog.message();
        await dialog.accept();
      });
      await adminRow.getByRole("button", { name: "Delete" }).click();
      expect(deleteAlert).toBe("Cannot delete admin user");

      // Attempt to edit admin user via API -> 403 Cannot edit admin user
      const putAdminRes = await page.request.put(
        `/api/admin/users/${adminId}?user_id=${adminId}`,
        {
          data: {
            name: "Hacked Admin",
            email: adminEmail,
            role: "admin",
          },
        }
      );
      expect(putAdminRes.status()).toBe(403);
      expect(await putAdminRes.json()).toEqual({
        error: "Cannot edit admin user",
      });

      // Delete temporary student cleanly
      await page
        .locator("tr", { hasText: editedUserName })
        .getByRole("button", { name: "Delete" })
        .click();
      await expect(
        page.locator("tr", { hasText: tempUserEmail })
      ).toHaveCount(0, { timeout: 10000 });
    });
  }
);
