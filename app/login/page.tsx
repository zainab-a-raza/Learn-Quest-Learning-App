"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);
    setError("");

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError || !data.user) {
      setError(loginError?.message || "Login failed");
      setLoading(false);
      return;
    }

    /**
     * 🔥 CRITICAL FIX
     * Ensures cookies/session are written BEFORE redirect
     * so middleware sees correct auth instantly
     */
    await supabase.auth.getSession();

    // Get role safely
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    const role = profile?.role ?? "student";

    setLoading(false);

    /**
     * 🔥 IMPORTANT FIX
     * use full reload instead of router.push
     * fixes middleware timing + dashboard delay bug
     */
    window.location.href =
      role === "admin" ? "/admin" : "/dashboard";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4">
      
      {/* 🔥 WIDER CONTAINER */}
      <div className="w-full max-w-[90vw]">
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden">
          
          <div className="flex flex-col md:flex-row min-h-[600px]">

            {/* LEFT SIDE */}
            <div className="md:w-1/2 bg-gradient-to-br from-blue-900 via-indigo-900 to-gray-900 p-10 flex flex-col justify-center">
              
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  Welcome Back 👋
                </h2>

                <p className="text-gray-300 mb-6">
                  Continue your learning journey and track your progress.
                </p>

                <div className="flex justify-center mt-6">
                  <img
                    src="https://lolowxdmtfzceuilcbxu.supabase.co/storage/v1/object/public/course_images/dsfinal.png"
                    alt="Login Illustration"
                    className="w-3/4 max-w-sm h-auto opacity-90"
                  />
                </div>
              </div>

            </div>

            {/* RIGHT SIDE */}
            <div className="md:w-1/2 flex items-center justify-center p-10 bg-gray-800">
              
              <div className="w-full max-w-md">

                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-white">
                    Log In
                  </h1>
                  <p className="text-gray-400 text-sm mt-2">
                    Enter your credentials to continue
                  </p>
                </div>

                {/* ERROR */}
                {error && (
                  <div className="mb-6 p-3 bg-red-900/40 border border-red-500/30 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                <div className="space-y-5">

                  {/* EMAIL */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                    />
                  </div>

                  {/* PASSWORD */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleLogin();
                      }}
                    />
                  </div>

                  {/* BUTTON */}
                  <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? "Logging in..." : "Sign In"}
                  </button>
                </div>

                {/* SIGNUP */}
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <p className="text-center text-sm text-gray-400">
                    Don't have an account?{" "}
                    <a
                      href="/signup"
                      className="text-blue-400 hover:text-blue-500 font-semibold"
                    >
                      Sign up
                    </a>
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}