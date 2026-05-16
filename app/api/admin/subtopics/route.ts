import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= GET SUBTOPICS =================
export async function GET(req: NextRequest) {
  try {
    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    await requireAdmin(user_id);

    const { searchParams } = new URL(req.url);
    const topicId = searchParams.get("topicId");

    if (!topicId) {
      return NextResponse.json(
        { error: "Missing topicId" },
        { status: 400 }
      );
    }

    const res = await pool.query(
      `
      SELECT id, subtopic_name, description, code_example
      FROM subtopics
      WHERE topic_id = $1
      ORDER BY id
      `,
      [topicId]
    );

    return NextResponse.json(res.rows);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}

// ================= CREATE SUBTOPIC =================
export async function POST(req: NextRequest) {
  try {
    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    await requireAdmin(user_id);

    const { topicId, name, description, code } =
      await req.json();

    const result = await pool.query(
      `
      INSERT INTO subtopics (topic_id, subtopic_name, description, code_example)
      VALUES ($1, $2, $3, $4)
      RETURNING id
      `,
      [topicId, name, description, code]
    );

    return NextResponse.json({
      success: true,
      id: result.rows[0].id,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}