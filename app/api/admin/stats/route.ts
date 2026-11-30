import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const [users, courses, topics, subtopics, quizzes, attempts] =
      await Promise.all([
        pool.query(`SELECT COUNT(*) FROM users`),
        pool.query(`SELECT COUNT(*) FROM courses`),
        pool.query(`SELECT COUNT(*) FROM topics`),
        pool.query(`SELECT COUNT(*) FROM subtopics`),
        pool.query(`SELECT COUNT(*) FROM quizzes`),
        pool.query(`SELECT COUNT(*) FROM quiz_attempts`),
      ]);

    return NextResponse.json({
      total_users: Number(users.rows[0]?.count || 0),
      total_courses: Number(courses.rows[0]?.count || 0),
      total_topics: Number(topics.rows[0]?.count || 0),
      total_subtopics: Number(subtopics.rows[0]?.count || 0),
      total_quizzes: Number(quizzes.rows[0]?.count || 0),
      total_attempts: Number(attempts.rows[0]?.count || 0),
    });
  } catch (err: unknown) {
    console.error("Stats API error:", err);

    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }
}
