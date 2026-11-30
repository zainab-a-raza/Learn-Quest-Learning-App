import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { userId, courseId } = await req.json();
    const cid = Number(courseId);

    if (!userId || !cid || isNaN(cid)) {
      return NextResponse.json(
        { error: "Missing or invalid userId or courseId" },
        { status: 400 }
      );
    }

    const courseCheck = await pool.query(
      `SELECT course_id FROM courses WHERE course_id = $1`,
      [cid]
    );

    if (courseCheck.rowCount === 0) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    const existing = await pool.query(
      `SELECT enrollment_id FROM enrollments WHERE user_id = $1 AND course_id = $2`,
      [userId, cid]
    );

    if (existing.rows.length > 0) {
      const progress = await pool.query(
        `SELECT current_subtopic_id FROM user_progress WHERE user_id = $1 AND course_id = $2`,
        [userId, cid]
      );
      let subtopicId = progress.rows[0]?.current_subtopic_id ?? null;

      if (!subtopicId) {
        subtopicId = await getFirstSubtopic(cid);
        if (subtopicId) {
          await pool.query(
            `
            INSERT INTO user_progress (user_id, course_id, current_subtopic_id)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, course_id)
            DO UPDATE SET current_subtopic_id = $3
            `,
            [userId, cid, subtopicId]
          );
        }
      }

      return NextResponse.json(
        { alreadyEnrolled: true, subtopicId },
        { status: 200 }
      );
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      await client.query(
        `INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)`,
        [userId, cid]
      );

      const firstSub = await client.query(
        `
        SELECT s.id
        FROM subtopics s
        JOIN topics t ON s.topic_id = t.id
        WHERE t.course_id = $1
        ORDER BY t.id, s.id
        LIMIT 1
        `,
        [cid]
      );

      const firstSubtopicId = firstSub.rows[0]?.id ?? null;

      await client.query(
        `
        INSERT INTO user_progress (user_id, course_id, current_subtopic_id)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, course_id) DO NOTHING
        `,
        [userId, cid, firstSubtopicId]
      );

      await client.query("COMMIT");

      return NextResponse.json({ success: true, subtopicId: firstSubtopicId });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function getFirstSubtopic(courseId: number): Promise<number | null> {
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
