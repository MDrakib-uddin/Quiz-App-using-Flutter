import { NextResponse } from "next/server";
import { getStudentFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const studentId = await getStudentFromRequest(req);
  if (!studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const subjectId = body?.subjectId;
  const answers = body?.answers; // [{ questionId, selectedIndex }]

  if (!subjectId || !Array.isArray(answers)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const questions = await prisma.question.findMany({
    where: { subjectId },
  });
  if (questions.length === 0) {
    return NextResponse.json(
      { error: "No questions in this subject" },
      { status: 404 }
    );
  }

  const byId = new Map(questions.map((q) => [q.id, q]));
  let score = 0;
  const graded = answers.map((a: { questionId: string; selectedIndex: number }) => {
    const q = byId.get(a.questionId);
    const correct = !!q && a.selectedIndex === q.correctIndex;
    if (correct) score++;
    return {
      questionId: a.questionId,
      selectedIndex: a.selectedIndex,
      correctIndex: q?.correctIndex ?? -1,
      correct,
    };
  });

  await prisma.attempt.create({
    data: {
      studentId,
      subjectId,
      score,
      total: questions.length,
      answers: graded,
    },
  });

  return NextResponse.json({
    score,
    total: questions.length,
    results: graded,
  });
}
