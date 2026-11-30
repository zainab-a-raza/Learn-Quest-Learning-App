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
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();
  let inTx = false;
  try {
    const { id } = await context.params;
    const user_id = req.headers.get("x-user-id");

    if (!user_id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await requireAdmin(user_id);

    await client.query("BEGIN");
    inTx = true;

    await client.query(
      `DELETE FROM quiz_attempts WHERE subtopic_id IN (SELECT id FROM subtopics WHERE topic_id = $1)`,
      [id]
    );
    await client.query(
      `UPDATE user_progress SET current_subtopic_id = NULL WHERE current_subtopic_id IN (SELECT id FROM subtopics WHERE topic_id = $1)`,
      [id]
    );
    await client.query(`DELETE FROM topics WHERE id = $1`, [id]);

    await client.query("COMMIT");
    inTx = false;

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    if (inTx) await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 403 });
  } finally {
    client.release();
  }
}
