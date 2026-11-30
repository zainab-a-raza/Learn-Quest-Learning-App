import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

type QuizAnswer = {
  id: number;
  text: string;
  is_correct: boolean;
};

type QuizQuestion = {
  id: number;
  text: string;
  answers: QuizAnswer[];
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string; subtopicId: string }> }
) {
  try {
    const { courseId, subtopicId } = await params;

    const cid = Number(courseId);
    const sid = Number(subtopicId);

    if (!cid || isNaN(cid) || !sid || isNaN(sid)) {
      return NextResponse.json(
        { error: "Invalid params" },
        { status: 400 }
      );
    }

    const courseRes = await pool.query(
      `
      SELECT 
        course_id,
        course_name,
        course_abbr,
        description,
        image_url,
        primary_color,
        secondary_color
      FROM courses
      WHERE course_id = $1
      `,
      [cid]
    );

    const course = courseRes.rows[0];

    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    course.primary_color = course.primary_color || "#1e293b";
    course.secondary_color = course.secondary_color || "#0f172a";

    const subsRes = await pool.query(
      `
      SELECT s.id, s.subtopic_name
      FROM subtopics s
      JOIN topics t ON t.id = s.topic_id
      WHERE t.course_id = $1
      ORDER BY t.id ASC, s.id ASC
      `,
      [cid]
    );

    const subtopics = subsRes.rows || [];

    const rowsRes = await pool.query(
      `
      SELECT 
        s.id as subtopic_id,
        s.subtopic_name,
        s.description,
        s.code_example,
        q.question_id,
        q.question_text,
        a.answer_id,
        a.answer_text,
        a.is_correct
      FROM subtopics s
      JOIN topics t ON t.id = s.topic_id
      LEFT JOIN quizzes q ON s.id = q.subtopic_id
      LEFT JOIN answers a ON q.question_id = a.question_id
      WHERE s.id = $1 AND t.course_id = $2
      ORDER BY a.answer_id ASC
      `,
      [sid, cid]
    );

    const rows = rowsRes.rows;

    if (!rows.length) {
      return NextResponse.json(
        { error: "Subtopic not found" },
        { status: 404 }
      );
    }

    const map: Record<number, QuizQuestion> = {};

    for (const r of rows) {
      if (!r.question_id) continue;

      if (!map[r.question_id]) {
        map[r.question_id] = {
          id: r.question_id,
          text: r.question_text,
          answers: [],
        };
      }

      if (r.answer_id) {
        map[r.question_id].answers.push({
          id: r.answer_id,
          text: r.answer_text,
          is_correct: r.is_correct,
        });
      }
    }

    const quiz = Object.values(map)[0] || null;

    return NextResponse.json({
      course,
      subtopics,
      currentSubtopic: {
        subtopic_id: rows[0].subtopic_id,
        subtopic_name: rows[0].subtopic_name,
        description: rows[0].description,
        code_example: rows[0].code_example,
      },
      quiz,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("API ERROR:", err);

    return NextResponse.json(
      {
        error: "Server error",
        details: message,
      },
      { status: 500 }
    );
  }
}
