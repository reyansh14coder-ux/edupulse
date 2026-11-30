import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { askTutorAction, clearTutorAction } from "@/app/actions/tutor";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  inputCls,
} from "@/components/ui";
import { Bot, Send, Sparkles, Trash2 } from "lucide-react";

export const metadata = { title: "AI study buddy" };

export default async function StudentBuddyPage() {
  const session = await requireSession(["STUDENT"]);
  const student = await db.student.findUnique({
    where: { userId: session.sub },
    include: { schoolClass: true },
  });
  if (!student) return null;

  const messages = await db.tutorMessage.findMany({
    where: { studentId: student.id },
    orderBy: { createdAt: "asc" },
    take: 60,
  });

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="AI study buddy"
        sub="Ask any doubt — get a clear explanation, an example, and a tip."
        action={
          messages.length ? (
            <form action={clearTutorAction.bind(null, student.id)}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-4 py-2 text-[13px] font-bold text-ink-700 transition hover:bg-ink-50"
              >
                <Trash2 size={14} /> Clear chat
              </button>
            </form>
          ) : null
        }
      />

      <Card className="mb-4">
        <div className="space-y-3 max-h-[60vh] overflow-y-auto p-2">
          {messages.length === 0 ? (
            <EmptyState
              icon={<Sparkles size={20} />}
              title="Hi! I'm your study buddy"
              hint="Ask me a doubt from any subject. I'll explain it simply and give you an example."
            />
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl bg-brand-600 px-4 py-2.5 text-[14px] leading-relaxed text-white"
                    : "mr-auto max-w-[85%] rounded-2xl bg-ink-50 px-4 py-2.5 text-[14px] leading-relaxed text-ink-900"
                }
              >
                {m.role === "assistant" ? (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-600">
                    <Bot size={12} /> Buddy
                  </div>
                ) : null}
                <p className="whitespace-pre-wrap">{m.body}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <form action={askTutorAction.bind(null, student.id)} className="flex gap-2">
          <input
            name="question"
            required
            placeholder="Type your doubt… e.g. Why does (a+b)^2 = a^2 + 2ab + b^2?"
            className={inputCls}
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(79,70,229,.9)] transition hover:bg-brand-700"
          >
            <Send size={14} /> Ask
          </button>
        </form>
        <p className="mt-2 text-[11.5px] text-ink-400">
          Powered by Vidyora AI. Answers are coaching, not official school answers — verify with your teacher.
        </p>
      </Card>
    </div>
  );
}
