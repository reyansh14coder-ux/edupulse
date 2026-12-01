import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  HeartHandshake,
  Newspaper,
} from "lucide-react";
import { getSession, homeFor } from "@/lib/auth";
import { db } from "@/lib/db";
import { Logo, Wordmark } from "@/components/logo";
import { SignupForm } from "./signup-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a Vidyora account as a student, parent or teacher. Students join their class instantly; parents link their child's records with an admission number.",
  alternates: { canonical: "/signup" },
};

export default async function SignupPage() {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));

  const classes = await db.schoolClass.findMany({
    orderBy: [{ name: "asc" }, { section: "asc" }],
    select: { id: true, name: true, section: true, year: true },
  });

  const inviteRequired = Boolean(process.env.SIGNUP_CODE?.trim());
  const ephemeral =
    Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) &&
    !process.env.NETLIFY_DB_URL;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(79,70,229,.85),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,.7),transparent_50%),radial-gradient(ellipse_at_center,rgba(245,158,11,.22),transparent_55%)]" />
        <div className="grid-pattern absolute inset-0 opacity-40" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-lg font-extrabold text-white">
              Vidyora
            </span>
          </Link>

          <div className="max-w-md animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-bold text-white/90">
              <HeartHandshake size={13} /> One account, every stakeholder
            </span>
            <h1 className="mt-6 font-display text-[40px] font-extrabold leading-[1.06] tracking-tight text-white">
              Start your school
              <br />
              <span className="text-accent-400">progress account.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-white/70">
              Students, parents and teachers join the same school workspace.
              Attendance, marks, homework and AI guidance stay connected to the
              right person — automatically.
            </p>
            <div className="mt-8 grid gap-3">
              {[
                ["Attendance", "Attendance captured in seconds", <CalendarCheck key="a" size={16} />],
                ["Insights", "Insights that flag who needs support", <BarChart3 key="b" size={16} />],
                ["Reports", "Weekly parent updates, no meetings needed", <Newspaper key="c" size={16} />],
              ].map(([_, text, icon]) => (
                <div
                  key={String(text)}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-[14px] font-semibold text-white/85"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-accent-400">
                    {icon as React.ReactNode}
                  </span>
                  {text as string}
                </div>
              ))}
            </div>
          </div>

          <p className="text-[12.5px] text-white/45">
            Vidya Niketan Public School · student progress platform
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[440px] animate-fade-up">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Logo />
            <Wordmark tagline />
          </div>

          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-900">
            Create your account
          </h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Join your school workspace in under a minute.
          </p>

          {ephemeral && (
            <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-[12.5px] font-semibold text-amber-700 ring-1 ring-amber-600/20">
              This deployment is running on temporary storage. Accounts work
              immediately, but may reset when a new version is deployed. Connect
              a persistent database to keep them forever.
            </p>
          )}

          <SignupForm
            classes={classes}
            inviteRequired={inviteRequired}
          />

          <p className="mt-5 text-center text-[13px] text-ink-500">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
