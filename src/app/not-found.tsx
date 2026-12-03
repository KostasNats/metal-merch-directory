import Link from "next/link";

export default function NotFound() {
  return (
    <div className="border border-zinc-800 bg-[#111111] px-6 py-16 text-center">
      <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-red-400/90">
        404
      </p>
      <h2 className="mb-3 text-2xl font-semibold text-zinc-50">Item not in catalog</h2>
      <p className="mb-6 text-sm text-zinc-400">That slug does not match an official listing.</p>
      <Link
        href="/"
        className="inline-flex border border-zinc-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-200 hover:border-zinc-500"
      >
        Back to directory
      </Link>
    </div>
  );
}
