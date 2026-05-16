import { pool } from "@/lib/db";

export async function requireAdmin(user_id: string) {
  if (!user_id) throw new Error("Unauthorized");

  const result = await pool.query(
    `SELECT role FROM users WHERE id = $1`,
    [user_id]
  );

  if (result.rowCount === 0) {
    throw new Error("User not found");
  }

  const user = result.rows[0];

  if (user.role !== "admin") {
    throw new Error("Unauthorized");
  }

  return true;
}