import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PUT(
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

    const { name, description, primary, secondary } = await req.json();

    await client.query("BEGIN");
    inTx = true;

    const result = await client.query(
      `
      SELECT * FROM update_course(
        $1,
        $2,
        $3,
        $4,
        $5
      )
      `,
      [id, name, description, primary, secondary]
    );

    await client.query("COMMIT");
    inTx = false;

    return NextResponse.json({
      success: true,
      course: result.rows[0],
    });
  } catch (err: unknown) {
    if (inTx) await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : "Server error";
    console.error("UPDATE COURSE ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  } finally {
    client.release();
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
      `
      DELETE FROM quiz_attempts
      WHERE subtopic_id IN (
        SELECT s.id FROM subtopics s
        JOIN topics t ON t.id = s.topic_id
        WHERE t.course_id = $1
      )
      `,
      [id]
    );
    await client.query(`DELETE FROM user_progress WHERE course_id = $1`, [id]);
    await client.query(`DELETE FROM leaderboard WHERE course_id = $1`, [id]);
    await client.query(`DELETE FROM enrollments WHERE course_id = $1`, [id]);

    await client.query(`SELECT delete_course($1)`, [id]);

    await client.query("COMMIT");
    inTx = false;

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    if (inTx) await client.query("ROLLBACK");
    const message = err instanceof Error ? err.message : "Server error";
    console.error("DELETE COURSE ERROR:", err);

    return NextResponse.json(
      { error: message },
      { status: message === "Unauthorized" ? 403 : 500 }
    );
  } finally {
    client.release();
  }
}
