import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= GET ANSWERS =================
export async function GET(req: NextRequest) {
  try {
    const questionId =
      new URL(req.url).searchParams.get("questionId");

    if (!questionId) {
      return NextResponse.json(
        { error: "Missing questionId" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT
        answer_id,
        answer_text,
        is_correct
      FROM answers
      WHERE question_id = $1
      ORDER BY answer_id
      `,
      [questionId]
    );

    return NextResponse.json(result.rows);

  } catch (err: any) {
    console.error("GET ANSWERS ERROR:", err);

    return NextResponse.json(
      {
        error:
          err.message ||
          "Failed to load answers",
      },
      { status: 500 }
    );
  }
}

// ================= ADD ANSWER =================
export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get("x-user-id");

    if (!userId) {
      throw new Error("Missing user");
    }

    await requireAdmin(userId);

    const { questionId, text, correct } =
      await req.json();

    if (!questionId || !text) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    await pool.query(
      `
      INSERT INTO answers(
        question_id,
        answer_text,
        is_correct
      )
      VALUES ($1, $2, $3)
      `,
      [questionId, text, correct]
    );

    return NextResponse.json({
      success: true,
    });

  } catch (err: any) {
    console.error("ADD ANSWER ERROR:", err);

    return NextResponse.json(
      {
        error:
          err.message ||
          "Failed to add answer",
      },
      { status: 400 }
    );
  }
}