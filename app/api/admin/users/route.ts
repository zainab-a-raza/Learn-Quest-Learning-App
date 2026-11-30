import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get("user_id");

    if (!user_id) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
    }

    await requireAdmin(user_id);

    const result = await pool.query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        (
          SELECT COUNT(*) 
          FROM quiz_attempts qa 
          WHERE qa.user_id = u.id
        ) AS attempts
      FROM users u
      ORDER BY u.name
    `);

    return NextResponse.json(result.rows);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("GET USERS ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user_id, name, email, role } = await req.json();

    if (!user_id) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
    }

    await requireAdmin(user_id);

    const result = await pool.query(
      `
      INSERT INTO users (id, name, email, role)
      VALUES (gen_random_uuid(), $1, $2, $3)
      RETURNING *
      `,
      [name, email, role]
    );

    return NextResponse.json(result.rows[0]);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("CREATE USER ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  }
}
