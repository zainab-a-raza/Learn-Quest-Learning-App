"use client";

import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import QuizBox from "@/components/QuizBox";

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();

  const courseId = Number(params.courseId);
  const subtopicId = Number(params.subtopicId);

  const [course, setCourse] = useState<any>(null);
  const [subtopic, setSubtopic] = useState<any>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [allSubtopics, setAllSubtopics] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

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
    if (!courseId || !subtopicId) return;

    async function load() {
      setLoading(true);

      const res = await fetch(
        `/api/courses/${courseId}/learn/${subtopicId}`
      );

      const data = await res.json();

      if (!res.ok) {
        console.error(data.error);
        setLoading(false);
        return;
      }

      setCourse(data.course);
      setSubtopic(data.currentSubtopic);
      setQuiz(data.quiz);
      setAllSubtopics(data.subtopics || []);

      const idx = (data.subtopics || []).findIndex(
        (s: any) => Number(s.id) === Number(subtopicId)
      );

      setCurrentIndex(idx >= 0 ? idx : 0);

      setLoading(false);
    }

    load();
  }, [courseId, subtopicId]);

  function next() {
    const nextSub = allSubtopics[currentIndex + 1];

    if (nextSub) {
      router.push(`/courses/${courseId}/learn/${nextSub.id}`);
    } else {
      router.push(`/courses/${courseId}`);
    }
  }

  function prev() {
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

  const primary = course?.primary_color || "#60519b";
  const secondary = course?.secondary_color || "#3F2E7D";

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
          <div className="text-center border-b border-white/10 pb-6 mb-8">
            <h1 className="text-3xl font-bold text-white">
              {course?.course_name}
            </h1>

            <p className="text-white/70 mt-2">
              Lesson {currentIndex + 1} of {allSubtopics.length}
            </p>

            <p className="text-white/50 text-sm mt-1">
              {subtopic?.subtopic_name}
            </p>
          </div>

          {/* GRID */}
          <div className="grid md:grid-cols-2 gap-8">

            {/* LEFT */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-4">
                {subtopic?.subtopic_name}
              </h2>

              <p className="text-white/80 mb-6">
                {subtopic?.description}
              </p>

              <pre className="bg-black/50 rounded-lg p-4 text-green-300 text-sm font-mono overflow-x-auto">
                <code>{subtopic?.code_example}</code>
              </pre>
            </div>

            {/* RIGHT */}
            <div className="bg-black/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">

              {quiz && userId ? (
                <QuizBox
                  quiz={quiz}
                  userId={userId}
                  courseId={courseId}
                  subtopicId={subtopicId}
                  onComplete={(data: any) => {
                    if (data?.nextSubtopicId) {
                      router.push(
                        `/courses/${courseId}/learn/${data.nextSubtopicId}`
                      );
                    } else {
                      router.push(`/courses/${courseId}`);
                    }
                  }}
                />
              ) : (
                <p className="text-white">No quiz available</p>
              )}

              <button
                onClick={next}
                className="mt-6 w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold"
              >
                Next →
              </button>

              <button
                onClick={prev}
                className="mt-3 w-full text-sm text-white/70 hover:text-white"
              >
                ← Previous Lesson
              </button>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}