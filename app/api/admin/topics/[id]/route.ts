import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= UPDATE TOPIC =================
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

    const { name } = await req.json();

    const result = await pool.query(
      `
      UPDATE topics
      SET topic_name = $1
      WHERE id = $2
      RETURNING *
      `,
      [name, id]
    );

    return NextResponse.json({
      success: true,
      topic: result.rows[0],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 403 }
    );
  }
}

// ================= DELETE TOPIC =================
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
      `DELETE FROM topics WHERE id = $1`,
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