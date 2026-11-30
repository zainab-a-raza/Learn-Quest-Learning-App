"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function syncAuth() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user ?? null;

      if (!active) return;
      setUser(currentUser);

      if (!currentUser) {
        setRole(null);
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (!active) return;
      setRole(profile?.role ?? "student");
      setLoading(false);
    }

    syncAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncAuth();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setRole(null);
    router.push("/");
  }

  const initials = user?.email?.charAt(0)?.toUpperCase() || "U";

  return (
    <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10 bg-[#0D0F1A] text-white">
      {/* LOGO */}
      <Link href="/" className="font-bold text-lg">
        ⚡ Learning<span className="text-yellow-400">Quest</span>
      </Link>

      {/* LINKS */}
      <div className="flex gap-6 text-sm text-white/70 items-center">
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>

        {role !== "admin" && (
          <Link href="/courses">Courses</Link>
        )}

        {user && role === "student" && (
          <Link href="/dashboard">Dashboard</Link>
        )}

        {user && role === "admin" && (
          <Link href="/admin">Admin</Link>
        )}
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-4">
        {loading ? (
          <div className="text-white/50 text-sm">...</div>
        ) : user ? (
          <>
            <div
              onClick={() =>
                router.push(role === "admin" ? "/admin" : "/dashboard")
              }
              className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center font-bold cursor-pointer"
            >
              {initials}
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-white/20 rounded-lg text-sm hover:bg-white/10"
            >
              Logout
            </button>
          </>
        ) : (
          <Link href="/login">
            <button className="px-4 py-2 border border-white/20 rounded-lg text-sm hover:bg-white/10">
              Log in
            </button>
          </Link>
        )}
      </div>
    </nav>
  );
}
