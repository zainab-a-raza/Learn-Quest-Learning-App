"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ManageTopicsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [subtopics, setSubtopics] = useState<any[]>([]);

  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  const [topicName, setTopicName] = useState("");
  const [subName, setSubName] = useState("");
  const [subDesc, setSubDesc] = useState("");
  const [subCode, setSubCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // ================= INIT =================
  useEffect(() => {
    init();
  }, []);

  async function init() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    setUserId(user.id);

    // IMPORTANT: pass userId to loadCourses
    await loadCourses(user.id);
  }

  // ================= COURSES (FIXED) =================
  async function loadCourses(uid: string) {
    const res = await fetch("/api/admin/courses", {
      headers: {
        "x-user-id": uid,
      },
    });

    const data = await res.json();

    setCourses(Array.isArray(data) ? data : []);
  }

  // ================= TOPICS =================
  async function loadTopics(courseId: number) {
    setSelectedTopic(null);
    setSubtopics([]);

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

  // ================= SUBTOPICS =================
  async function loadSubtopics(topicId: number) {
    const res = await fetch(
      `/api/admin/subtopics?topicId=${topicId}`,
      {
        headers: {
          "x-user-id": userId || "",
        },
      }
    );

    const data = await res.json();

    setSubtopics(Array.isArray(data) ? data : []);
  }

  // ================= CREATE TOPIC =================
  async function createTopic() {
    if (!selectedCourse || !topicName.trim() || !userId) return;

    setLoading(true);

    const res = await fetch("/api/admin/topics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify({
        courseId: selectedCourse,
        name: topicName,
      }),
    });

    setLoading(false);

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Failed");
      return;
    }

    setTopicName("");
    loadTopics(selectedCourse);
  }

  // ================= CREATE SUBTOPIC =================
  async function createSubtopic() {
    if (!selectedTopic || !subName.trim() || !userId) return;

    setLoading(true);

    const res = await fetch("/api/admin/subtopics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify({
        topicId: selectedTopic,
        name: subName,
        description: subDesc,
        code: subCode,
      }),
    });

    setLoading(false);

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Failed");
      return;
    }

    setSubName("");
    setSubDesc("");
    setSubCode("");

    loadSubtopics(selectedTopic);
  }

  // ================= DELETE TOPIC =================
  async function deleteTopic(id: number) {
    if (!userId) return;

    const res = await fetch(`/api/admin/topics/${id}`, {
      method: "DELETE",
      headers: {
        "x-user-id": userId,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Failed");
      return;
    }

    if (selectedCourse) loadTopics(selectedCourse);
  }

  // ================= DELETE SUB =================
  async function deleteSub(id: number) {
    if (!userId) return;

    const res = await fetch(`/api/admin/subtopics/${id}`, {
      method: "DELETE",
      headers: {
        "x-user-id": userId,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Failed");
      return;
    }

    if (selectedTopic) loadSubtopics(selectedTopic);
  }

  // ================= UI (UNCHANGED) =================
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-2xl font-bold mb-6">
          Manage Topics & Subtopics
        </h1>

        <select
          className="p-2 bg-gray-800 w-full mb-6"
          onChange={(e) => {
            const id = Number(e.target.value);
            setSelectedCourse(id);
            setTopics([]);
            setSubtopics([]);
            setSelectedTopic(null);

            if (id) loadTopics(id);
          }}
        >
          <option value="">Select Course</option>
          {courses.map((c) => (
            <option key={c.course_id} value={c.course_id}>
              {c.course_name}
            </option>
          ))}
        </select>

        {selectedCourse && (
          <div className="grid md:grid-cols-2 gap-8">

            <div>
              <h2 className="text-lg mb-3">Topics</h2>

              <div className="flex gap-2 mb-4">
                <input
                  className="p-2 bg-gray-800 flex-1"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                  placeholder="New topic"
                />

                <button
                  onClick={createTopic}
                  className="bg-blue-600 px-4"
                >
                  Add
                </button>
              </div>

              {topics.map((t) => (
                <div
                  key={t.id}
                  className="p-3 bg-gray-800 mb-2 flex justify-between"
                >
                  <span
                    onClick={() => {
                      setSelectedTopic(t.id);
                      loadSubtopics(t.id);
                    }}
                    className="cursor-pointer"
                  >
                    {t.topic_name}
                  </span>

                  <button
                    onClick={() => deleteTopic(t.id)}
                    className="text-red-400"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-lg mb-3">Subtopics</h2>

              {selectedTopic && (
                <>
                  <input
                    className="p-2 bg-gray-800 w-full mb-2"
                    placeholder="Name"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                  />

                  <input
                    className="p-2 bg-gray-800 w-full mb-2"
                    placeholder="Description"
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                  />

                  <textarea
                    className="p-2 bg-gray-800 w-full mb-2"
                    placeholder="Code"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                  />

                  <button
                    onClick={createSubtopic}
                    className="bg-green-600 px-4 py-2 mb-4"
                  >
                    Add Subtopic
                  </button>
                </>
              )}

              {subtopics.map((s) => (
                <div
                  key={s.id}
                  className="p-3 bg-gray-800 mb-2 flex justify-between"
                >
                  <span>{s.subtopic_name}</span>

                  <button
                    onClick={() => deleteSub(s.id)}
                    className="text-red-400"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}