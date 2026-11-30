"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: "",
    name: "",
    email: "",
    role: "student",
  });

  const [editing, setEditing] = useState(false);

  const loadUsers = useCallback(async (userId: string) => {
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/users?user_id=${userId}`);
      const data = await res.json();

      if (!res.ok || !Array.isArray(data)) {
        setUsers([]);
      } else {
        setUsers(data);
      }
    } catch {
      setUsers([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setCurrentUserId(user.id);
        await loadUsers(user.id);
      }
    }

    init();
  }, [loadUsers]);

  async function handleSubmit() {
    if (!form.name || !form.email || !currentUserId) return;

    let res;

    if (editing) {
      res = await fetch(
        `/api/admin/users/${form.id}?user_id=${currentUserId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            role: form.role,
          }),
        }
      );
    } else {
      res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          role: form.role,
          user_id: currentUserId,
        }),
      });
    }

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Something went wrong");
      return;
    }

    resetForm();
    loadUsers(currentUserId);
  }

  function resetForm() {
    setForm({ id: "", name: "", email: "", role: "student" });
    setEditing(false);
  }

  async function handleDelete(id: string, role: string) {
    if (!currentUserId) return;

    if (role === "admin") {
      alert("Cannot delete admin user");
      return;
    }

    const res = await fetch(
      `/api/admin/users/${id}?user_id=${currentUserId}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Delete failed");
      return;
    }

    loadUsers(currentUserId);
  }

  function handleEdit(u: AdminUser) {
    setForm({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
    });

    setEditing(true);
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8 text-white">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Manage Users</h1>

        <div className="bg-gray-800 p-6 rounded-xl mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <input
              className="p-2 bg-gray-700"
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              className="p-2 bg-gray-700"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <select
              className="p-2 bg-gray-700"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value })
              }
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleSubmit}
              className="bg-blue-600 px-4 py-2"
            >
              {editing ? "Update" : "Create"}
            </button>

            {editing && (
              <button
                onClick={resetForm}
                className="bg-gray-600 px-4 py-2"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-gray-400">
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                users.map((u) => (
                  <tr key={u.id} className="border-t border-gray-700">
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.role}</td>

                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(u)}
                        className="bg-yellow-600 px-3 py-1"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(u.id, u.role)}
                        className="bg-red-600 px-3 py-1"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-400">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
