import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { userId, courseId } = await req.json();

    if (!userId || !courseId) {
      return NextResponse.json(
        { error: "Missing userId or courseId" },
        { status: 400 }
      );
    }

    // ── Check already enrolled ──────────────────────────────────────
    const existing = await pool.query(
      `SELECT enrollment_id FROM enrollments WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId]
    );

    if (existing.rows.length > 0) {
      // Already enrolled — return their current progress subtopic
      const progress = await pool.query(
        `SELECT current_subtopic_id FROM user_progress WHERE user_id = $1 AND course_id = $2`,
        [userId, courseId]
      );

      const subtopicId =
        progress.rows[0]?.current_subtopic_id ??
        (await getFirstSubtopic(courseId));

      return NextResponse.json(
        { alreadyEnrolled: true, subtopicId },
        { status: 200 }
      );
    }

    // ── Transaction: enroll + create progress record ────────────────
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      await client.query(
        `INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)`,
        [userId, courseId]
      );

      // Get first subtopic of course
      const firstSub = await client.query(
        `
        SELECT s.id
        FROM subtopics s
        JOIN topics t ON s.topic_id = t.id
        WHERE t.course_id = $1
        ORDER BY t.id, s.id
        LIMIT 1
        `,
        [courseId]
      );

      const firstSubtopicId = firstSub.rows[0]?.id ?? null;

      await client.query(
        `
        INSERT INTO user_progress (user_id, course_id, current_subtopic_id)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, course_id) DO NOTHING
        `,
        [userId, courseId, firstSubtopicId]
      );

      await client.query("COMMIT");

      return NextResponse.json({ success: true, subtopicId: firstSubtopicId });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

async function getFirstSubtopic(courseId: number) {
  const res = await pool.query(
    `
    SELECT s.id
    FROM subtopics s
    JOIN topics t ON s.topic_id = t.id
    WHERE t.course_id = $1
    ORDER BY t.id, s.id
    LIMIT 1
    `,
    [courseId]
  );
  return res.rows[0]?.id ?? null;
}