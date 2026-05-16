"use client";

import React from "react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center px-6 py-12">

      <div className="w-full max-w-4xl">

        {/* CARD */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-10">

          {/* HEADER */}
          <h1 className="text-4xl font-bold mb-4 text-center">
            About This Platform
          </h1>

          <p className="text-gray-400 text-center mb-10">
            A simple learning system designed to make education interactive, structured, and progress-driven.
          </p>

          {/* SECTION 1 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 text-blue-400">
              🎯 Our Goal
            </h2>

            <p className="text-gray-300 leading-relaxed">
              This platform helps students learn step-by-step through structured courses,
              quizzes, and progress tracking. Each lesson builds on the previous one,
              ensuring consistent improvement and engagement.
            </p>
          </div>

          {/* SECTION 2 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 text-green-400">
              📚 How It Works
            </h2>

            <ul className="list-disc list-inside text-gray-300 space-y-2">
              <li>Learn from structured subtopics</li>
              <li>Take quizzes after each lesson</li>
              <li>Track progress automatically</li>
              <li>Compete on the leaderboard</li>
            </ul>
          </div>

          {/* SECTION 3 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 text-purple-400">
              ⚡ Features
            </h2>

            <div className="grid md:grid-cols-2 gap-4 text-gray-300">
              <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg">
                📈 Progress tracking per course
              </div>

              <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg">
                🧠 Interactive quizzes
              </div>

              <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg">
                🏆 Leaderboard system
              </div>

              <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg">
                🎯 Step-by-step learning flow
              </div>
            </div>
          </div>

          

        </div>
      </div>
    </div>
  );
}