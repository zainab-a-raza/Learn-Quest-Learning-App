import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const res = await pool.query("SELECT * FROM courses ORDER BY course_id ASC");
    return NextResponse.json(res.rows);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("❌ COURSES API ERROR:", err);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
