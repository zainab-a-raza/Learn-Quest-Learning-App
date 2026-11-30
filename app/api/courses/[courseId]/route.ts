import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  let client;
  try {
    const { courseId } = await params;
    const id = Number(courseId);

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid course id" },
        { status: 400 }
      );
    }

    client = await pool.connect();

    const course = await client.query(
      `SELECT * FROM courses WHERE course_id = $1`,
      [id]
    );

    if (!course.rows[0]) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    const topics = await client.query(
      `
      SELECT 
        t.id,
        t.topic_name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', s.id,
              'subtopic_name', s.subtopic_name
            )
            ORDER BY s.id ASC
          ) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS subtopics
      FROM topics t
      LEFT JOIN subtopics s ON s.topic_id = t.id
      WHERE t.course_id = $1
      GROUP BY t.id
      ORDER BY t.id ASC
      `,
      [id]
    );

    return NextResponse.json({
      course: course.rows[0],
      topics: topics.rows || [],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    console.error("COURSE API ERROR:", err);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
