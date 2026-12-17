import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createQuestion, deleteQuestion } from "../actions";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject: subjectId } = await searchParams;

  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { questions: true } } },
  });
  const selected = subjects.find((s) => s.id === subjectId) ?? subjects[0];

  const questions = selected
    ? await prisma.question.findMany({
        where: { subjectId: selected.id },
        orderBy: { order: "asc" },
      })
    : [];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Questions</h1>
        <p className="text-sm text-slate-500">
          Add and manage questions per subject
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {subjects.map((s) => (
          <Link
            key={s.id}
            href={`/questions?subject=${s.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              selected?.id === s.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {s.name} ({s._count.questions})
          </Link>
        ))}
        {subjects.length === 0 && (
          <p className="text-slate-500">
            No subjects yet.{" "}
            <Link href="/subjects" className="text-indigo-600 underline">
              Create one first
            </Link>
            .
          </p>
        )}
      </div>

      {selected && (
        <>
          <form
            action={createQuestion}
            className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <input type="hidden" name="subjectId" value={selected.id} />
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Question
              </label>
              <input
                name="text"
                placeholder="Enter your question..."
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Option {i + 1}
                  </label>
                  <input
                    name={`option${i}`}
                    placeholder={`Option ${i + 1}`}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    required
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Correct Answer
                </label>
                <select
                  name="correctIndex"
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                  defaultValue={0}
                >
                  {[0, 1, 2, 3].map((i) => (
                    <option key={i} value={i}>
                      Option {i + 1}
                    </option>
                  ))}
                </select>
              </div>
              <button className="ml-auto mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700">
                <Plus className="h-4 w-4" />
                Add Question
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const opts = q.options as string[];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">
                        <span className="mr-2 text-slate-400">{idx + 1}.</span>
                        {q.text}
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {opts.map((o, i) => (
                          <div
                            key={i}
                            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${
                              i === q.correctIndex
                                ? "bg-emerald-50 font-medium text-emerald-700"
                                : "bg-slate-50 text-slate-600"
                            }`}
                          >
                            {i === q.correctIndex ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                            ) : (
                              <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" />
                            )}
                            {o}
                          </div>
                        ))}
                      </div>
                    </div>
                    <form action={deleteQuestion} className="shrink-0">
                      <input type="hidden" name="id" value={q.id} />
                      <button className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
            {questions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
                No questions in this subject yet.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
