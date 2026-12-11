import Link from "next/link";
import type { CatalogItem } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function ProductCard({
  item,
  headingLevel = "h2",
}: {
  item: CatalogItem;
  headingLevel?: "h2" | "h3" | "p";
}) {
  const HeadingTag = headingLevel;

  return (
    <article className="flex h-full flex-col border border-zinc-800/90 bg-[#111111] p-5 transition-colors hover:border-zinc-600">
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-400">
          {item.band}
        </p>
        <StatusBadge status={item.status} />
      </div>

      <HeadingTag className="mb-4 text-lg font-semibold leading-snug text-zinc-100">
        <Link
          href={`/item/${item.slug}`}
          className="hover:text-white hover:underline underline-offset-4"
        >
          {item.item_title}
        </Link>
      </HeadingTag>

      <dl className="mb-6 grid flex-1 grid-cols-2 gap-x-3 gap-y-2 text-sm text-zinc-400">
        <div>
          <dt className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            Category
          </dt>
          <dd className="text-zinc-200">{item.category}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            Country
          </dt>
          <dd className="text-zinc-200">{item.country}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            Official Store / Label
          </dt>
          <dd className="text-zinc-200">{item.label_or_store}</dd>
        </div>
      </dl>

      <a
        href={item.buy_link}
        target="_blank"
        rel="nofollow noopener noreferrer"
        className="mt-auto inline-flex items-center justify-center border border-red-800/70 bg-red-950/40 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-100 transition-colors hover:border-red-600 hover:bg-red-900/50"
      >
        Check Official Store →
      </a>
    </article>
  );
}
