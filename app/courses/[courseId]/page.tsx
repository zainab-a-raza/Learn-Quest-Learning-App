"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function CourseOverview() {
  const { courseId } = useParams();
  const CourseIdNum = Number(courseId);

  const [topics, setTopics] = useState<any[]>([]);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!CourseIdNum) return;

      setLoading(true);

      const res = await fetch(`/api/courses/${CourseIdNum}`);
      const data = await res.json();

      if (!data.error) {
        setCourse(data.course);
        setTopics(data.topics);
      } else {
        console.error(data.error);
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

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-10 bg-gray-900"
    >
      {/* MAIN CARD */}
      <div
        className="w-full max-w-7xl rounded-2xl border border-gray-700 overflow-hidden"
        style={{
          background: `linear-gradient(to bottom, ${
            course?.primary_color || "#1e293b"
          }, ${course?.secondary_color || "#0f172a"})`,
        }}
      >

        {/* HEADER */}
        <div className="text-center py-10 border-b border-white/10">
          <h1 className="text-4xl font-bold text-white">
            {course?.course_name}
          </h1>
          <p className="text-white/70 mt-2">
            Course Overview
          </p>
        </div>

        {/* TOPICS */}
        <div className="p-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {topics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6"
            >
              <h2 className="text-white font-semibold mb-4">
                {topic.topic_name}
              </h2>

              <ul className="space-y-2 text-sm text-gray-200">
                {(topic.subtopics || []).map((sub: any) => (
                  <li key={sub.id} className="flex gap-2">
                    <span>•</span>
                    <span>{sub.subtopic_name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}