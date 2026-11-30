"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type LeaderboardRow = {
  user_id: string;
  name: string;
  total_score: number | string;
  rank: number | string;
};

export default function LeaderboardPage() {
  const params = useParams();
  const courseId = Number(params?.courseId);
  const isInvalidCourse = !courseId || isNaN(courseId);

  const [data, setData] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(!isInvalidCourse);
  const [error, setError] = useState<string | null>(
    isInvalidCourse ? "Invalid course ID" : null
  );

  useEffect(() => {
    if (isInvalidCourse) return;

    async function fetchLeaderboard() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/leaderboard/${courseId}`);
        const json = await res.json();

        if (!res.ok) {
          console.error("Leaderboard API error:", json);
          setError(json?.error || "Failed to load leaderboard");
          setLoading(false);
          return;
        }

        setData(Array.isArray(json) ? json : []);
      } catch (err) {
        console.error(err);
        setError("Network error");
      }

      setLoading(false);
    }

    fetchLeaderboard();
  }, [courseId, isInvalidCourse]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        Loading leaderboard...
      </div>
    );
  }

  // error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">
          Leaderboard
        </h1>

        <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
          <table className="w-full">
            <thead className="bg-gray-900">
              <tr>
                <th className="p-4 text-left">Rank</th>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Score</th>
              </tr>
            </thead>

            <tbody>
              {data.map((u) => (
                <tr key={u.user_id} className="border-t border-gray-700">
                  <td className="p-4">#{u.rank}</td>
                  <td className="p-4">{u.name}</td>
                  <td className="p-4 text-green-400">
                    {u.total_score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
