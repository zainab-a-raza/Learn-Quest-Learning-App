import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const res = await pool.query("SELECT * FROM courses");
    return NextResponse.json(res.rows);
  } catch (err: any) {
    console.error("❌ COURSES API ERROR:", err); 
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}