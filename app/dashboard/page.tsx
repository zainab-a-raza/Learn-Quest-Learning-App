"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type DashboardCourse = {
  course_id: number;
  course_name: string;
  description: string | null;
  current_subtopic_id: number | null;
  current_subtopic_name: string | null;
  total_subtopics: number;
  completed_subtopics: number;
  progress_percent: number;
};

export default function DashboardPage() {
  const router = useRouter();

  const [courses, setCourses] = useState<DashboardCourse[]>([]);
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard(userId: string) {
      setLoading(true);

      try {
        const res = await fetch(`/api/dashboard?userId=${userId}`);
        const data = await res.json();

        if (!res.ok) {
          console.error("Dashboard error:", data.error);
          setCourses([]);
        } else {
          setCourses(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Dashboard error:", err);
        setCourses([]);
      }

      setLoading(false);
    }

    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const currentUser = session.user;

      const { data } = await supabase
        .from("users")
        .select("name")
        .eq("id", currentUser.id)
        .single();

      if (data) setUserName(data.name);

      await fetchDashboard(currentUser.id);
    }

    init();
  }, [router]);

  function getProgressColor(p: number) {
    if (p >= 80) return "bg-green-500";
    if (p >= 50) return "bg-yellow-500";
    return "bg-red-500";
  }

  function handleContinue(course: DashboardCourse) {
    if (course.current_subtopic_id) {
      router.push(
        `/courses/${course.course_id}/learn/${course.current_subtopic_id}`
      );
    } else {
      router.push(`/courses/${course.course_id}`);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gray-900">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-2xl font-bold mb-2">
        Dashboard
      </h1>

      <p className="text-gray-400 mb-8">
        Welcome back, {userName || "Student"} 👋
      </p>

      {courses.length === 0 ? (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 text-center max-w-xl mx-auto">
          <p className="text-gray-300 mb-4">
            You haven&apos;t enrolled in any courses yet.
          </p>
          <Link
            href="/courses"
            className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium"
          >
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6">
          {courses.map((course) => {
            const progress = course.progress_percent || 0;

            return (
              <div
                key={course.course_id}
                className="w-full md:w-[80%] bg-gray-800 border border-gray-700 rounded-xl p-6"
              >
                <h2 className="text-xl font-bold mb-2">
                  {course.course_name}
                </h2>

                <p className="text-sm text-gray-400 mb-4">
                  {course.description}
                </p>

                <div className="mb-4 text-sm text-gray-300">
                  Current:{" "}
                  {course.current_subtopic_name ||
                    (course.total_subtopics === 0
                      ? "No lessons yet"
                      : "Not started")}
                </div>

                {/* PROGRESS BAR */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>

                  <div className="h-2 bg-gray-700 rounded">
                    <div
                      className={`h-2 rounded ${getProgressColor(progress)}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleContinue(course)}
                    className="flex-1 bg-blue-600 py-2 rounded hover:bg-blue-700"
                  >
                    Continue
                  </button>
                  <Link
                    href={`/courses/${course.course_id}/leaderboard`}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm flex items-center"
                  >
                    🏆 Leaderboard
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
