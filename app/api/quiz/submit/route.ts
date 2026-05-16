import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      userId,
      subtopicId,
      courseId,
      selectedAnswerId,
    } = body;

    if (
      !userId ||
      !subtopicId ||
      !courseId ||
      !selectedAnswerId
    ) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT *
      FROM submit_quiz_attempt($1, $2, $3, $4)
      `,
      [
        userId,
        subtopicId,
        courseId,
        selectedAnswerId,
      ]
    );

    return NextResponse.json({
      success: true,
      ...result.rows[0],
    });

  } catch (err: any) {
    console.error("QUIZ SUBMIT ERROR:", err);

    return NextResponse.json(
      {
        error: err.message,
      },
      { status: 500 }
    );
  }
}