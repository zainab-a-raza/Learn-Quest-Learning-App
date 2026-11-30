import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get("user_id");

    const { name, email, role } = await req.json();

    if (!user_id) {
      return NextResponse.json(
        { error: "Missing user_id" },
        { status: 400 }
      );
    }

    await requireAdmin(user_id);

    const existing = await pool.query(
      `SELECT id, role FROM users WHERE id = $1`,
      [id]
    );

    if (existing.rowCount === 0) {
      return NextResponse.json(
        { error: "User does not exist" },
        { status: 404 }
      );
    }

    if (existing.rows[0].role === "admin") {
      return NextResponse.json(
        { error: "Cannot edit admin user" },
        { status: 403 }
      );
    }

    const result = await pool.query(
      `
      UPDATE users
      SET name = $1,
          email = $2,
          role = $3
      WHERE id = $4
      RETURNING *
      `,
      [name, email, role, id]
    );

    return NextResponse.json({
      success: true,
      user: result.rows[0],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("UPDATE USER ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get("user_id");

    if (!user_id) {
      return NextResponse.json(
        { error: "Missing user_id" },
        { status: 400 }
      );
    }

    await requireAdmin(user_id);

    const existing = await pool.query(
      `SELECT role FROM users WHERE id = $1`,
      [id]
    );

    if (existing.rowCount === 0) {
      return NextResponse.json(
        { error: "User does not exist" },
        { status: 404 }
      );
    }

    if (existing.rows[0].role === "admin") {
      return NextResponse.json(
        { error: "Cannot delete admin user" },
        { status: 403 }
      );
    }

    await pool.query(`DELETE FROM quiz_attempts WHERE user_id = $1`, [id]);
    await pool.query(`DELETE FROM user_progress WHERE user_id = $1`, [id]);
    await pool.query(`DELETE FROM leaderboard WHERE user_id = $1`, [id]);
    await pool.query(`DELETE FROM enrollments WHERE user_id = $1`, [id]);
    await pool.query(`DELETE FROM users WHERE id = $1`, [id]);

    return NextResponse.json({
      success: true,
      deletedId: id,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("DELETE USER ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  }
}
