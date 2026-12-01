"use client";

import { useActionState, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Loader2,
  Users,
} from "lucide-react";
import { signupAction, type SignupState } from "@/app/actions/signup";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";

type Role = "STUDENT" | "PARENT" | "TEACHER";

const ROLES: { role: Role; label: string; icon: React.ReactNode; hint: string }[] = [
  {
    role: "STUDENT",
    label: "Student",
    icon: <GraduationCap size={16} />,
    hint: "Join your class",
  },
  {
    role: "PARENT",
    label: "Parent",
    icon: <Users size={16} />,
    hint: "Link your child",
  },
  {
    role: "TEACHER",
    label: "Teacher",
    icon: <BookOpen size={16} />,
    hint: "Join the staff",
  },
];

export function SignupForm({
  classes,
  inviteRequired,
}: {
  classes: { id: string; name: string; section: string; year: string }[];
  inviteRequired: boolean;
}) {
  const [state, formAction, pending] = useActionState<SignupState, FormData>(
    signupAction,
    null
  );
  const [role, setRole] = useState<Role>("STUDENT");

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <input type="hidden" name="role" value={role} />

      <div>
        <span className={labelCls}>I am a</span>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => setRole(r.role)}
              aria-pressed={role === r.role}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-[12.5px] font-bold transition",
                role === r.role
                  ? "border-brand-400 bg-brand-50 text-brand-700 ring-4 ring-brand-500/10"
                  : "border-line bg-card text-ink-600 hover:border-brand-200"
              )}
            >
              <span className={role === r.role ? "text-brand-600" : "text-ink-400"}>
                {r.icon}
              </span>
              {r.label}
              <span className="text-[10.5px] font-semibold text-ink-400">
                {r.hint}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="name" className={labelCls}>
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          placeholder="Aarav Patel"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="email" className={labelCls}>
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@school.edu.in"
          className={inputCls}
        />
      </div>

      {role === "STUDENT" && (
        <div>
          <label htmlFor="classId" className={labelCls}>
            Class
          </label>
          <select
            id="classId"
            name="classId"
            required
            defaultValue=""
            className={inputCls}
          >
            <option value="" disabled>
              Select your class
            </option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.section} · {c.year}
              </option>
            ))}
          </select>
        </div>
      )}

      {role === "PARENT" && (
        <div>
          <label htmlFor="admissionNo" className={labelCls}>
            Child&apos;s admission number
          </label>
          <input
            id="admissionNo"
            name="admissionNo"
            type="text"
            required
            placeholder="ADM-2026-123456"
            className={inputCls}
          />
          <p className="mt-1.5 text-[12px] text-ink-400">
            Your child can find it on their student profile, or ask the school
            office.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="password" className={labelCls}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          placeholder="At least 8 characters"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="confirm" className={labelCls}>
          Confirm password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          placeholder="Repeat your password"
          className={inputCls}
        />
      </div>

      {inviteRequired && (
        <div>
          <label htmlFor="code" className={labelCls}>
            School signup code
          </label>
          <input
            id="code"
            name="code"
            type="text"
            required
            placeholder="Ask your school admin"
            className={inputCls}
          />
        </div>
      )}

      {state?.error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 px-3.5 py-3 text-[13.5px] font-bold text-rose-600 ring-1 ring-rose-600/20"
        >
          {state.error}
        </p>
      )}

      {state?.message && (
        <p
          role="status"
          className="rounded-xl bg-mint-50 px-3.5 py-3 text-[13.5px] font-bold text-mint-600 ring-1 ring-mint-600/20"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={cn(btnPrimary, "w-full py-3")}
      >
        {pending ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Creating account…
          </>
        ) : (
          <>
            Create account <ArrowRight size={16} />
          </>
        )}
      </button>

      <p className="text-center text-[11.5px] leading-relaxed text-ink-400">
        Your account is created in this school&apos;s workspace. Student and
        parent accounts are linked to real class and admission records.
      </p>
    </form>
  );
}
