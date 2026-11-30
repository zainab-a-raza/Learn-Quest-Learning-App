import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId: raw } = await params;

    const courseId = Number(raw);

    if (!raw || isNaN(courseId) || courseId <= 0) {
      return NextResponse.json(
        { error: "Invalid courseId", received: raw },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT
        u.id AS user_id,
        u.name,
        COALESCE(SUM(qa.score), 0) AS total_score,
        RANK() OVER (
          ORDER BY COALESCE(SUM(qa.score), 0) DESC
        ) AS rank
      FROM users u
      LEFT JOIN quiz_attempts qa
        ON qa.user_id = u.id
        AND qa.subtopic_id IN (
          SELECT s.id
          FROM subtopics s
          JOIN topics t ON s.topic_id = t.id
          WHERE t.course_id = $1
        )
      GROUP BY u.id, u.name
      ORDER BY total_score DESC
      LIMIT 50
      `,
      [courseId]
    );

    return NextResponse.json(result.rows);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("Leaderboard error:", err);

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
