"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Megaphone,
  MessageCircleQuestion,
  MessageSquare,
  Newspaper,
  NotebookPen,
  School,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  UserRound,
  Wallet,
  GraduationCap,
  Library,
  IndianRupee,
} from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { Logo, Wordmark } from "@/components/logo";
import { logoutAction } from "@/app/actions/auth";

type Role = "ADMIN" | "TEACHER" | "PARENT" | "STUDENT";

const NAV: Record<Role, { href: string; label: string; icon: ReactNode }[]> = {
  ADMIN: [
    { href: "/admin", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { href: "/admin/students", label: "Students", icon: <GraduationCap size={18} /> },
    { href: "/admin/teachers", label: "Teachers", icon: <Users size={18} /> },
    { href: "/admin/users", label: "Accounts", icon: <UserRound size={18} /> },
    { href: "/admin/timetable", label: "Timetable", icon: <Calendar size={18} /> },
    { href: "/admin/fees", label: "Fees", icon: <IndianRupee size={18} /> },
    { href: "/admin/library", label: "Library", icon: <Library size={18} /> },
    { href: "/admin/events", label: "Events", icon: <CalendarDays size={18} /> },
    { href: "/admin/hr", label: "HRMS", icon: <Briefcase size={18} /> },
    { href: "/admin/finance", label: "Finance", icon: <Wallet size={18} /> },
    { href: "/admin/ops", label: "Operations", icon: <LayoutGrid size={18} /> },
    { href: "/notices", label: "Notices", icon: <Megaphone size={18} /> },
    { href: "/competitions", label: "Competitions", icon: <Trophy size={18} /> },
    { href: "/counseling", label: "Guidance sessions", icon: <HeartHandshake size={18} /> },
    { href: "/admin/audit", label: "Audit log", icon: <ShieldCheck size={18} /> },
  ],
  TEACHER: [
    { href: "/teacher", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { href: "/teacher/attendance", label: "Attendance", icon: <CalendarCheck size={18} /> },
    { href: "/teacher/marks", label: "Marks", icon: <ClipboardList size={18} /> },
    { href: "/teacher/homework", label: "Homework", icon: <BookOpen size={18} /> },
    { href: "/teacher/insights", label: "Class insights", icon: <BarChart3 size={18} /> },
    { href: "/teacher/timetable", label: "Timetable", icon: <Calendar size={18} /> },
    { href: "/teacher/lesson-plans", label: "Lesson plans", icon: <NotebookPen size={18} /> },
    { href: "/teacher/leave", label: "My leave", icon: <CalendarOff size={18} /> },
    { href: "/teacher/helpdesk", label: "Help desk", icon: <LifeBuoy size={18} /> },
    { href: "/teacher/chat", label: "Messages", icon: <MessageSquare size={18} /> },
    { href: "/notices", label: "Notices", icon: <Megaphone size={18} /> },
    { href: "/competitions", label: "Competitions", icon: <Trophy size={18} /> },
    { href: "/counseling", label: "Guidance sessions", icon: <HeartHandshake size={18} /> },
  ],
  STUDENT: [
    { href: "/student", label: "Home", icon: <LayoutDashboard size={18} /> },
    { href: "/student/plan", label: "My Plan", icon: <Target size={18} /> },
    { href: "/student/buddy", label: "AI Buddy", icon: <Sparkles size={18} /> },
    { href: "/student/quizzes", label: "Quizzes", icon: <Sparkles size={18} /> },
    { href: "/student/homework", label: "Homework", icon: <BookOpen size={18} /> },
    { href: "/student/timetable", label: "Timetable", icon: <Calendar size={18} /> },
    { href: "/student/fees", label: "Fees", icon: <IndianRupee size={18} /> },
    { href: "/student/library", label: "Library", icon: <Library size={18} /> },
    { href: "/student/leave", label: "My leave", icon: <CalendarOff size={18} /> },
    { href: "/student/events", label: "Events", icon: <CalendarDays size={18} /> },
    { href: "/student/exams", label: "Exams", icon: <Award size={18} /> },
    { href: "/student/helpdesk", label: "Help desk", icon: <LifeBuoy size={18} /> },
    { href: "/student/school", label: "School life", icon: <School size={18} /> },
    { href: "/notices", label: "Notices", icon: <Megaphone size={18} /> },
    { href: "/competitions", label: "Competitions", icon: <Trophy size={18} /> },
  ],
  PARENT: [
    { href: "/parent", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { href: "/parent/report", label: "Weekly Report", icon: <Newspaper size={18} /> },
    { href: "/parent/ask", label: "Ask a query", icon: <MessageCircleQuestion size={18} /> },
    { href: "/parent/fees", label: "Fees", icon: <IndianRupee size={18} /> },
    { href: "/parent/leave", label: "Leave", icon: <CalendarOff size={18} /> },
    { href: "/parent/events", label: "Events", icon: <CalendarDays size={18} /> },
    { href: "/parent/helpdesk", label: "Help desk", icon: <LifeBuoy size={18} /> },
    { href: "/parent/chat", label: "Messages", icon: <MessageSquare size={18} /> },
    { href: "/notices", label: "Notices", icon: <Megaphone size={18} /> },
    { href: "/competitions", label: "Competitions", icon: <Trophy size={18} /> },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrator",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

function NavLink({
  href,
  label,
  icon,
  active,
  mobile,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  mobile?: boolean;
}) {
  if (mobile) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={cn(
          "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold transition",
          active
            ? "bg-brand-600 text-white shadow-[0_8px_20px_-10px_rgba(79,70,229,.8)]"
            : "bg-card text-ink-600 ring-1 ring-line"
        )}
      >
        {icon}
        {label}
      </Link>
    );
  }
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition",
        active
          ? "bg-brand-50 text-brand-700 ring-1 ring-brand-600/10"
          : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
      )}
    >
      <span
        className={cn(
          "transition",
          active ? "text-brand-600" : "text-ink-400 group-hover:text-ink-600"
        )}
      >
        {icon}
      </span>
      {label}
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-600" />}
    </Link>
  );
}

