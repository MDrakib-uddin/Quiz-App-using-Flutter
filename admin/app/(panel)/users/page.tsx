import { prisma } from "@/lib/prisma";
import { Users, Mail, Phone, CalendarDays, ClipboardList } from "lucide-react";

export default async function UsersPage() {
  const students = await prisma.student.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { attempts: true } },
      attempts: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { subject: true },
      },
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-sm text-slate-500">
          Registered students and their activity
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Contact</th>
              <th className="px-6 py-3">Joined</th>
              <th className="px-6 py-3">Attempts</th>
              <th className="px-6 py-3">Last Quiz</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const last = s.attempts[0];
              return (
                <tr
                  key={s.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                        {s.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900">
                        {s.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="space-y-1 text-slate-600">
                      {s.email && (
                        <div className="flex items-center gap-1.5 text-xs">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {s.email}
                        </div>
                      )}
                      {s.phone && (
                        <div className="flex items-center gap-1.5 text-xs">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {s.phone}
                        </div>
                      )}
                      {!s.email && !s.phone && (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CalendarDays className="h-4 w-4 text-slate-400" />
                      {s.createdAt.toLocaleDateString("en-BD")}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      <ClipboardList className="h-3.5 w-3.5" />
                      {s._count.attempts}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {last ? (
                      <span>
                        {last.subject.name}
                        <span className="ml-1 text-xs text-slate-400">
                          ({last.score}/{last.total})
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        No quiz yet
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center">
                  <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  <span className="text-slate-400">
                    No students registered yet.
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
