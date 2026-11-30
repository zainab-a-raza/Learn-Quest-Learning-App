import { Page } from "@playwright/test";

export const TEST_STUDENT = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "SQE Student",
  email: "student@learnquest.test",
  role: "student",
};

function makeFakeJwt(user: { id: string; email: string }): string {
  const encode = (obj: object) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    sub: user.id,
    email: user.email,
    role: "authenticated",
    aud: "authenticated",
    exp: Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
  });
  return `${header}.${payload}.stub-signature`;
}

/**
 * Stubs Supabase Auth and PostgREST `users` endpoints in the browser context
 * (Test Stub pattern per SE-3002 Slides 6-7) so UI auth flows run deterministically
 * without network calls to external Supabase servers.
 */
export async function stubSupabaseAuth(
  page: Page,
  user = TEST_STUDENT,
  options?: { failPasswordLogin?: boolean }
) {
  let signedIn = false;
  const fakeUser = {
    id: user.id,
    aud: "authenticated",
    role: "authenticated",
    email: user.email,
    user_metadata: { name: user.name },
    app_metadata: { provider: "email" },
    created_at: "2026-01-01T00:00:00.000Z",
  };

  await page.route("**/auth/v1/signup**", async (route) => {
    const body = route.request().postDataJSON() as { email?: string } | null;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { ...fakeUser, email: body?.email || user.email },
        session: null,
      }),
    });
  });

  await page.route("**/auth/v1/token**", async (route) => {
    if (options?.failPasswordLogin) {
      await route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({
          error: "invalid_grant",
          error_description: "Invalid login credentials",
          msg: "Invalid login credentials",
        }),
      });
      return;
    }

    signedIn = true;
    const accessToken = makeFakeJwt(user);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: accessToken,
        token_type: "bearer",
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: "stub-refresh-token",
        user: fakeUser,
      }),
    });
  });

  await page.route("**/auth/v1/user**", async (route) => {
    if (!signedIn) {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ message: "Auth session missing!" }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(fakeUser),
    });
  });

  await page.route("**/auth/v1/logout**", async (route) => {
    signedIn = false;
    await route.fulfill({ status: 204, body: "" });
  });

  await page.route("**/rest/v1/users**", async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify([user]),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }),
    });
  });

  return {
    markSignedIn: () => {
      signedIn = true;
    },
  };
}

export const STUB_COURSES = [
  {
    course_id: 1,
    course_name: "Structured Query Language",
    course_abbr: "SQL",
    description: "Learn relational queries and joins step by step.",
    primary_color: "#1e293b",
    secondary_color: "#0f172a",
    image_url: null,
  },
  {
    course_id: 2,
    course_name: "Programming Fundamentals",
    course_abbr: "PF",
    description: "Build core problem-solving and control flow skills.",
    primary_color: "#312e81",
    secondary_color: "#1e1b4b",
    image_url: null,
  },
];

export async function stubCoursesCatalog(page: Page) {
  await page.route("**/api/courses", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(STUB_COURSES),
    });
  });

  await page.route("**/api/courses/1", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        course: STUB_COURSES[0],
        topics: [
          {
            id: 10,
            topic_name: "Basic Queries",
            subtopics: [
              { id: 101, subtopic_name: "SELECT Statement" },
              { id: 102, subtopic_name: "WHERE Filtering" },
            ],
          },
        ],
      }),
    });
  });

  await page.route("**/api/courses/999999", async (route) => {
    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ error: "Course not found" }),
    });
  });
}

export async function stubLessonAndQuiz(page: Page) {
  const subtopics = [
    { id: 101, subtopic_name: "SELECT Statement" },
    { id: 102, subtopic_name: "WHERE Filtering" },
  ];

  await page.route("**/api/courses/1/learn/101", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        course: STUB_COURSES[0],
        subtopics,
        currentSubtopic: {
          subtopic_id: 101,
          subtopic_name: "SELECT Statement",
          description: "Use SELECT to retrieve columns from a table.",
          code_example: "SELECT id, name FROM users;",
        },
        quiz: {
          id: 501,
          text: "Which SQL keyword retrieves data from a table?",
          answers: [
            { id: 1001, text: "SELECT", is_correct: true },
            { id: 1002, text: "DROP", is_correct: false },
          ],
        },
      }),
    });
  });

  await page.route("**/api/courses/1/learn/102", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        course: STUB_COURSES[0],
        subtopics,
        currentSubtopic: {
          subtopic_id: 102,
          subtopic_name: "WHERE Filtering",
          description: "Filter returned rows with conditional predicates.",
          code_example: "N/A",
        },
        quiz: {
          id: 502,
          text: "Which clause filters rows in SQL?",
          answers: [
            { id: 1003, text: "WHERE", is_correct: true },
            { id: 1004, text: "ORDER BY", is_correct: false },
          ],
        },
      }),
    });
  });

  await page.route("**/api/quiz/submit", async (route) => {
    const body = route.request().postDataJSON() as {
      selectedAnswerId?: number;
      subtopicId?: number;
    };
    const isCorrect =
      body.selectedAnswerId === 1001 || body.selectedAnswerId === 1003;

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        is_correct: isCorrect,
        score: isCorrect ? 10 : 0,
        next_subtopic_id: body.subtopicId === 101 ? 102 : null,
      }),
    });
  });
}
