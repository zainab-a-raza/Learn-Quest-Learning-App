import { test, expect } from "@playwright/test";
import {
  stubCoursesCatalog,
  stubSupabaseAuth,
  TEST_STUDENT,
} from "./helpers/stubs";

test.describe("TS-02: Authentication & RBAC Security Suite", () => {
  test("TC-03 & TC-04: Verify signup client-side validation rules", async ({
    page,
  }) => {
    await page.goto("/signup");

    // Empty fields
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(page.getByText("Please fill in all fields")).toBeVisible();

    // Password mismatch
    await page.getByPlaceholder("Full Name").fill("Ali Raza");
    await page.getByPlaceholder("Email").fill("ali.test@example.com");
    await page.getByPlaceholder("Password", { exact: true }).fill("Secret123");
    await page.getByPlaceholder("Confirm Password").fill("Secret456");
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(page.getByText("Passwords do not match")).toBeVisible();

    // Short password (< 6 chars)
    await page.getByPlaceholder("Password", { exact: true }).fill("12345");
    await page.getByPlaceholder("Confirm Password").fill("12345");
    await page.getByRole("button", { name: "Sign Up" }).click();
    await expect(
      page.getByText("Password must be at least 6 characters")
    ).toBeVisible();
  });

  test("TC-05: Verify successful student signup (stubbed) alerts and redirects to /login", async ({
    page,
  }) => {
    await stubSupabaseAuth(page);
    await page.goto("/signup");

    let alertMessage = "";
    page.once("dialog", async (dialog) => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    await page.getByPlaceholder("Full Name").fill("SQE Student One");
    await page.getByPlaceholder("Email").fill("sqe.student01@example.com");
    await page.getByPlaceholder("Password", { exact: true }).fill("Pass@1234");
    await page.getByPlaceholder("Confirm Password").fill("Pass@1234");
    await page.getByRole("button", { name: "Sign Up" }).click();

    await expect(page).toHaveURL(/\/login$/);
    expect(alertMessage).toBe("Account created successfully!");
  });

  test("TC-06: Verify login empty field and invalid credential handling", async ({
    page,
  }) => {
    await stubSupabaseAuth(page, TEST_STUDENT, { failPasswordLogin: true });
    await page.goto("/login");

    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(
      page.getByText("Please enter both email and password")
    ).toBeVisible();

    await page.getByPlaceholder("you@example.com").fill(TEST_STUDENT.email);
    await page.getByPlaceholder("Enter your password").fill("WrongPass99");
    await page.getByRole("button", { name: "Sign In" }).click();

    await expect(page.getByText("Invalid login credentials")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("TC-07 & TC-09: Verify student login redirects to /dashboard and logout returns to /", async ({
    page,
  }) => {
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
    await expect(
      page.getByText(`Welcome back, ${TEST_STUDENT.name}`)
    ).toBeVisible();

    const nav = page.locator("nav");
    await expect(nav.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Logout" })).toBeVisible();

    await nav.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(nav.getByRole("button", { name: "Log in" })).toBeVisible();
  });

  test("TC-10: Verify unauthenticated user accessing /admin is redirected to /login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/admin/courses");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("TC-16: Verify unauthenticated Start Learning click prompts login and redirects", async ({
    page,
  }) => {
    await stubCoursesCatalog(page);
    await page.goto("/courses");

    let alertMessage = "";
    page.once("dialog", async (dialog) => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    await page.getByRole("button", { name: "Start Learning" }).click();
    await expect(page).toHaveURL(/\/login$/);
    expect(alertMessage).toBe("Please login first");
  });
});
