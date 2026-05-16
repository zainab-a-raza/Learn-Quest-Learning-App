import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params; 

    const id = Number(courseId);

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid course id" },
        { status: 400 }
      );
    }

    const client = await pool.connect();

    const course = await client.query(
      `SELECT * FROM courses WHERE course_id = $1`,
      [id]
    );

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
          ) FILTER (WHERE s.id IS NOT NULL),
          '[]'
        ) AS subtopics
      FROM topics t
      LEFT JOIN subtopics s ON s.topic_id = t.id
      WHERE t.course_id = $1
      GROUP BY t.id
      ORDER BY t.id
      `,
      [id]
    );

    client.release();

    return NextResponse.json({
      course: course.rows[0] || null,
      topics: topics.rows || [],
    });

  } catch (err: any) {
    console.error("COURSE API ERROR:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}