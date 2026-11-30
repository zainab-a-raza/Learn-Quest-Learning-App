"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AdminCourse = {
  course_id: number;
  course_name: string;
  description: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  topic_count: string | number;
};

export default function ManageCoursesPage() {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: 0,
    name: "",
    description: "",
    primary: "#1e293b",
    secondary: "#0f172a",
  });

  const [editing, setEditing] = useState(false);

  const loadCourses = useCallback(async (uid: string) => {
    setLoading(true);

    const res = await fetch("/api/admin/courses", {
      headers: {
        "x-user-id": uid,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("LOAD ERROR:", data);
      setCourses([]);
    } else {
      setCourses(Array.isArray(data) ? data : []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      setUserId(user.id);
      await loadCourses(user.id);
    }

    init();
  }, [loadCourses]);

  async function handleSubmit() {
    if (!userId || !form.name.trim()) return;

    const url = editing
      ? `/api/admin/courses/${form.id}`
      : `/api/admin/courses`;

    const method = editing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("SAVE ERROR:", data);
      alert(data.error || "Error");
      return;
    }

    resetForm();
    await loadCourses(userId);
  }

  function resetForm() {
    setForm({
      id: 0,
      name: "",
      description: "",
      primary: "#1e293b",
      secondary: "#0f172a",
    });
    setEditing(false);
  }

  async function handleDelete(id: number) {
    if (!userId) return;

    const res = await fetch(`/api/admin/courses/${id}`, {
      method: "DELETE",
      headers: {
        "x-user-id": userId,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Failed to delete course");
      return;
    }

    await loadCourses(userId);
  }

  function handleEdit(c: AdminCourse) {
    setForm({
      id: c.course_id,
      name: c.course_name,
      description: c.description || "",
      primary: c.primary_color || "#1e293b",
      secondary: c.secondary_color || "#0f172a",
    });

    setEditing(true);
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8 text-white">
      <h1 className="text-2xl mb-6">Manage Courses</h1>

      <div className="bg-gray-800 p-4 mb-6 rounded">
        <input
          className="p-2 bg-gray-700 w-full mb-2 rounded"
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          className="p-2 bg-gray-700 w-full mb-2 rounded"
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <div className="flex gap-2">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 px-4 py-2 rounded"
          >
            {editing ? "Update" : "Create"}
          </button>
          {editing && (
            <button
              onClick={resetForm}
              className="bg-gray-600 px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading courses...</p>
      ) : (
        courses.map((c) => (
          <div
            key={c.course_id}
            className="bg-gray-800 p-3 mb-2 flex justify-between rounded"
          >
            <span>{c.course_name}</span>

            <div className="space-x-2">
              <button
                onClick={() => handleEdit(c)}
                className="bg-yellow-600 px-2 py-1 rounded"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(c.course_id)}
                className="bg-red-600 px-2 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
