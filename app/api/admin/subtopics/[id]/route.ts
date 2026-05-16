import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    await requireAdmin(user_id);

    const { name, description, code } = await req.json();

    const result = await pool.query(
      `
      UPDATE subtopics
      SET subtopic_name = $1,
          description = $2,
          code_example = $3
      WHERE id = $4
      RETURNING *
      `,
      [name, description, code, id]
    );

    return NextResponse.json({
      success: true,
      subtopic: result.rows[0],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    await requireAdmin(user_id);

    await pool.query(
      `DELETE FROM subtopics WHERE id = $1`,
      [id]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}