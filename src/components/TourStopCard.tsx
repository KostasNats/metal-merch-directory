import Link from "next/link";
import { formatDateRange, getTourStopPath, type TourStop } from "@/lib/pseo";

export function TourStopCard({
  stop,
  artistName,
}: {
  stop: TourStop;
  artistName: string;
}) {
  return (
    <Link
      href={getTourStopPath(stop)}
      className="flex h-full flex-col border border-zinc-800/90 bg-[#111111] p-4 transition-colors hover:border-zinc-600"
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
        <span className="text-zinc-400">{formatDateRange(stop.dateRange)}</span>
        <span className="text-red-400/90">{stop.country}</span>
      </div>
      <p className="mb-1 text-sm font-semibold text-zinc-100">
        {artistName} — {stop.city}
      </p>
      <p className="mb-3 text-xs text-zinc-400">{stop.venue}</p>
      <p className="mt-auto text-[11px] uppercase tracking-[0.12em] text-zinc-500">
        {stop.merchAvailability}
      </p>
    </Link>
  );
}
