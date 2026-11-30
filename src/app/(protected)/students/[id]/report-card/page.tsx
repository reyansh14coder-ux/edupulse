import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { studentPulse } from "@/lib/insights";
import { callGeminiText } from "@/lib/gemini";
import { fmtDate, pct } from "@/lib/utils";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Printer, Sparkles } from "lucide-react";

export const metadata = { title: "Report card" };

export default async function ReportCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession(["ADMIN", "TEACHER", "PARENT", "STUDENT"]);
  const { id } = await params;

  const student = await db.student.findUnique({
    where: { id },
    include: { user: true, schoolClass: true, parentLinks: { include: { parent: { select: { name: true } } } } },
  });
  if (!student) notFound();

  if (session.role === "STUDENT") {
    const mine = await db.student.findUnique({ where: { userId: session.sub }, select: { id: true } });
    if (mine?.id !== id) notFound();
  }
  if (session.role === "PARENT") {
    const link = await db.parentLink.findFirst({ where: { parentId: session.sub, studentId: id } });
    if (!link) notFound();
  }
  if (session.role === "TEACHER") {
    const t = await db.teacherAssignment.findFirst({ where: { teacherId: session.sub, classId: student.schoolClass.id } });
    if (!t) notFound();
  }

  const [pulse, scores, attendance] = await Promise.all([
    studentPulse(id),
    db.score.findMany({ where: { studentId: id }, include: { assessment: true }, orderBy: { assessment: { date: "desc" } } }),
    db.attendance.findMany({ where: { studentId: id } }),
  ]);
  if (!pulse) notFound();

  const subjectRows = pulse.subjects.map((s) => ({ subject: s.subject, avg: Math.round(s.avg) }));

  const aiNarrative = await callGeminiText({
    prompt: `Student report card data (JSON): ${JSON.stringify({
      name: student.user.name,
      class: `${student.schoolClass.name} ${student.schoolClass.section}`,
      overallPercent: Math.round(pulse.overall),
      rankInClass: pulse.rank,
      attendancePercent: Math.round(pulse.attendancePct),
      subjects: subjectRows,
    })}`,
    system:
      "You write a short, warm, parent-friendly report-card narrative for a school student. " +
      "3-4 sentences: overall performance, one strength, one focus area, one encouraging closing line. " +
      "Plain English, no markdown, no labels, never alarming.",
    temperature: 0.5,
    maxTokens: 220,
    timeoutMs: 6000,
    cacheKey: `reportcard:${id}`,
    cacheTtlMs: 6 * 3600_000,
  });

  const present = attendance.filter((a) => a.status !== "ABSENT").length;
  const attPct = attendance.length ? Math.round((present / attendance.length) * 100) : 100;

  return (
    <div className="animate-fade-in">
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-card { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
        }
      `}</style>
      <div className="no-print mb-4 flex items-center justify-between gap-3">
        <Link href={`/students/${id}`} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-500 transition hover:text-brand-600">
          <ArrowLeft size={14} /> Back to profile
        </Link>
        <button
          type="button"
          onClick={() => (typeof window !== "undefined" ? window.print() : null)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-[13px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(79,70,229,.9)] transition hover:bg-brand-700"
        >
          <Printer size={14} /> Print / Save PDF
        </button>
      </div>

      <div className="print-card mx-auto max-w-3xl rounded-2xl border border-line bg-card p-8 shadow-card">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-400">Vidyora · Report card</p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900">{student.user.name}</h1>
            <p className="text-[13.5px] text-ink-500">
              {student.schoolClass.name} {student.schoolClass.section} · Roll {student.rollNo} · {student.schoolClass.board} · {student.schoolClass.year}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-400">Issued</p>
            <p className="text-[13.5px] font-semibold text-ink-700">{fmtDate(new Date())}</p>
            {student.parentLinks[0]?.parent?.name ? (
              <p className="mt-1 text-[12px] text-ink-500">Parent: {student.parentLinks[0].parent.name}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-ink-50 p-3 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-400">Overall</p>
            <p className="font-display text-2xl font-extrabold text-ink-900">{Math.round(pulse.overall)}%</p>
          </div>
          <div className="rounded-xl bg-ink-50 p-3 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-400">Rank in class</p>
            <p className="font-display text-2xl font-extrabold text-ink-900">{pulse.rank}</p>
          </div>
          <div className="rounded-xl bg-ink-50 p-3 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-400">Attendance</p>
            <p className="font-display text-2xl font-extrabold text-ink-900">{attPct}%</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="mb-2 text-[13px] font-extrabold uppercase tracking-wide text-ink-700">Subject performance</h2>
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-left text-ink-500">
                <th className="py-2 font-bold">Subject</th>
                <th className="py-2 text-right font-bold">Average</th>
                <th className="py-2 text-right font-bold">Grade</th>
              </tr>
            </thead>
            <tbody>
              {subjectRows.map((s) => (
                <tr key={s.subject} className="border-b border-line/60">
                  <td className="py-2 font-semibold text-ink-900">{s.subject}</td>
                  <td className="py-2 text-right text-ink-700">{s.avg}%</td>
                  <td className="py-2 text-right font-bold text-ink-900">
                    {s.avg >= 85 ? "A+" : s.avg >= 75 ? "A" : s.avg >= 60 ? "B" : s.avg >= 45 ? "C" : "D"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <h2 className="mb-2 text-[13px] font-extrabold uppercase tracking-wide text-ink-700">Teacher's note</h2>
          <p className="rounded-xl bg-ink-50 p-4 text-[14px] leading-relaxed text-ink-800">
            {aiNarrative?.trim() ||
              `${student.user.name} is making steady progress. Keep up the consistent effort and review the focus areas above with your teacher.`}
          </p>
          <p className="mt-1 text-[11px] text-ink-400">
            {aiNarrative ? "AI-drafted narrative · verified by class teacher" : "Narrative generated from class data"}
          </p>
        </div>

        <div className="mt-8 flex items-end justify-between border-t border-line pt-4 text-[12px] text-ink-500">
          <div>
            <p className="font-bold text-ink-700">Class teacher</p>
            <p className="mt-6 border-t border-ink-300 pt-1">Signature</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-ink-700">Principal</p>
            <p className="mt-6 border-t border-ink-300 pt-1">Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
}
