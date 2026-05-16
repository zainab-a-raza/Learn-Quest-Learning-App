import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= GET QUIZ =================
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) throw new Error("Missing user");

    await requireAdmin(userId);

    const subtopicId = new URL(req.url).searchParams.get("subtopicId");

    if (!subtopicId) {
      return NextResponse.json(
        { error: "Missing subtopicId" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT question_id, question_text,
        (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.question_id) AS answer_count
      FROM quizzes q
      WHERE subtopic_id = $1
      ORDER BY question_id DESC
      `,
      [subtopicId]
    );

    return NextResponse.json(result.rows);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}

// ================= CREATE / UPDATE QUIZ =================
export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) throw new Error("Missing user");

    await requireAdmin(userId);

    const { subtopicId, text } = await req.json();

    if (!subtopicId || !text) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    const existing = await pool.query(
      `SELECT question_id FROM quizzes WHERE subtopic_id = $1`,
      [subtopicId]
    );

    // ✅ FIX: normalize rowCount safely
    const count = existing.rowCount ?? 0;

    if (count > 0) {
      const updated = await pool.query(
        `
        UPDATE quizzes
        SET question_text = $1
        WHERE subtopic_id = $2
        RETURNING question_id
        `,
        [text, subtopicId]
      );

      return NextResponse.json({
        questionId: updated.rows[0].question_id,
      });
    }

    const inserted = await pool.query(
      `
      INSERT INTO quizzes(subtopic_id, question_text)
      VALUES ($1, $2)
      RETURNING question_id
      `,
      [subtopicId, text]
    );

    return NextResponse.json({
      questionId: inserted.rows[0].question_id,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}