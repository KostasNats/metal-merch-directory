import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MerchVariantCard } from "@/components/MerchVariantCard";
import { MerchItemJsonLd } from "@/components/PseoJsonLd";
import { TourStopCard } from "@/components/TourStopCard";
import {
  formatPriceRange,
  getArtistBySlug,
  getMerchItemBySlug,
  getMerchItems,
  getRelatedMerch,
  getStoreDomain,
  getTourStopsByArtist,
  truncateText,
} from "@/lib/pseo";

export const revalidate = 86400;

const MAX_TITLE_LENGTH = 55;
const MAX_DESCRIPTION_LENGTH = 142;

type MerchPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getMerchItems().map((item) => ({ slug: item.slug }));
}

function buildMerchTitle(title: string): string {
  const fullBrand = `${title} | Metal Merch Index`;
  if (fullBrand.length <= MAX_TITLE_LENGTH) return fullBrand;

  const shortBrand = `${title} | Metal Merch`;
  if (shortBrand.length <= MAX_TITLE_LENGTH) return shortBrand;

  const indexSuffix = `${title} | Index`;
  if (indexSuffix.length <= MAX_TITLE_LENGTH) return indexSuffix;

  return `${truncateText(title, MAX_TITLE_LENGTH - 8)} | Index`;
}

function buildMerchDescription(item: {
  title: string;
  variant: string;
  category: string;
  lastVerified: string;
}, price: string): string {
  const candidates = [
    `Official ${item.title} (${item.variant}). ${item.category} range: ${price}, verified ${item.lastVerified}.`,
    `Official ${item.title} (${item.variant}). ${item.category} range: ${price}.`,
    `Official ${item.title}. ${item.category} range: ${price}, verified ${item.lastVerified}.`,
    `Official ${item.title}. Range: ${price}.`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= MAX_DESCRIPTION_LENGTH) return candidate;
  }
  return truncateText(candidates[candidates.length - 1], MAX_DESCRIPTION_LENGTH);
}

export async function generateMetadata({
  params,
}: MerchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getMerchItemBySlug(slug);
  const artist = item ? getArtistBySlug(item.artistSlug) : undefined;

  if (!item || !artist) {
    return { title: "Merch item not found" };
  }

  const price = formatPriceRange(item.priceRange, item.currency);

  return {
    title: buildMerchTitle(item.title),
    description: buildMerchDescription(item, price),
    alternates: {
      canonical: `/merch/${item.slug}`,
    },
  };
}

export default async function MerchDetailPage({ params }: MerchPageProps) {
  const { slug } = await params;
  const item = getMerchItemBySlug(slug);
  const artist = item ? getArtistBySlug(item.artistSlug) : undefined;

  if (!item || !artist) {
    notFound();
  }

  const { sameArtist, similar } = getRelatedMerch(item, 6);
  const artistTours = getTourStopsByArtist(artist.slug);
  const formattedPrice = formatPriceRange(item.priceRange, item.currency);
  const storeDomain = getStoreDomain(item.affiliateUrl);
  const tourClause =
    artistTours.length > 0
      ? `, with ${artistTours.length} scheduled tour booth stop${artistTours.length === 1 ? "" : "s"} in ${artistTours
          .slice(0, 3)
          .map((stop) => stop.city)
          .join(", ")}`
      : ", currently tracked as an online-only catalog listing with no active tour stops";

  return (
    <article>
      <MerchItemJsonLd item={item} artist={artist} />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-[11px] uppercase tracking-[0.2em] text-zinc-500"
      >
        <Link href="/" className="hover:text-zinc-300">
          Directory
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <Link href="/merch" className="hover:text-zinc-300">
          Merch
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <span>{artist.name}</span>
      </nav>

      <div className="mb-10 flex flex-col gap-4 border border-zinc-800 bg-[#111111] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-sm border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
            Verified {item.lastVerified}
          </span>
          <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
            {item.category} · {item.variant}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          {item.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          Official {item.category.toLowerCase()} variant ({item.variant}) from{" "}
          {artist.name} ({artist.subgenre}, {artist.country}). Expected retail
          range: {formattedPrice}.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={item.affiliateUrl}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="inline-flex items-center justify-center border border-red-700 bg-red-950/60 px-5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-zinc-50 transition-colors hover:border-red-500 hover:bg-red-900/70"
          >
            Check Official Store →
          </a>
          <Link
            href="/merch"
            className="inline-flex items-center justify-center border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
          >
            All Merch Variants
          </Link>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
          Variant Details
        </h2>
        <div className="overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[30rem] border-collapse text-sm">
            <tbody>
              <DetailRow label="Artist" value={artist.name} />
              <DetailRow label="Subgenre" value={artist.subgenre} />
              <DetailRow label="Country" value={artist.country} />
              <DetailRow label="Category" value={item.category} />
              <DetailRow label="Variant" value={item.variant} />
              <DetailRow label="Price Range" value={`${formattedPrice} (${item.currency})`} />
              <DetailRow label="Last Verified" value={item.lastVerified} />
            </tbody>
          </table>
        </div>
        <p className="mt-4 border border-zinc-800/80 bg-[#111111] px-4 py-3 text-sm leading-relaxed text-zinc-300">
          {item.title} is an official {item.category.toLowerCase()} ({item.variant})
          from {artist.country} {artist.subgenre.toLowerCase()} band {artist.name},
          priced around {formattedPrice} ({item.currency}) and last verified on{" "}
          {item.lastVerified}. Direct ordering routes to {storeDomain} alongside{" "}
          {sameArtist.length} other {artist.name} variant
          {sameArtist.length === 1 ? "" : "s"}
          {tourClause}.
        </p>
      </section>

      {sameArtist.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            More {artist.name} Variants
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sameArtist.map((related) => (
              <MerchVariantCard
                key={related.slug}
                item={related}
                artistName={artist.name}
              />
            ))}
          </div>
        </section>
      )}

      {artistTours.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
              {artist.name} Tour Stops &amp; Merch Booths
            </h2>
            <Link
              href="/tours"
              className="text-[11px] uppercase tracking-[0.14em] text-zinc-500 hover:text-zinc-300"
            >
              All tours →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {artistTours.map((stop) => (
              <TourStopCard
                key={stop.slug}
                stop={stop}
                artistName={artist.name}
              />
            ))}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Related {item.category} &amp; Subgenre Picks
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((related) => {
              const relatedArtist = getArtistBySlug(related.artistSlug);
              return (
                <MerchVariantCard
                  key={related.slug}
                  item={related}
                  artistName={relatedArtist?.name ?? related.artistSlug}
                />
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <tr className="border-b border-zinc-800 last:border-b-0">
      <th className="w-48 bg-[#0f0f0f] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </th>
      <td className="px-4 py-3 text-zinc-200">{value}</td>
    </tr>
  );
}
