import { prisma } from "@/lib/prisma";
import {
  Users,
  BookOpen,
  HelpCircle,
  ClipboardList,
  TrendingUp,
} from "lucide-react";

export default async function DashboardPage() {
  const [students, subjects, questions, attempts] = await Promise.all([
    prisma.student.count(),
    prisma.subject.count(),
    prisma.question.count(),
    prisma.attempt.count(),
  ]);

  const recentAttempts = await prisma.attempt.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { student: true, subject: true },
  });

  const avgScore = attempts
    ? await prisma.attempt.aggregate({
        _avg: { score: true },
      })
    : null;

  const cards = [
    {
      label: "Students",
      value: students,
      icon: Users,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "Subjects",
      value: subjects,
      icon: BookOpen,
      gradient: "from-emerald-500 to-emerald-600",
    },
    {
      label: "Questions",
      value: questions,
      icon: HelpCircle,
      gradient: "from-amber-500 to-orange-500",
    },
    {
      label: "Attempts",
      value: attempts,
      icon: ClipboardList,
      gradient: "from-violet-500 to-purple-600",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Overview of your quiz platform
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, gradient }) => (
          <div
            key={label}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className={`h-1.5 bg-gradient-to-r ${gradient}`} />
            <div className="flex items-center justify-between p-5">
              <div>
                <div className="text-sm font-medium text-slate-500">
                  {label}
                </div>
                <div className="mt-1 text-3xl font-bold text-slate-900">
                  {value}
                </div>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {avgScore && (
        <div className="mb-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm text-slate-500">Average score per attempt</div>
            <div className="font-semibold text-slate-900">
              {avgScore._avg.score?.toFixed(1)} / {questions}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">Recent Attempts</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3">Score</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentAttempts.map((a) => {
              const pct = Math.round((a.score / a.total) * 100);
              return (
                <tr
                  key={a.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                        {a.student.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900">
                        {a.student.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{a.subject.name}</td>
                  <td className="px-6 py-3">
                    <span className="font-semibold text-slate-900">
                      {a.score}/{a.total}
                    </span>
                    <span
                      className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${
                        pct >= 80
                          ? "bg-emerald-100 text-emerald-700"
                          : pct >= 50
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {pct}%
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-500">
                    {a.createdAt.toLocaleString("en-BD")}
                  </td>
                </tr>
              );
            })}
            {recentAttempts.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  No attempts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