export function AppShell({
  name,
  email,
  role,
  title,
  children,
}: {
  name: string;
  email: string;
  role: Role;
  title?: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const items = NAV[role];
  const isActive = (href: string) =>
    href === pathname || (href !== `/${role}` && pathname.startsWith(href + "/"));

  return (
    <div className="min-h-screen">
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-card lg:flex">
        <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
          <Logo />
          <div>
            <Wordmark />
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-400">
              Student Pulse
            </p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
          {items.map((item) => (
            <NavLink
              key={item.href}
              {...item}
              active={
                isActive(item.href) ||
                (item.href === "/admin" && pathname.startsWith("/students"))
              }
            />
          ))}
        </nav>

        <div className="m-3 rounded-2xl border border-line bg-surface p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-[12px] font-bold text-white">
              {initials(name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold text-ink-900">{name}</p>
              <p className="truncate text-[11.5px] text-ink-500">
                {title || ROLE_LABEL[role]}
              </p>
            </div>
          </div>
          <Link
            href="/account"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-[13px] font-bold text-ink-600 transition hover:border-brand-200 hover:text-brand-700"
          >
            <UserRound size={15} />
            Account settings
          </Link>
          <form action={logoutAction} className="mt-2">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-[13px] font-bold text-ink-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="glass no-print sticky top-0 z-30 border-b border-line">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Logo className="h-8 w-8" />
              <Wordmark />
            </div>
            <div className="hidden items-center gap-2 text-[13px] text-ink-500 lg:flex">
              <span className="font-semibold text-ink-700">{ROLE_LABEL[role]} workspace</span>
              <span className="text-ink-300">/</span>
              <span>Vidya Niketan Public School · 2026-27</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className="hidden rounded-full bg-mint-500/10 px-3 py-1 text-[12px] font-bold text-mint-600 ring-1 ring-mint-600/15 sm:inline"
                title="Demo environment"
              >
                ● Demo data
              </span>
              <span className="truncate text-[13px] font-bold text-ink-700">{email}</span>
              <Link
                href="/account"
                aria-label="Account settings"
                className="rounded-lg border border-line bg-card p-2 text-ink-500 transition hover:text-brand-600 lg:hidden"
              >
                <UserRound size={16} />
              </Link>
              <form action={logoutAction} className="lg:hidden">
                <button
                  type="submit"
                  aria-label="Sign out"
                  className="rounded-lg border border-line bg-card p-2 text-ink-500 transition hover:text-rose-600"
                >
                  <LogOut size={16} />
                </button>
              </form>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
            {items.map((item) => (
              <NavLink
                key={item.href}
                {...item}
                active={isActive(item.href)}
                mobile
              />
            ))}
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
