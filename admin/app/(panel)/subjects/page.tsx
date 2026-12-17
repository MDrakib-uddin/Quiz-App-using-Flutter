import { prisma } from "@/lib/prisma";
import { createSubject, deleteSubject } from "../actions";
import { BookOpen, HelpCircle, ClipboardList, Plus, Trash2 } from "lucide-react";

export default async function SubjectsPage() {
  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { questions: true, attempts: true } } },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Subjects</h1>
        <p className="text-sm text-slate-500">
          Manage quiz subjects and their content
        </p>
      </div>

      <form
        action={createSubject}
        className="mb-8 flex max-w-xl gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
      >
        <input
          name="name"
          placeholder="New subject name (e.g. Bangladesh Affairs)"
          className="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700">
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {subjects.map((s) => (
          <div
            key={s.id}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <form action={deleteSubject}>
                <input type="hidden" name="id" value={s.id} />
                <button
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                  title="Delete subject"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
            <h3 className="font-semibold text-slate-900">{s.name}</h3>
            <div className="mt-3 flex gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4" />
                {s._count.questions} questions
              </span>
              <span className="flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4" />
                {s._count.attempts} attempts
              </span>
            </div>
          </div>
        ))}
        {subjects.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
            No subjects yet. Add one above.
          </div>
        )}
      </div>
    </div>
  );
}
