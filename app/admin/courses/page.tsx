"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ManageCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const [form, setForm] = useState({
    id: 0,
    name: "",
    description: "",
    primary: "#1e293b",
    secondary: "#0f172a",
  });

  const [editing, setEditing] = useState(false);

  useEffect(() => {
    init();
  }, []);

  async function init() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    setUserId(user.id);
    setReady(true);
  }

  useEffect(() => {
    if (ready && userId) {
      loadCourses(userId);
    }
  }, [ready, userId]);

  async function loadCourses(uid: string) {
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
  }

  async function handleSubmit() {
    if (!userId || !form.name) return;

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

    await fetch(`/api/admin/courses/${id}`, {
      method: "DELETE",
      headers: {
        "x-user-id": userId,
      },
    });

    await loadCourses(userId);
  }

  function handleEdit(c: any) {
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

      <div className="bg-gray-800 p-4 mb-6">
        <input
          className="p-2 bg-gray-700 w-full mb-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          className="p-2 bg-gray-700 w-full mb-2"
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-600 px-4 py-2"
        >
          {editing ? "Update" : "Create"}
        </button>
      </div>

      {courses.map((c) => (
        <div
          key={c.course_id}
          className="bg-gray-800 p-3 mb-2 flex justify-between"
        >
          <span>{c.course_name}</span>

          <div className="space-x-2">
            <button
              onClick={() => handleEdit(c)}
              className="bg-yellow-600 px-2"
            >
              Edit
            </button>

            <button
              onClick={() => handleDelete(c.course_id)}
              className="bg-red-600 px-2"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}