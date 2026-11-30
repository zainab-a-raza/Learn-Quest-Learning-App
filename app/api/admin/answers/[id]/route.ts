import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();
  let inTx = false;
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) throw new Error("Missing user");

    await requireAdmin(userId);

    const { id } = await context.params;

    await client.query("BEGIN");
    inTx = true;
    await client.query(
      `UPDATE quiz_attempts SET selected_answer_id = NULL WHERE selected_answer_id = $1`,
      [id]
    );
    await client.query(`DELETE FROM answers WHERE answer_id = $1`, [id]);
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
