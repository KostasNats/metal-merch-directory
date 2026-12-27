import type { Metadata } from "next";
import Link from "next/link";
import { MerchVariantCard } from "@/components/MerchVariantCard";
import { ItemListJsonLd } from "@/components/PseoJsonLd";
import { getArtists, getMerchByArtist, getMerchItems } from "@/lib/pseo";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Official Metal Merch & Vinyl Variants | Metal Merch Index",
  description:
    "Browse verified vinyl pressings, hoodies, t-shirts, longsleeves, CDs, and patches from underground metal bands, grouped by artist.",
  alternates: {
    canonical: "/merch",
  },
};

export default function MerchHubPage() {
  const artists = getArtists();
  const allItems = getMerchItems();

  return (
    <section>
      <ItemListJsonLd
        name="Official Metal Merch & Vinyl Variants"
        description="Verified underground metal vinyl pressings, apparel, CDs, and patches."
        items={allItems.map((item) => ({
          name: item.title,
          path: `/merch/${item.slug}`,
        }))}
      />

      <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
        <Link href="/" className="hover:text-zinc-300">
          Directory
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <span>Merch Index</span>
      </p>

      <div className="mb-10 max-w-2xl">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-400/90">
          {allItems.length} verified variants · {artists.length} artists
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          Official Metal Merch &amp; Vinyl Variants
        </h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          Variant-level index of official pressings, apparel, CDs, and woven
          patches with price ranges and direct label store links. Looking for
          live booth info? Visit the{" "}
          <Link href="/tours" className="text-zinc-200 underline underline-offset-4 hover:text-white">
            Tours &amp; Venues index
          </Link>
          .
        </p>
      </div>

      <div className="space-y-12">
        {artists.map((artist) => {
          const items = getMerchByArtist(artist.slug);
          if (items.length === 0) return null;

          return (
            <section key={artist.slug} id={artist.slug}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-900 pb-2">
                <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
                  {artist.name}
                </h2>
                <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                  {artist.subgenre} · {artist.country}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <MerchVariantCard
                    key={item.slug}
                    item={item}
                    artistName={artist.name}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
