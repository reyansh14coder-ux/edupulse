import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { ShieldAlert, UserCheck, Users, UserX } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { cn, fmtDate } from "@/lib/utils";
import {
  Badge,
  Card,
  CardHeader,
  PageHeader,
  btnPrimary,
  inputCls,
} from "@/components/ui";
import { CreateAccountForm, UserRowActions } from "./account-forms";

export const metadata: Metadata = { title: "Accounts" };

const STATUS_TONE: Record<string, "success" | "warning" | "danger"> = {
  ACTIVE: "success",
  PENDING: "warning",
  SUSPENDED: "danger",
};

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; status?: string; msg?: string }>;
}) {
  const session = await requireSession(["ADMIN"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const role = (sp.role ?? "").toUpperCase();
  const status = (sp.status ?? "").toUpperCase();
  const msg = sp.msg ?? "";

  const ephemeral =
    Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) &&
    !process.env.NETLIFY_DB_URL;

  const where: Prisma.UserWhereInput = {};
  if (role) where.role = role;
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
    ];
  }

  const [users, classes, total, pendingCount, suspendedCount] =
    await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 300,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          title: true,
          createdAt: true,
        },
      }),
      db.schoolClass.findMany({
        orderBy: [{ name: "asc" }, { section: "asc" }],
        select: { id: true, name: true, section: true, year: true },
      }),
      db.user.count(),
      db.user.count({ where: { status: "PENDING" } }),
      db.user.count({ where: { status: "SUSPENDED" } }),
    ]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Accounts"
        sub="Create every login, approve join requests, and control access across the school."
      />

      {msg && (
        <p
          role="status"
          className="mb-5 rounded-xl bg-brand-50 px-4 py-3 text-[13px] font-bold text-brand-700 ring-1 ring-brand-600/15"
        >
          {msg}
        </p>
      )}

      {ephemeral && (
        <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-[12.5px] font-semibold text-amber-700 ring-1 ring-amber-600/20">
          This deployment uses temporary storage. New accounts work immediately
          but may not persist across deploys or server instances. Enable Netlify
          Database (Site settings → Database → Enable) for permanent storage —
          the next deploy switches automatically.
        </p>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: <Users size={16} />, label: "Total accounts", value: total },
          { icon: <UserCheck size={16} />, label: "Awaiting approval", value: pendingCount },
          { icon: <UserX size={16} />, label: "Suspended", value: suspendedCount },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              {s.icon}
            </span>
            <div>
              <p className="font-display text-lg font-extrabold text-ink-950">{s.value}</p>
              <p className="text-[11.5px] font-semibold text-ink-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="h-fit p-6">
          <CardHeader
            title="Create an account"
            sub="A one-time temporary password is generated"
            className="!px-0 !pt-0"
          />
          <CreateAccountForm classes={classes} />
        </Card>

        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-[15px] font-extrabold text-ink-950">
                All accounts
              </h2>
              <p className="text-[11.5px] text-ink-500">
                {users.length} shown · suspend or approve to control sign-in
              </p>
            </div>
            <form action="/admin/users" className="flex flex-wrap items-end gap-2">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search name or email"
                className={cn(inputCls, "w-52")}
              />
              <select name="role" defaultValue={role} className={cn(inputCls, "w-32")}>
                <option value="">All roles</option>
                <option value="ADMIN">Admin</option>
                <option value="TEACHER">Teacher</option>
                <option value="PARENT">Parent</option>
                <option value="STUDENT">Student</option>
              </select>
              <select name="status" defaultValue={status} className={cn(inputCls, "w-36")}>
                <option value="">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
              <button type="submit" className={cn(btnPrimary, "px-4 py-2.5")}>
                Apply
              </button>
            </form>
          </div>

          {users.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <ShieldAlert size={22} className="text-ink-300" />
              <p className="text-[13.5px] font-bold text-ink-600">No accounts match these filters</p>
              <p className="text-[12px] text-ink-400">Try clearing the search or choosing another role.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-[13px]">
                <thead className="border-b border-line text-[10.5px] uppercase tracking-wider text-ink-400">
                  <tr>
                    <th className="px-5 py-3 font-bold">Account</th>
                    <th className="px-3 py-3 font-bold">Role</th>
                    <th className="px-3 py-3 font-bold">Status</th>
                    <th className="px-3 py-3 font-bold">Created</th>
                    <th className="px-5 py-3 font-bold">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {users.map((u) => {
                    const isSelf = u.id === session.sub;
                    return (
                      <tr key={u.id} className="align-top">
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-ink-900">
                            {u.name}
                            {isSelf && (
                              <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-600">
                                you
                              </span>
                            )}
                          </p>
                          <p className="text-[11.5px] text-ink-500">{u.email}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge tone="neutral">{ROLE_LABEL[u.role] ?? u.role}</Badge>
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge tone={STATUS_TONE[u.status] ?? "neutral"}>
                            {u.status.toLowerCase()}
                          </Badge>
                        </td>
                        <td className="px-3 py-3.5 text-[12px] text-ink-500">
                          {fmtDate(u.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <UserRowActions
                            user={{
                              id: u.id,
                              email: u.email,
                              role: u.role,
                              status: u.status,
                            }}
                            isSelf={isSelf}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
