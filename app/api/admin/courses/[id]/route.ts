import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ================= UPDATE COURSE =================
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();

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

    const { name, description, primary, secondary } =
      await req.json();

    await client.query("BEGIN");

    // ✅ using STORED PROCEDURE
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

    return NextResponse.json({
      success: true,
      course: result.rows[0],
    });

  } catch (err: any) {
    await client.query("ROLLBACK");

    console.error("UPDATE COURSE ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

// ================= DELETE COURSE =================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();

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

    await client.query("BEGIN");

    await client.query(
      `SELECT delete_course($1)`,
      [id]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
    });

  } catch (err: any) {
    await client.query("ROLLBACK");

    console.error("DELETE COURSE ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}