import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= GET TOPICS =================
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
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(
        { error: "Missing courseId" },
        { status: 400 }
      );
    }

    const res = await pool.query(
      `
      SELECT id, topic_name
      FROM topics
      WHERE course_id = $1
      ORDER BY id
      `,
      [courseId]
    );

    return NextResponse.json(res.rows);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}

// ================= CREATE TOPIC =================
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

    const { courseId, name } = await req.json();

    await pool.query(
      `
      INSERT INTO topics (course_id, topic_name)
      VALUES ($1, $2)
      `,
      [courseId, name]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}