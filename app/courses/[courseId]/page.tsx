"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type SubtopicOverview = {
  id: number;
  subtopic_name: string;
};

type TopicOverview = {
  id: number;
  topic_name: string;
  subtopics: SubtopicOverview[];
};

type CourseDetail = {
  course_id: number;
  course_name: string;
  description: string | null;
  primary_color: string | null;
  secondary_color: string | null;
};

export default function CourseOverview() {
  const { courseId } = useParams();
  const CourseIdNum = Number(courseId);

  const [topics, setTopics] = useState<TopicOverview[]>([]);
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!CourseIdNum || isNaN(CourseIdNum)) {
        setError("Invalid course ID.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/courses/${CourseIdNum}`);
        const data = await res.json();

        if (!res.ok || data.error) {
          console.error(data.error);
          setError(data.error || "Failed to load course.");
        } else {
          setCourse(data.course);
          setTopics(data.topics || []);
        }
      } catch (err) {
        console.error(err);
        setError("Network error while loading course.");
      }

      setLoading(false);
    }

    fetchData();
  }, [CourseIdNum]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        Loading course...
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-900 text-white px-6">
        <p className="text-red-400 text-lg">{error || "Course not found."}</p>
        <Link
          href="/courses"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm"
        >
          Back to Courses
        </Link>
      </div>
    );
  }

  const firstSubtopicId = topics.find((t) => t.subtopics?.length > 0)?.subtopics[0]?.id;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10 bg-gray-900">
      {/* MAIN CARD */}
      <div
        className="w-full max-w-7xl rounded-2xl border border-gray-700 overflow-hidden"
        style={{
          background: `linear-gradient(to bottom, ${
            course.primary_color || "#1e293b"
          }, ${course.secondary_color || "#0f172a"})`,
        }}
      >
        {/* HEADER */}
        <div className="text-center py-10 px-6 border-b border-white/10">
          <h1 className="text-4xl font-bold text-white">
            {course.course_name}
          </h1>
          <p className="text-white/70 mt-2">
            Course Overview
          </p>

          <div className="flex justify-center gap-4 mt-6">
            {firstSubtopicId && (
              <Link
                href={`/courses/${CourseIdNum}/learn/${firstSubtopicId}`}
                className="px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-full text-sm font-semibold transition"
              >
                Start Learning →
              </Link>
            )}
            <Link
              href={`/courses/${CourseIdNum}/leaderboard`}
              className="px-5 py-2.5 bg-black/30 hover:bg-black/40 text-white rounded-full text-sm font-semibold transition"
            >
              🏆 Leaderboard
            </Link>
          </div>
        </div>

        {/* TOPICS */}
        <div className="p-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.length === 0 ? (
            <div className="col-span-full text-center text-white/70 py-8">
              No topics or lessons added to this course yet.
            </div>
          ) : (
            topics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6"
              >
                <h2 className="text-white font-semibold mb-4">
                  {topic.topic_name}
                </h2>

                {topic.subtopics?.length > 0 ? (
                  <ul className="space-y-2 text-sm text-gray-200">
                    {topic.subtopics.map((sub) => (
                      <li key={sub.id} className="flex gap-2">
                        <span>•</span>
                        <Link
                          href={`/courses/${CourseIdNum}/learn/${sub.id}`}
                          className="hover:text-white hover:underline transition"
                        >
                          {sub.subtopic_name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-white/60">No lessons in this topic yet.</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
