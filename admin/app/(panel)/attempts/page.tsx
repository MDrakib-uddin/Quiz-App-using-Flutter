import { prisma } from "@/lib/prisma";
import { Trophy } from "lucide-react";

export default async function AttemptsPage() {
  const attempts = await prisma.attempt.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { student: true, subject: true },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Attempts</h1>
        <p className="text-sm text-slate-500">
          All student quiz submissions
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3">Score</th>
              <th className="px-6 py-3">Result</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => {
              const pct = Math.round((a.score / a.total) * 100);
              return (
                <tr
                  key={a.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-600">
                        {a.student.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900">
                        {a.student.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{a.subject.name}</td>
                  <td className="px-6 py-3 font-semibold text-slate-900">
                    {a.score}/{a.total}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        pct >= 80
                          ? "bg-emerald-100 text-emerald-700"
                          : pct >= 50
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      <Trophy className="h-3 w-3" />
                      {pct}%
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-500">
                    {a.createdAt.toLocaleString("en-BD")}
                  </td>
                </tr>
              );
            })}
            {attempts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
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
