import type { Metadata } from "next";
import { Directory } from "@/components/Directory";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const items = getCatalog();

  return (
    <section>
      <div className="mb-10 max-w-2xl">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-400/90">
          Black metal · death metal · official drops
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          Where to buy official underground metal vinyl and merch.
        </h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          Instant catalog of label-direct vinyl, merch, CDs, and patches. Filter by
          band, country, or format — then jump straight to the official store.
        </p>
      </div>
      <Directory items={items} />
    </section>
  );
}
