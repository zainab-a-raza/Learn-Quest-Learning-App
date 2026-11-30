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

    const sid = Number(subtopicId);
    const cid = Number(courseId);
    const aid = Number(selectedAnswerId);

    if (!userId || !sid || isNaN(sid) || !cid || isNaN(cid) || !aid || isNaN(aid)) {
      return NextResponse.json(
        { error: "Missing or invalid fields" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT *
      FROM submit_quiz_attempt($1::uuid, $2::int, $3::int, $4::int)
      `,
      [userId, sid, cid, aid]
    );

    return NextResponse.json({
      success: true,
      ...result.rows[0],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("QUIZ SUBMIT ERROR:", err);

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 }
    );
  }
}
