const STATUS_STYLES: Record<string, string> = {
  "ACTIVE HYPED": "border-red-500/40 bg-red-950/60 text-red-300",
  "IN STOCK": "border-emerald-500/30 bg-emerald-950/40 text-emerald-300",
  "NEW RELEASE": "border-amber-500/40 bg-amber-950/50 text-amber-300",
  "RECENT REPRESS": "border-orange-500/35 bg-orange-950/45 text-orange-300",
  "CLASSIC STAPLE": "border-zinc-400/35 bg-zinc-800/70 text-zinc-200",
};

export function StatusBadge({ status }: { status: string }) {
  const styles = STATUS_STYLES[status] ?? "border-zinc-600 bg-zinc-900 text-zinc-300";

  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${styles}`}
    >
      {status}
    </span>
  );
}
