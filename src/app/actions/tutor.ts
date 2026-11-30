"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { callGeminiText } from "@/lib/gemini";
import { studentPulse } from "@/lib/insights";

export async function askTutorAction(studentId: string, formData: FormData) {
  const session = await requireSession(["STUDENT"]);
  const student = await db.student.findUnique({
    where: { id: studentId },
    include: { user: true, schoolClass: true },
  });
  if (!student || student.userId !== session.sub) throw new Error("Not allowed");

  const q = String(formData.get("question") ?? "").trim().slice(0, 500);
  if (!q) return;

  await db.tutorMessage.create({
    data: { studentId, role: "user", body: q },
  });

  let pulseSummary = "";
  try {
    const p = await studentPulse(studentId);
    if (p) {
      pulseSummary = `Overall average ${Math.round(p.overall)}%, attendance ${Math.round(p.attendancePct)}%. Weak subjects: ${p.subjects
        .filter((s) => s.avg < 60)
        .map((s) => s.subject)
        .slice(0, 3)
        .join(", ") || "none"}.`;
    }
  } catch {
    pulseSummary = "";
  }

  const system =
    "You are Vidyora's AI study buddy for a school student. " +
    "Answer the student's doubt clearly, warmly, in 4-8 sentences. " +
    "Use simple language, give a worked example when helpful, and end with one encouraging tip. " +
    "Do not make up facts; if unsure, say so and suggest asking the teacher. " +
    "Reply in plain text, no markdown headers.";

  const prompt = `Student: ${student.user.name}, ${student.schoolClass.name} ${student.schoolClass.section}.
${pulseSummary}
Question: ${q}`;

  const answer = await callGeminiText({
    prompt,
    system,
    temperature: 0.5,
    maxTokens: 400,
    timeoutMs: 8000,
  });

  const reply =
    answer?.trim() ||
    "I could not reach the AI right now. Please try again in a moment, or ask your teacher — your question is a good one.";

  await db.tutorMessage.create({
    data: { studentId, role: "assistant", body: reply },
  });

  revalidatePath("/student/buddy");
}

export async function clearTutorAction(studentId: string) {
  const session = await requireSession(["STUDENT"]);
  const student = await db.student.findUnique({ where: { id: studentId } });
  if (!student || student.userId !== session.sub) throw new Error("Not allowed");
  await db.tutorMessage.deleteMany({ where: { studentId } });
  revalidatePath("/student/buddy");
}
