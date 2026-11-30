"use client";

import { useRouter } from "next/navigation";

export type CourseSlideItem = {
  course_id: number;
  course_name: string;
  description: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  image_url: string | null;
  course_abbr: string;
};

type CourseSlideProps = {
  course: CourseSlideItem;
  onStart: (courseId: number) => void;
  loading: boolean;
};

export default function CourseSlide({ course, onStart, loading }: CourseSlideProps) {
  const router = useRouter();
  const primary = course.primary_color || "#1e293b";
  const secondary = course.secondary_color || "#0f172a";

  return (
    <div
      className="w-full h-full flex items-center justify-center rounded-xl p-10"
      style={{
        background: `linear-gradient(to bottom, ${primary} 0%, ${primary} 70%, ${secondary} 100%)`,
      }}
    >
      {/* LEFT IMAGE */}
      <div className="w-1/2 h-full flex justify-center items-center">
        {course.image_url ? (
          <img
            src={course.image_url}
            alt={course.course_name}
            className="h-full max-h-96 object-contain"
          />
        ) : (
          <div className="w-48 h-48 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center text-5xl font-bold text-white/90">
            {course.course_abbr}
          </div>
        )}
      </div>

      {/* RIGHT CARD */}
      <div className="w-1/2 flex justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-lg p-8 w-[420px] text-white">
          <h1 className="text-4xl font-bold mb-4">
            {course.course_abbr}
          </h1>

          <p className="text-sm leading-relaxed opacity-90 mb-6">
            {course.description || course.course_name}
          </p>

          <div className="flex flex-col gap-3">
            {/* START LEARNING */}
            <button
              onClick={() => onStart(course.course_id)}
              disabled={loading}
              className="bg-gray-800 hover:bg-gray-900 disabled:opacity-50 transition text-white px-6 py-3 rounded-full font-semibold"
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
