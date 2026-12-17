import { NextResponse } from "next/server";
import { getStudentFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const studentId = await getStudentFromRequest(req);
  if (!studentId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  const questions = await prisma.question.findMany({
    where: { subjectId: id },
    orderBy: { order: "asc" },
  });

  if (questions.length === 0) {
    return NextResponse.json(
      { error: "No questions in this subject" },
      { status: 404 }
    );
  }

  // Questions are returned in random order with options in original order.
  // correctIndex is never sent; the client shuffles option display itself
  // and submits answers as original option indices.
  return NextResponse.json({
    questions: shuffle(questions).map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options as string[],
    })),
  });
}
