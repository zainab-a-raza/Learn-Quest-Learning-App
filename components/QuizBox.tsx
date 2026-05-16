"use client";

import React, { useState } from "react";

export default function QuizBox({
  quiz,
  userId,
  courseId,
  subtopicId,
  onComplete,
}: any) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (selected === null || submitted || loading) return;

    setLoading(true);

    const res = await fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        subtopicId,
        courseId,
        selectedAnswerId: selected,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Quiz submit failed:", data);
      setLoading(false);
      return;
    }

    setIsCorrect(data.isCorrect);
    setSubmitted(true);
    setLoading(false);

    onComplete?.(data);
  }

  return (
    <div className="text-white">
      <h2 className="mb-4 font-semibold text-lg">
        {quiz.text}
      </h2>

      {quiz.answers.map((a: any) => {
        const isSelected = selected === a.id;

        let bg = "border-gray-600";

        if (submitted) {
          if (a.is_correct) bg = "border-green-500 bg-green-500/20";
          else if (isSelected) bg = "border-red-500 bg-red-500/20";
        } else if (isSelected) {
          bg = "border-blue-500 bg-blue-500/20";
        }

        return (
          <div
            key={a.id}
            onClick={() => !submitted && setSelected(a.id)}
            className={`p-3 rounded mb-2 cursor-pointer border ${bg}`}
          >
            {a.text}
          </div>
        );
      })}

      <button
        onClick={submit}
        disabled={selected === null || submitted || loading}
        className="mt-4 w-full py-2 bg-blue-600 rounded"
      >
        {loading ? "Submitting..." : submitted ? "Submitted" : "Submit"}
      </button>

      {submitted && (
        <p className="mt-2">
          {isCorrect ? "Correct 🎉" : "Wrong ❌"}
        </p>
      )}
    </div>
  );
}