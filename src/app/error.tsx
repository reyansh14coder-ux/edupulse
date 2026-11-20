"use client";

import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-8 text-center shadow-card">
        <p className="text-[13px] font-bold uppercase tracking-wide text-danger-600">
          Something went wrong
        </p>
        <h1 className="mt-2 text-xl font-extrabold text-ink-900">
          This section hit a snag
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-600">
          The page could not finish loading. Your data is safe — try again, and
          if it keeps happening, let the school admin know.
        </p>
        {error?.digest ? (
          <p className="mt-3 font-mono text-[11px] text-ink-400">
            ref: {error.digest}
          </p>
        ) : null}
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(79,70,229,.9)] transition hover:bg-brand-700"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-line bg-card px-5 py-2.5 text-[14px] font-bold text-ink-700 transition hover:bg-ink-50"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
