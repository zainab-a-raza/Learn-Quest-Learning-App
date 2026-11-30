"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();

  const [userCount, setUserCount] = useState(0);
  const [courseCount, setCourseCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [topicCount, setTopicCount] = useState(0);
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("name, role")
        .eq("id", user.id)
        .single();

      if (!profile || profile.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      setUserName(profile.name || "");

      const { count: users } = await supabase
        .from("users")
        .select("*", { count: "exact", head: true });

      const { count: courses } = await supabase
        .from("courses")
        .select("*", { count: "exact", head: true });

      const { count: quizzes } = await supabase
        .from("quizzes")
        .select("*", { count: "exact", head: true });

      const { count: topics } = await supabase
        .from("topics")
        .select("*", { count: "exact", head: true });

      setUserCount(users || 0);
      setCourseCount(courses || 0);
      setQuizCount(quizzes || 0);
      setTopicCount(topics || 0);

      setLoading(false);
    }

    load();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 border-blue-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-300">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* HEADER */}
      <div className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-[1200px] mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Admin Dashboard
            </h1>
            <p className="text-gray-400 text-sm">
              Welcome, {userName || "Admin"} 👑
            </p>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="max-w-[1200px] mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Users" value={userCount} />
        <StatCard title="Courses" value={courseCount} />
        <StatCard title="Quizzes" value={quizCount} />
        <StatCard title="Topics" value={topicCount} />
      </div>

      {/* ACTION BUTTONS */}
      <div className="max-w-[1200px] mx-auto px-4 pb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <AdminButton title="Manage Users" onClick={() => router.push("/admin/users")} />
        <AdminButton title="Manage Courses" onClick={() => router.push("/admin/courses")} />
        <AdminButton title="Manage Topics" onClick={() => router.push("/admin/topics")} />
        <AdminButton title="Manage Quizzes" onClick={() => router.push("/admin/quizzes")} />
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 text-center">
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
    </div>
  );
}

function AdminButton({ title, onClick }: { title: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg transition"
    >
      {title}
    </button>
  );
}
