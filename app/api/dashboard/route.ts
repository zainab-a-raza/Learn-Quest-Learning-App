import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const result = await pool.query(
      `
      SELECT 
        c.course_id,
        c.course_name,
        c.description,

        up.current_subtopic_id,

        -- total subtopics
        (
          SELECT COUNT(*)::int
          FROM subtopics s
          JOIN topics t ON t.id = s.topic_id
          WHERE t.course_id = c.course_id
        ) AS total_subtopics,

        -- completed subtopics (based on quiz attempts)
        (
          SELECT COUNT(DISTINCT qa.subtopic_id)::int
          FROM quiz_attempts qa
          WHERE qa.user_id = $1
            AND qa.subtopic_id IN (
              SELECT s.id
              FROM subtopics s
              JOIN topics t ON t.id = s.topic_id
              WHERE t.course_id = c.course_id
            )
        ) AS completed_subtopics,

        -- progress %
        CASE 
          WHEN (
            SELECT COUNT(*) 
            FROM subtopics s
            JOIN topics t ON t.id = s.topic_id
            WHERE t.course_id = c.course_id
          ) = 0 THEN 0

          ELSE ROUND(
            (
              SELECT COUNT(DISTINCT qa.subtopic_id)::float
              FROM quiz_attempts qa
              WHERE qa.user_id = $1
                AND qa.subtopic_id IN (
                  SELECT s.id
                  FROM subtopics s
                  JOIN topics t ON t.id = s.topic_id
                  WHERE t.course_id = c.course_id
                )
            )
            /
            (
              SELECT COUNT(*)::float
              FROM subtopics s
              JOIN topics t ON t.id = s.topic_id
              WHERE t.course_id = c.course_id
            )
            * 100
          )
        END AS progress_percent

      FROM enrollments e
      JOIN courses c ON c.course_id = e.course_id
      LEFT JOIN user_progress up 
        ON up.user_id = e.user_id AND up.course_id = c.course_id
      WHERE e.user_id = $1
      ORDER BY c.course_id;
      `,
      [userId]
    );

    return NextResponse.json(result.rows);
  } catch (err: any) {
    console.error("DASHBOARD ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}