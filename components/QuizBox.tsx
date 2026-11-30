"use client";

import React, { useState } from "react";

export type QuizAnswer = {
  id: number;
  text: string;
  is_correct: boolean;
};

export type Quiz = {
  id: number;
  text: string;
  answers: QuizAnswer[];
};

export type QuizSubmitResponse = {
  success: boolean;
  is_correct: boolean;
  score: number;
  next_subtopic_id: number | null;
};

type QuizBoxProps = {
  quiz: Quiz;
  userId: string;
  courseId: number;
  subtopicId: number;
  onComplete?: (data: QuizSubmitResponse) => void;
};

export default function QuizBox({
  quiz,
  userId,
  courseId,
  subtopicId,
  onComplete,
}: QuizBoxProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (selected === null || submitted || loading) return;

    setLoading(true);
    setError(null);

    try {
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
        setError(data?.error || "Failed to submit quiz");
        setLoading(false);
        return;
      }

      setIsCorrect(Boolean(data.is_correct));
      setSubmitted(true);
      setLoading(false);

      onComplete?.(data);
    } catch (err) {
      console.error("Quiz submit error:", err);
      setError("Network error while submitting quiz");
      setLoading(false);
    }
  }

  return (
    <div className="text-white">
      <h2 className="mb-4 font-semibold text-lg">{quiz.text}</h2>

      {quiz.answers.map((a) => {
        const isSelected = selected === a.id;

        let bg = "border-gray-600 hover:border-white/40";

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
            className={`p-3 rounded mb-2 cursor-pointer border transition ${bg}`}
          >
            {a.text}
          </div>
        );
      })}

      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}

      <button
        onClick={submit}
        disabled={selected === null || submitted || loading}
        className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded font-medium transition"
      >
        {loading ? "Submitting..." : submitted ? "Submitted" : "Submit"}
      </button>

      {submitted && (
        <p className="mt-3 font-medium">
          {isCorrect ? "Correct 🎉" : "Wrong ❌"}
        </p>
      )}
    </div>
  );
}
