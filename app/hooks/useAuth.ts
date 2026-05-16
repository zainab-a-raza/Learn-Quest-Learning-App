"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user;

      setUser(currentUser);

      if (!currentUser) return;

      const { data: userData } = await supabase
        .from("users")
        .select("role")
        .eq("id", currentUser.id)
        .single();

      setRole(userData?.role || null);
    }

    load();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      load(); // 🔥 auto refresh on login/logout
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return { user, role };
}