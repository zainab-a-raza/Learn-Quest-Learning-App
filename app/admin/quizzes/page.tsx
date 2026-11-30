"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AdminCourse = {
  course_id: number;
  course_name: string;
};

type AdminTopic = {
  id: number;
  topic_name: string;
};

type AdminSubtopic = {
  id: number;
  subtopic_name: string;
};

type AdminQuiz = {
  question_id: number;
  question_text: string;
};

type AdminAnswer = {
  answer_id: number;
  answer_text: string;
  is_correct: boolean;
};

export default function ManageQuizPage() {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [subs, setSubs] = useState<AdminSubtopic[]>([]);

  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [selectedSub, setSelectedSub] = useState<number | null>(null);

  const [quiz, setQuiz] = useState<AdminQuiz | null>(null);
  const [answers, setAnswers] = useState<AdminAnswer[]>([]);

  const [question, setQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      setUserId(user.id);

      const res = await fetch("/api/admin/courses", {
        headers: {
          "x-user-id": user.id,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("COURSES ERROR:", data);
        setCourses([]);
        return;
      }

      setCourses(Array.isArray(data) ? data : []);
    }

    init();
  }, []);

  async function loadTopics(courseId: number) {
    setSelectedTopic(null);
    setSelectedSub(null);
    setQuiz(null);
    setQuestion("");
    setAnswers([]);
    setSubs([]);

    if (!courseId) {
      setTopics([]);
      return;
    }

    const res = await fetch(
      `/api/admin/topics?courseId=${courseId}`,
      {
        headers: {
          "x-user-id": userId || "",
        },
      }
    );

    const data = await res.json();
    setTopics(Array.isArray(data) ? data : []);
  }

  async function loadSubs(topicId: number) {
    setSelectedSub(null);
    setQuiz(null);
    setQuestion("");
    setAnswers([]);

    if (!topicId) {
      setSubs([]);
      return;
    }

    const res = await fetch(
      `/api/admin/subtopics?topicId=${topicId}`,
      {
        headers: {
          "x-user-id": userId || "",
        },
      }
    );

    const data = await res.json();
    setSubs(Array.isArray(data) ? data : []);
  }

  async function loadQuiz(subId: number) {
    setQuiz(null);
    setAnswers([]);

    if (!subId) {
      setQuestion("");
      return;
    }

    const res = await fetch(
      `/api/admin/quizzes?subtopicId=${subId}`,
      {
        headers: {
          "x-user-id": userId || "",
        },
      }
    );

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      setQuiz(null);
      setQuestion("");
      return;
    }

    const q = data[0];

    setQuiz(q);
    setQuestion(q.question_text || "");

    const ansRes = await fetch(
      `/api/admin/answers?questionId=${q.question_id}`,
      {
        headers: {
          "x-user-id": userId || "",
        },
      }
    );

    const ansData = await ansRes.json();
    setAnswers(Array.isArray(ansData) ? ansData : []);
  }

  async function saveQuiz() {
    if (!selectedSub || !question.trim() || !userId) return;

    const res = await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify({
        subtopicId: selectedSub,
        text: question,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed");
      return;
    }

    await loadQuiz(selectedSub);
  }

  async function addAnswer() {
    if (!quiz || !newAnswer.trim() || !userId) return;

    const res = await fetch("/api/admin/answers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify({
        questionId: quiz.question_id,
        text: newAnswer,
        correct: isCorrect,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Failed to add answer");
      return;
    }

    setNewAnswer("");
    setIsCorrect(false);

    if (selectedSub) {
      await loadQuiz(selectedSub);
    }
  }

  async function deleteAnswer(id: number) {
    const res = await fetch(`/api/admin/answers/${id}`, {
      method: "DELETE",
      headers: {
        "x-user-id": userId || "",
      },
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Failed to delete answer");
      return;
    }

    if (selectedSub) {
      await loadQuiz(selectedSub);
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          Manage Quizzes
        </h1>

        {/* COURSE */}
        <select
          className="w-full p-2 bg-gray-800 mb-3"
          value={selectedCourse ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            setSelectedCourse(id || null);
            loadTopics(id);
          }}
        >
          <option value="">Select Course</option>
          {courses.map((c) => (
            <option key={c.course_id} value={c.course_id}>
              {c.course_name}
            </option>
          ))}
        </select>

        {/* TOPIC */}
        <select
          className="w-full p-2 bg-gray-800 mb-3"
          value={selectedTopic ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            setSelectedTopic(id || null);
            loadSubs(id);
          }}
        >
          <option value="">Select Topic</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.topic_name}
            </option>
          ))}
        </select>

        {/* SUBTOPIC */}
        <select
          className="w-full p-2 bg-gray-800 mb-6"
          value={selectedSub ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            setSelectedSub(id || null);
            loadQuiz(id);
          }}
        >
          <option value="">Select Subtopic</option>
          {subs.map((s) => (
            <option key={s.id} value={s.id}>
              {s.subtopic_name}
            </option>
          ))}
        </select>

        {/* QUIZ */}
        {selectedSub && (
          <div className="bg-gray-800 p-6 rounded">
            <input
              className="w-full p-2 bg-gray-900 mb-3"
              placeholder="Question text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />

            <button
              onClick={saveQuiz}
              className="bg-blue-600 px-4 py-2 mb-4"
            >
              Save Question
            </button>

            {answers.map((a) => (
              <div
                key={a.answer_id}
                className="flex justify-between bg-gray-900 p-2 mb-2"
              >
                <span>
                  {a.answer_text} {a.is_correct ? "✔" : ""}
                </span>

                <button
                  onClick={() => deleteAnswer(a.answer_id)}
                  className="text-red-400"
                >
                  Delete
                </button>
              </div>
            ))}

            <input
              className="w-full p-2 bg-gray-900 mb-2"
              placeholder="New answer option"
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
            />

            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={isCorrect}
                onChange={(e) => setIsCorrect(e.target.checked)}
              />
              Correct
            </label>

            <button
              onClick={addAnswer}
              disabled={!quiz}
              className="bg-green-600 disabled:opacity-50 px-4 py-2 w-full mt-2"
            >
              Add Answer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
