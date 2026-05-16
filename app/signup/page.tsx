"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Signup() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError || !data.user) {
      setError(authError?.message || "Signup failed");
      setLoading(false);
      return;
    }

    const { error: dbError } = await supabase.from("users").insert({
      id: data.user.id,
      name,
      email,
      role: "student",
    });

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    alert("Account created successfully!");
    router.push("/login");

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4">
      
      {/* WIDER CONTAINER */}
      <div className="w-full max-w-[95vw]">
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden">

          <div className="flex flex-col md:flex-row min-h-[75vh]">

            {/* LEFT SIDE */}
            <div className="md:w-1/2 bg-gradient-to-br from-indigo-900 via-blue-900 to-gray-900 flex items-center justify-center p-10">
              <div className="text-center">

                <h2 className="text-3xl font-bold text-white mb-4">
                  Join Our Platform 🚀
                </h2>

                <p className="text-gray-300 mb-6">
                  Start learning, track progress, and build skills step by step.
                </p>

                <img
                  src="https://lolowxdmtfzceuilcbxu.supabase.co/storage/v1/object/public/course_images/dsfinal.png"
                  alt="signup"
                  className="w-3/4 max-w-sm mx-auto opacity-90"
                />
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="md:w-1/2 flex items-center justify-center p-10">

              <div className="w-full max-w-md">

                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-white">
                    Create Account
                  </h1>
                  <p className="text-gray-400 text-sm mt-2">
                    Start your learning journey today
                  </p>
                </div>

                {/* ERROR */}
                {error && (
                  <div className="mb-6 p-3 bg-red-900/40 border border-red-500/30 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                <div className="space-y-5">

                  {/* NAME */}
                  <input
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />

                  {/* EMAIL */}
                  <input
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  {/* PASSWORD */}
                  <input
                    type="password"
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  {/* CONFIRM PASSWORD */}
                  <input
                    type="password"
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSignup();
                    }}
                  />

                  {/* BUTTON */}
                  <button
                    onClick={handleSignup}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
                  >
                    {loading ? "Creating account..." : "Sign Up"}
                  </button>
                </div>

                {/* LOGIN LINK */}
                <p className="text-center text-sm text-gray-400 mt-6">
                  Already have an account?{" "}
                  <a href="/login" className="text-blue-400 hover:text-blue-500 font-semibold">
                    Login
                  </a>
                </p>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}