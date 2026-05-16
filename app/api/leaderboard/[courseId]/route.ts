import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    // ✅ FIX: unwrap params
    const { courseId: raw } = await params;

    const courseId = Number(raw);

    // validation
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
  } catch (err: any) {
    console.error("Leaderboard error:", err);

    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}