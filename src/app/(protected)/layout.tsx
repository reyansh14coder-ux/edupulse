import { Suspense } from "react";
import { requireSession } from "@/lib/auth";
import { AppShell } from "@/components/shell";

export const instant = false;

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <SessionShell>{children}</SessionShell>
    </Suspense>
  );
}

async function SessionShell({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <AppShell
      name={session.name}
      email={session.email}
      role={session.role}
      title={session.title}
    >
      {children}
    </AppShell>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-screen bg-canvas" role="status" aria-label="Loading">
      <div className="lg:pl-[264px]">
        <div className="h-16 border-b border-line bg-card" />
        <div className="space-y-4 p-6">
          <div className="h-5 w-48 animate-pulse rounded-lg bg-ink-200" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-ink-100" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
            <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
            <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
            <div className="h-24 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
          <p className="text-center text-[13px] font-semibold text-ink-400">
            Loading your workspace…
          </p>
        </div>
      </div>
    </div>
  );
}
