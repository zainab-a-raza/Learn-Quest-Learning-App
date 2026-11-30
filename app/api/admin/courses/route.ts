import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await requireAdmin(user_id);

    const res = await pool.query(`
      SELECT 
        course_id,
        course_name,
        description,
        primary_color,
        secondary_color,
        (SELECT COUNT(*) FROM topics t WHERE t.course_id = c.course_id) AS topic_count
      FROM courses c
      ORDER BY course_id DESC
    `);

    return NextResponse.json(res.rows);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    const status = message === "Unauthorized" || message === "User not found" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user_id = req.headers.get("x-user-id");
    if (!user_id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await requireAdmin(user_id);

    const { name, description, primary, secondary } = await req.json();
    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (!trimmedName) {
      return NextResponse.json({ error: "Course name is required" }, { status: 400 });
    }

    const baseAbbr =
      trimmedName
        .split(/\s+/)
        .filter(Boolean)
        .map((w: string) => w[0])
        .join("")
        .toUpperCase() || "CRS";

    let abbr = baseAbbr;
    const existingAbbr = await pool.query(
      `SELECT 1 FROM courses WHERE course_abbr = $1`,
      [abbr]
    );
    if ((existingAbbr.rowCount ?? 0) > 0) {
      abbr = `${baseAbbr}${Date.now().toString().slice(-3)}`;
    }

    await pool.query(
      `
      INSERT INTO courses (
        course_abbr,
        course_name,
        semester,
        description,
        primary_color,
        secondary_color
      )
      VALUES ($1,$2,$3,$4,$5,$6)
      `,
      [
        abbr,
        trimmedName,
        1,
        description || "",
        primary || "#1e293b",
        secondary || "#0f172a",
      ]
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    const status = message === "Unauthorized" || message === "User not found" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
