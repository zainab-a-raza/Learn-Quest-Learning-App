import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET
export async function GET(req: NextRequest) {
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
}

// POST
export async function POST(req: NextRequest) {
  try {
    const user_id = req.headers.get("x-user-id");
    if (!user_id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await requireAdmin(user_id);

    const { name, description, primary, secondary } = await req.json();

    const abbr = name
      .split(" ")
      .map((w: string) => w[0])
      .join("")
      .toUpperCase();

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
      [abbr, name, 1, description, primary, secondary]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}