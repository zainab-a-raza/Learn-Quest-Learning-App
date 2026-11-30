"use client";

import { supabase } from "@/lib/supabase";
import React, { useEffect, useState } from "react";
import CourseSlide, { CourseSlideItem } from "@/components/CourseSlide";
import { useRouter } from "next/navigation";

const Courses = () => {
  const [courses, setCourses] = useState<CourseSlideItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    async function getCourses() {
      try {
        const res = await fetch("/api/courses");
        const data = await res.json();
        if (!res.ok) {
          console.error(data.error);
          return;
        }
        setCourses(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    }

    getCourses();
  }, []);

  async function handleEnroll(courseId: number) {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      alert("Please login first");
      router.push("/login");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: session.user.id, courseId }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Something went wrong");
        setLoading(false);
        return;
      }

      if (!data.subtopicId) {
        alert(
          data.alreadyEnrolled
            ? "You're already enrolled, but this course has no lessons yet."
            : "Enrolled! This course does not have any lessons yet."
        );
        router.push(`/courses/${courseId}`);
        setLoading(false);
        return;
      }

      if (data.alreadyEnrolled) {
        alert("You're already enrolled! Continuing where you left off.");
      }

      router.push(`/courses/${courseId}/learn/${data.subtopicId}`);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }

    setLoading(false);
  }

  function nextSlide() {
    setCurrent((p) => (p + 1) % courses.length);
  }

  function prevSlide() {
    setCurrent((p) => (p - 1 + courses.length) % courses.length);
  }

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        Loading courses...
      </div>
    );
  }

  if (!courses.length) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        No courses available yet.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* HEADER */}
      <div className="bg-gray-900/50 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Courses</h1>
            <p className="text-gray-400 text-sm">
              Explore and start learning your next course
            </p>
          </div>
        </div>
      </div>

      {/* CAROUSEL */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="flex items-center gap-6 w-full max-w-6xl">
          <button
            onClick={prevSlide}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 text-white text-xl"
          >
            ‹
          </button>

          <div className="flex-1 h-[80vh]">
            <CourseSlide
              course={courses[current]}
              onStart={handleEnroll}
              loading={loading}
            />
          </div>

          <button
            onClick={nextSlide}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 text-white text-xl"
          >
            ›
          </button>
        </div>
      </div>

      {/* DOT NAV */}
      <div className="flex justify-center gap-2 pb-8">
        {courses.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`transition-all rounded-full ${
              index === current ? "w-6 h-2 bg-blue-500" : "w-2 h-2 bg-gray-600"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Courses;
