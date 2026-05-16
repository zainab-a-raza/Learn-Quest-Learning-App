"use client";
import Link from "next/link";

const COURSES = [
  {
    id: 1,
    icon: "🗄️",
    title: "Structured Query Language",
    lessons: 41,
    progress: 62,
    current: 26,
    tag: "Enrolled",
  },
  {
    id: 2,
    icon: "💻",
    title: "Programming Fundamentals",
    lessons: 38,
    progress: 30,
    current: 11,
    tag: "In progress",
  },
  {
    id: 3,
    icon: "🐍",
    title: "Object oriented",
    lessons: 52,
    progress: 0,
    current: 0,
    tag: "New",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0D0F1A] text-white">

      {/* HERO */}
      <section className="grid md:grid-cols-2 gap-12 px-12 lg:px-20 py-20 items-center">

        {/* LEFT */}
        <div>
          <h1 className="text-5xl font-extrabold leading-tight mb-8">
            Level up your <br />
            <span className="text-teal-400">coding skills</span> <br />
            like a <span className="text-yellow-400">quest</span>
          </h1>

          <p className="text-white/60 text-sm mb-8 max-w-md">
            Bite-sized lessons, real challenges, instant feedback. Browse courses,
            attempt quizzes, and track your journey to mastery.
          </p>

          <Link href="/courses">
            <button className="px-6 py-3 bg-purple-600 rounded-lg text-sm">
              Browse Courses
            </button>
          </Link>

          {/* STATS */}
          <div className="flex gap-12 mt-12 border-t border-white/10 pt-8 text-sm">
            <div>
              <div className="text-xl font-bold">12+</div>
              <div className="text-white/50">Courses</div>
            </div>
            <div>
              <div className="text-xl font-bold">200+</div>
              <div className="text-white/50">Lessons</div>
            </div>
            <div>
              <div className="text-xl font-bold">500+</div>
              <div className="text-white/50">Students</div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          {COURSES.map((c) => (
            <div
              key={c.id}
              className="bg-[#131629] border border-white/10 rounded-xl p-5"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex gap-3 items-center">
                  <span className="text-lg">{c.icon}</span>
                  <div>
                    <div className="text-sm font-medium">{c.title}</div>
                    <div className="text-xs text-white/50">
                      {c.lessons} lessons
                    </div>
                  </div>
                </div>

                <span className="text-xs text-teal-400">{c.tag}</span>
              </div>

              <div className="w-full h-1.5 bg-white/10 rounded">
                <div
                  className="h-1.5 bg-purple-500 rounded"
                  style={{ width: `${c.progress}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-white/50 mt-3">
                <span>{c.progress}% complete</span>
                <span>
                  Lesson {c.current} of {c.lessons}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-12 lg:px-20 pb-20">
        <h2 className="text-2xl font-bold mb-3">
          Everything you need to learn
        </h2>
        <p className="text-white/50 text-sm mb-8">
          Browse, enroll, quiz — all in one place
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Structured courses",
              desc: "Curated lessons with real-world context.",
            },
            {
              title: "Instant quizzes",
              desc: "Test your knowledge instantly.",
            },
            {
              title: "Progress tracking",
              desc: "Track your growth and leaderboard rank.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-[#131629] border border-white/10 rounded-xl p-6 hover:-translate-y-1 transition"
            >
              <div className="font-medium mb-3">{f.title}</div>
              <p className="text-sm text-white/50">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}