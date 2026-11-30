import { test, expect } from "@playwright/test";
import { stubCoursesCatalog } from "./helpers/stubs";

test.describe("TS-01: Public Smoke & Navigation Suite", () => {
  test("TC-01: Verify Home page hero, preview cards, and navigation to /courses", async ({
    page,
  }) => {
    await stubCoursesCatalog(page);
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /Level up your/i })
    ).toBeVisible();
    await expect(page.getByText("12+")).toBeVisible();
    await expect(page.getByText("200+")).toBeVisible();
    await expect(page.getByText("500+")).toBeVisible();

    await expect(page.getByText("Structured Query Language")).toBeVisible();
    await expect(page.getByText("Programming Fundamentals")).toBeVisible();
    await expect(page.getByText("Object oriented")).toBeVisible();

    await page.getByRole("button", { name: "Browse Courses" }).click();
    await expect(page).toHaveURL(/\/courses$/);
  });

  test("TC-02: Verify About page content and unauthenticated Navbar links", async ({
    page,
  }) => {
    await page.goto("/");

    const nav = page.locator("nav");
    await expect(nav.getByText(/LearningQuest/i)).toBeVisible();
    await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "About" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Courses" })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Log in" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
    await expect(nav.getByRole("link", { name: "Admin" })).toHaveCount(0);

    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(
      page.getByRole("heading", { name: "About This Platform" })
    ).toBeVisible();
    await expect(page.getByText("🎯 Our Goal")).toBeVisible();
    await expect(page.getByText("📚 How It Works")).toBeVisible();
    await expect(page.getByText("⚡ Features")).toBeVisible();
  });

  test("TC-14: Verify course carousel navigation (‹ / › and dots) on /courses", async ({
    page,
  }) => {
    await stubCoursesCatalog(page);
    await page.goto("/courses");

    await expect(page.getByRole("heading", { name: "SQL" })).toBeVisible();

    await page.getByRole("button", { name: "›" }).click();
    await expect(page.getByRole("heading", { name: "PF" })).toBeVisible();

    await page.getByRole("button", { name: "‹" }).click();
    await expect(page.getByRole("heading", { name: "SQL" })).toBeVisible();
  });

  test("TC-15: Verify course overview displays topics/subtopics and handles invalid/missing ID", async ({
    page,
  }) => {
    await stubCoursesCatalog(page);

    await page.goto("/courses/1");
    await expect(
      page.getByRole("heading", { name: "Structured Query Language" })
    ).toBeVisible();
    await expect(page.getByText("Basic Queries")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "SELECT Statement" })
    ).toBeVisible();

    await page.goto("/courses/abc");
    await expect(page.getByText("Invalid course ID.")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Back to Courses" })
    ).toBeVisible();

    await page.goto("/courses/999999");
    await expect(page.getByText("Course not found")).toBeVisible();
  });
});
