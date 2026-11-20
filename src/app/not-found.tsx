import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-8 text-center shadow-card">
        <p className="text-[13px] font-bold uppercase tracking-wide text-brand-600">
          404
        </p>
        <h1 className="mt-2 text-xl font-extrabold text-ink-900">
          Page not found
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-600">
          This link may be outdated, or the page moved. Head back to your
          dashboard to keep going.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(79,70,229,.9)] transition hover:bg-brand-700"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
