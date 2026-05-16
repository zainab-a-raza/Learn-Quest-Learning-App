"use client";

import { useRouter } from "next/navigation";

export default function CourseSlide({ course, onStart, loading }) {
  const router = useRouter();

  return (
    <div
      className="w-full h-full flex items-center justify-center rounded-xl p-10"
      style={{
        background: `linear-gradient(to bottom, ${course.primary_color} 0%, ${course.primary_color} 70%, ${course.secondary_color} 100%)`,
      }}
    >
      {/* LEFT IMAGE */}
      <div className="w-1/2 flex justify-center items-center">
        {course.image_url && (
          <img
            src={course.image_url}
            alt={course.course_name}
            className="h-full object-contain"
          />
        )}
      </div>

      {/* RIGHT CARD */}
      <div className="w-1/2 flex justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-lg p-8 w-[420px] text-white">

          <h1 className="text-4xl font-bold mb-4">
            {course.course_abbr}
          </h1>

          <p className="text-sm leading-relaxed opacity-90 mb-6">
            {course.description}
          </p>

          <div className="flex flex-col gap-3">

            {/* START LEARNING */}
            <button
              onClick={() => onStart(course.course_id)}
              disabled={loading}
              className="bg-gray-800 hover:bg-gray-900 transition text-white px-6 py-3 rounded-full font-semibold"
            >
              {loading ? "Enrolling..." : "Start Learning"}
            </button>

            {/* VIEW DETAILS */}
            <button
              onClick={() => router.push(`/courses/${course.course_id}`)}
              className="bg-white/20 hover:bg-white/30 transition text-white px-6 py-3 rounded-full font-semibold"
            >
              View Details
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}