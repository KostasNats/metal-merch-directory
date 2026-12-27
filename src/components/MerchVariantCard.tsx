import Link from "next/link";
import { formatPriceRange, type MerchItem } from "@/lib/pseo";

export function MerchVariantCard({
  item,
  artistName,
}: {
  item: MerchItem;
  artistName: string;
}) {
  return (
    <Link
      href={`/merch/${item.slug}`}
      className="flex h-full flex-col border border-zinc-800/90 bg-[#111111] p-4 transition-colors hover:border-zinc-600"
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
        <span className="text-red-400/90">{item.category}</span>
        <span className="text-zinc-500">{artistName}</span>
      </div>
      <p className="mb-1 text-sm font-semibold leading-snug text-zinc-100">
        {item.title}
      </p>
      <p className="mb-3 text-xs text-zinc-400">{item.variant}</p>
      <p className="mt-auto text-xs font-medium text-zinc-300">
        {formatPriceRange(item.priceRange, item.currency)}
      </p>
    </Link>
  );
}
