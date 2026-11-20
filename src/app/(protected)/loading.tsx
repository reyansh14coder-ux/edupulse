export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6" role="status" aria-label="Loading">
      <div className="w-full max-w-md space-y-4">
        <div className="h-4 w-1/3 animate-pulse rounded-lg bg-ink-200" />
        <div className="h-3 w-1/2 animate-pulse rounded-lg bg-ink-100" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="h-20 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
          <div className="h-20 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
        </div>
        <div className="h-32 animate-pulse rounded-2xl bg-card ring-1 ring-line" />
        <p className="text-center text-[13px] font-semibold text-ink-400">
          Loading your workspace…
        </p>
      </div>
    </div>
  );
}
