import { test, expect } from "@playwright/test";
import {
  stubCoursesCatalog,
  stubLessonAndQuiz,
  stubSupabaseAuth,
  TEST_STUDENT,
} from "./helpers/stubs";

async function loginAsStubbedStudent(page: import("@playwright/test").Page) {
  await stubSupabaseAuth(page, TEST_STUDENT);
  await page.route("**/api/dashboard**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  await page.goto("/login");
  await page.getByPlaceholder("you@example.com").fill(TEST_STUDENT.email);
  await page.getByPlaceholder("Enter your password").fill("Student@123");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.describe("TS-03: Student End-to-End Learning Flow Suite", () => {
  test("TC-17, TC-18, TC-19, TC-20, TC-21: Enroll, resume, study lessons, and submit correct/wrong quizzes", async ({
    page,
  }) => {
    await loginAsStubbedStudent(page);
    await stubCoursesCatalog(page);
    await stubLessonAndQuiz(page);

    let enrollCalls = 0;
    await page.route("**/api/enroll", async (route) => {
      enrollCalls += 1;
      if (enrollCalls === 1) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, subtopicId: 101 }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ alreadyEnrolled: true, subtopicId: 102 }),
        });
      }
    });

    // TC-17: First-time enrollment -> Lesson 101
    await page.goto("/courses");
    await page.getByRole("button", { name: "Start Learning" }).click();
    await expect(page).toHaveURL(/\/courses\/1\/learn\/101$/, {
      timeout: 15000,
    });

    // TC-19: Lesson 1 displays code example and hides Previous button
    await expect(page.getByText("Lesson 1 of 2")).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText("SELECT id, name FROM users;")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "← Previous Lesson" })
    ).toHaveCount(0);

    // TC-20: Correct quiz answer shows Correct 🎉 and auto-advances to 102
    const submitBtn = page.getByRole("button", { name: "Submit" });
    await expect(submitBtn).toBeDisabled();
    await page.getByText("SELECT", { exact: true }).click();
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    await expect(page.getByText("Correct 🎉")).toBeVisible();
    await expect(page).toHaveURL(/\/courses\/1\/learn\/102$/, {
      timeout: 10000,
    });

    // TC-19: Lesson 2 hides code_example when "N/A" and shows Previous button
    await expect(page.getByText("Lesson 2 of 2")).toBeVisible({
      timeout: 15000,
    });
    await expect(page.locator("pre code")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "← Previous Lesson" })
    ).toBeVisible();

    // TC-21: Wrong quiz answer shows Wrong ❌ and does not auto-advance
    await page.getByText("ORDER BY", { exact: true }).click();
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByText("Wrong ❌")).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(/\/courses\/1\/learn\/102$/);

    // TC-18: Re-enrolling resumes at saved subtopic 102
    await page.goto("/courses");
    let resumeAlert = "";
    page.once("dialog", async (dialog) => {
      resumeAlert = dialog.message();
      await dialog.accept();
    });
    await page.getByRole("button", { name: "Start Learning" }).click();
    await expect(page).toHaveURL(/\/courses\/1\/learn\/102$/, {
      timeout: 15000,
    });
    expect(resumeAlert).toContain("already enrolled");
  });

  test("TC-23 & TC-24: Verify Student Dashboard empty state and progress color bar", async ({
    page,
  }) => {
    await stubSupabaseAuth(page, TEST_STUDENT);

    // Empty state first
    await page.route("**/api/dashboard**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    });

    await page.goto("/login");
    await page.getByPlaceholder("you@example.com").fill(TEST_STUDENT.email);
    await page.getByPlaceholder("Enter your password").fill("Student@123");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await expect(
      page.getByText("You haven't enrolled in any courses yet.")
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Browse Courses" })
    ).toBeVisible();

    // Enrolled state with 50% progress (yellow bar)
    await page.unroute("**/api/dashboard**");
    await page.route("**/api/dashboard**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            course_id: 1,
            course_name: "Structured Query Language",
            description: "Learn SQL",
            current_subtopic_id: 102,
            current_subtopic_name: "WHERE Filtering",
            total_subtopics: 4,
            completed_subtopics: 2,
            progress_percent: 50,
          },
        ]),
      });
    });

    await page.reload();
    await expect(page.getByText("Structured Query Language")).toBeVisible();
    await expect(page.getByText("Current: WHERE Filtering")).toBeVisible();
    await expect(page.getByText("50%")).toBeVisible();
    await expect(page.locator("div.bg-yellow-500")).toBeVisible();
  });

  test("TC-25: Verify Course Leaderboard renders ranked scores and rejects invalid ID", async ({
    page,
  }) => {
    await page.route("**/api/leaderboard/1", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          { user_id: "u1", name: "Alice", total_score: 40, rank: 1 },
          { user_id: "u2", name: "Bob", total_score: 20, rank: 2 },
        ]),
      });
    });

    await page.goto("/courses/1/leaderboard");
    await expect(
      page.getByRole("heading", { name: "Leaderboard" })
    ).toBeVisible();
    await expect(page.getByText("#1")).toBeVisible();
    await expect(page.getByText("Alice")).toBeVisible();
    await expect(page.getByText("40")).toBeVisible();

    await page.goto("/courses/0/leaderboard");
    await expect(page.getByText("Invalid course ID")).toBeVisible();
  });
});
