"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signAdminToken } from "@/lib/auth";

export async function loginAdmin(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    redirect("/login?error=1");
  }

  const token = await signAdminToken();
  const store = await cookies();
  store.set("admin_token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/dashboard");
}

export async function logoutAdmin() {
  const store = await cookies();
  store.delete("admin_token");
  redirect("/login");
}

export async function createSubject(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.subject.upsert({
    where: { name },
    update: {},
    create: { name },
  });
  revalidatePath("/subjects");
  revalidatePath("/dashboard");
}

export async function deleteSubject(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await prisma.subject.delete({ where: { id } });
  revalidatePath("/subjects");
  revalidatePath("/dashboard");
}

export async function createQuestion(formData: FormData) {
  const subjectId = String(formData.get("subjectId") ?? "");
  const text = String(formData.get("text") ?? "").trim();
  const options = [0, 1, 2, 3].map((i) =>
    String(formData.get(`option${i}`) ?? "").trim()
  );
  const correctIndex = Number(formData.get("correctIndex") ?? 0);

  if (!subjectId || !text || options.some((o) => !o)) return;

  const max = await prisma.question.aggregate({
    where: { subjectId },
    _max: { order: true },
  });

  await prisma.question.create({
    data: {
      subjectId,
      text,
      options,
      correctIndex,
      order: (max._max.order ?? -1) + 1,
    },
  });
  revalidatePath("/questions");
  revalidatePath("/dashboard");
}

export async function deleteQuestion(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await prisma.question.delete({ where: { id } });
  revalidatePath("/questions");
  revalidatePath("/dashboard");
}
