"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import QuizBox, { Quiz, QuizSubmitResponse } from "@/components/QuizBox";

type CourseInfo = {
  course_id: number;
  course_name: string;
  course_abbr: string;
  description: string | null;
  image_url: string | null;
  primary_color: string;
  secondary_color: string;
};

type SubtopicItem = {
  id: number;
  subtopic_name: string;
};

type CurrentSubtopic = {
  subtopic_id: number;
  subtopic_name: string;
  description: string | null;
  code_example: string | null;
};

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();

  const courseId = Number(params.courseId);
  const subtopicId = Number(params.subtopicId);
  const isInvalidParams = !courseId || isNaN(courseId) || !subtopicId || isNaN(subtopicId);

  const [course, setCourse] = useState<CourseInfo | null>(null);
  const [subtopic, setSubtopic] = useState<CurrentSubtopic | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [allSubtopics, setAllSubtopics] = useState<SubtopicItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(!isInvalidParams);
  const [error, setError] = useState<string | null>(
    isInvalidParams ? "Invalid course or lesson ID." : null
  );
  const [userId, setUserId] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    async function checkAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
    }

    checkAuth();
  }, [router]);

  useEffect(() => {
    if (isInvalidParams) return;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/courses/${courseId}/learn/${subtopicId}`
        );

        const data = await res.json();

        if (!res.ok) {
          console.error(data.error);
          setError(data?.error || "Failed to load lesson.");
          setLoading(false);
          return;
        }

        setCourse(data.course);
        setSubtopic(data.currentSubtopic);
        setQuiz(data.quiz);
        setAllSubtopics(data.subtopics || []);

        const idx = (data.subtopics || []).findIndex(
          (s: SubtopicItem) => Number(s.id) === Number(subtopicId)
        );

        setCurrentIndex(idx >= 0 ? idx : 0);
      } catch (err) {
        console.error(err);
        setError("Network error while loading lesson.");
      }

      setLoading(false);
    }

    load();
  }, [courseId, subtopicId, isInvalidParams]);

  function next() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
    }
    const nextSub = allSubtopics[currentIndex + 1];

    if (nextSub) {
      router.push(`/courses/${courseId}/learn/${nextSub.id}`);
    } else {
      router.push(`/courses/${courseId}`);
    }
  }

  function prev() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
    }
    const prevSub = allSubtopics[currentIndex - 1];

    if (prevSub) {
      router.push(`/courses/${courseId}/learn/${prevSub.id}`);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gray-900">
        Loading lesson...
      </div>
    );
  }

  if (error || !subtopic) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-white bg-gray-900 px-6">
        <p className="text-red-400 text-lg">{error || "Lesson not found."}</p>
        <div className="flex gap-3">
          {courseId && !isNaN(courseId) && (
            <Link
              href={`/courses/${courseId}`}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm"
            >
              Course Overview
            </Link>
          )}
          <Link
            href="/courses"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
          >
            All Courses
          </Link>
        </div>
      </div>
    );
  }

  const primary = course?.primary_color || "#60519b";
  const secondary = course?.secondary_color || "#3F2E7D";
  const hasPrev = currentIndex > 0;
  const isLast = currentIndex >= allSubtopics.length - 1;
  const hasCode =
    Boolean(subtopic.code_example?.trim()) &&
    subtopic.code_example?.trim().toUpperCase() !== "N/A";

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-6 py-10">
      <div
        className="w-full max-w-7xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${primary}, ${secondary})`,
        }}
      >
        <div className="p-8 md:p-10">
          {/* HEADER */}
          <div className="text-center border-b border-white/10 pb-6 mb-8 relative">
            <div className="flex justify-between items-center mb-4 text-sm">
              <Link
                href={`/courses/${courseId}`}
                className="text-white/70 hover:text-white transition"
              >
                ← Course Overview
              </Link>
              <Link
                href={`/courses/${courseId}/leaderboard`}
                className="text-white/70 hover:text-white transition"
              >
                🏆 Leaderboard
              </Link>
            </div>

            <h1 className="text-3xl font-bold text-white">
              {course?.course_name}
            </h1>

            <p className="text-white/70 mt-2">
              Lesson {currentIndex + 1} of {allSubtopics.length}
            </p>

            <p className="text-white/50 text-sm mt-1">
              {subtopic.subtopic_name}
            </p>
          </div>

          {/* GRID */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* LEFT */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-4">
                {subtopic.subtopic_name}
              </h2>

              <p className="text-white/80 mb-6">
                {subtopic.description}
              </p>

              {hasCode && (
                <pre className="bg-black/50 rounded-lg p-4 text-green-300 text-sm font-mono overflow-x-auto">
                  <code>{subtopic.code_example}</code>
                </pre>
              )}
            </div>

            {/* RIGHT */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              {quiz && userId ? (
                <QuizBox
                  key={subtopicId}
                  quiz={quiz}
                  userId={userId}
                  courseId={courseId}
                  subtopicId={subtopicId}
                  onComplete={(data: QuizSubmitResponse) => {
                    if (data?.is_correct) {
                      advanceTimerRef.current = setTimeout(() => {
                        if (data.next_subtopic_id) {
                          router.push(
                            `/courses/${courseId}/learn/${data.next_subtopic_id}`
                          );
                        } else {
                          router.push(`/courses/${courseId}`);
                        }
                      }, 1200);
                    }
                  }}
                />
              ) : (
                <p className="text-white/80">No quiz available for this lesson.</p>
              )}

              <button
                onClick={next}
                className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition"
              >
                {isLast ? "Finish Course →" : "Next →"}
              </button>

              {hasPrev && (
                <button
                  onClick={prev}
                  className="mt-3 w-full text-sm text-white/70 hover:text-white transition"
                >
                  ← Previous Lesson
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
