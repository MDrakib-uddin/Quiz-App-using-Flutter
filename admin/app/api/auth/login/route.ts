import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signStudentToken } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const identifier = body?.identifier?.trim();
  const password = body?.password;

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Email/phone and password are required" },
      { status: 400 }
    );
  }

  const normalized = identifier.toLowerCase();
  const student = await prisma.student.findFirst({
    where: {
      OR: [{ email: normalized }, { phone: identifier }],
    },
  });

  if (!student || !(await bcrypt.compare(password, student.passwordHash))) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  const token = await signStudentToken(student.id);
  return NextResponse.json({
    token,
    student: { id: student.id, name: student.name, email: student.email, phone: student.phone },
  });
}
