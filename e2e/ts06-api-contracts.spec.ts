import { test, expect } from "@playwright/test";

test.describe("TS-06: API & Integration Contract Suite (Live Server)", () => {
  test("TC-12: Unauthenticated /api/admin/courses requests return 401 Unauthorized", async ({
    request,
  }) => {
    const getRes = await request.get("/api/admin/courses");
    expect(getRes.status()).toBe(401);
    expect(await getRes.json()).toEqual({ error: "Unauthorized" });

    const postRes = await request.post("/api/admin/courses", {
      data: { name: "Unauthorized Course" },
    });
    expect(postRes.status()).toBe(401);
    expect(await postRes.json()).toEqual({ error: "Unauthorized" });
  });

  test("TC-22: POST /api/quiz/submit rejects missing or non-numeric fields with 400", async ({
    request,
  }) => {
    const missingRes = await request.post("/api/quiz/submit", {
      data: {
        userId: "",
        subtopicId: 1,
        courseId: 1,
        selectedAnswerId: 1,
      },
    });
    expect(missingRes.status()).toBe(400);
    expect(await missingRes.json()).toEqual({
      error: "Missing or invalid fields",
    });

    const invalidTypeRes = await request.post("/api/quiz/submit", {
      data: {
        userId: "00000000-0000-0000-0000-000000000001",
        subtopicId: "abc",
        courseId: 1,
        selectedAnswerId: 1,
      },
    });
    expect(invalidTypeRes.status()).toBe(400);
    expect(await invalidTypeRes.json()).toEqual({
      error: "Missing or invalid fields",
    });
  });

  test("TC-25 (API): GET /api/leaderboard rejects non-positive or non-numeric courseId with 400", async ({
    request,
  }) => {
    const zeroRes = await request.get("/api/leaderboard/0");
    expect(zeroRes.status()).toBe(400);
    expect(await zeroRes.json()).toEqual({
      error: "Invalid courseId",
      received: "0",
    });

    const alphaRes = await request.get("/api/leaderboard/abc");
    expect(alphaRes.status()).toBe(400);
    expect(await alphaRes.json()).toEqual({
      error: "Invalid courseId",
      received: "abc",
    });
  });

  test("Boundary API contracts: /api/courses/abc, /api/enroll, and /api/dashboard validation return 400", async ({
    request,
  }) => {
    const courseRes = await request.get("/api/courses/abc");
    expect(courseRes.status()).toBe(400);
    expect(await courseRes.json()).toEqual({ error: "Invalid course id" });

    const learnRes = await request.get("/api/courses/abc/learn/1");
    expect(learnRes.status()).toBe(400);
    expect(await learnRes.json()).toEqual({ error: "Invalid params" });

    const enrollRes = await request.post("/api/enroll", {
      data: { userId: "", courseId: "bad" },
    });
    expect(enrollRes.status()).toBe(400);
    expect(await enrollRes.json()).toEqual({
      error: "Missing or invalid userId or courseId",
    });

    const dashRes = await request.get("/api/dashboard");
    expect(dashRes.status()).toBe(400);
    expect(await dashRes.json()).toEqual({ error: "Missing userId" });
  });
});
