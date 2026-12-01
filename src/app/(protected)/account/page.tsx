import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/utils";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { PasswordForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "Account settings" };

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "School admin",
  TEACHER: "Teacher",
  PARENT: "Parent",
  STUDENT: "Student",
};

export default async function AccountPage() {
  const session = await requireSession();
  const user = await db.user.findUnique({
    where: { id: session.sub },
    select: {
      name: true,
      email: true,
      role: true,
      phone: true,
      title: true,
      createdAt: true,
    },
  });
  if (!user) notFound();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Account settings"
        sub="Manage your profile and sign-in credentials."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-fit p-6">
          <CardHeader
            title="Your profile"
            sub="Shown across the school workspace"
            className="!px-0 !pt-0"
          />
          <ProfileForm name={user.name} phone={user.phone ?? ""} />
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader
              title="Change password"
              sub="Use at least 8 characters"
              className="!px-0 !pt-0"
            />
            <PasswordForm />
          </Card>

          <Card className="p-6">
            <CardHeader
              title="Account"
              sub="Your sign-in details"
              className="!px-0 !pt-0"
            />
            <dl className="mt-4 space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-semibold text-ink-500">Email</dt>
                <dd className="truncate font-bold text-ink-900">{user.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-semibold text-ink-500">Role</dt>
                <dd className="font-bold text-ink-900">
                  {ROLE_LABEL[user.role] ?? user.role}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-semibold text-ink-500">Member since</dt>
                <dd className="font-bold text-ink-900">
                  {fmtDate(user.createdAt)}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
