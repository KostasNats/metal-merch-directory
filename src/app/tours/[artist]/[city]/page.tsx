import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MerchVariantCard } from "@/components/MerchVariantCard";
import { TourEventJsonLd } from "@/components/PseoJsonLd";
import { TourStopCard } from "@/components/TourStopCard";
import {
  formatDateRange,
  getArtistBySlug,
  getCitySlug,
  getMerchByArtist,
  getTourStopByParams,
  getTourStopPath,
  getTourStops,
  getTourStopsByArtist,
  getTourStopsByCity,
  truncateText,
} from "@/lib/pseo";

export const revalidate = 86400;

const MAX_TITLE_LENGTH = 55;
const MAX_DESCRIPTION_LENGTH = 155;

type TourStopPageProps = {
  params: Promise<{ artist: string; city: string }>;
};

export function generateStaticParams() {
  return getTourStops().map((stop) => ({
    artist: stop.artistSlug,
    city: getCitySlug(stop.city),
  }));
}

function buildTourTitle(artistName: string, city: string): string {
  const candidates = [
    `${artistName} in ${city} — Merch & Venue | Metal Merch Index`,
    `${artistName} in ${city} — Merch | Metal Merch Index`,
    `${artistName} in ${city} | Metal Merch Index`,
    `${artistName} in ${city} — Merch & Venue`,
    `${artistName} in ${city} | Metal Merch`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= MAX_TITLE_LENGTH) return candidate;
  }
  return truncateText(candidates[candidates.length - 1], MAX_TITLE_LENGTH);
}

function buildTourDescription(
  artistName: string,
  stop: { city: string },
): string {
  const candidates = [
    `See ${artistName} live in ${stop.city}. Find upcoming tour dates, venue details, ticket info, and verified official merch links on Metal Merch Index.`,
    `See ${artistName} live in ${stop.city}. Find tour dates, venue details, ticket info, and official merch links on Metal Merch Index.`,
    `See ${artistName} live in ${stop.city}. Find tour dates, venue details, and official merch links on Metal Merch Index.`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= MAX_DESCRIPTION_LENGTH) return candidate;
  }
  return truncateText(candidates[candidates.length - 1], MAX_DESCRIPTION_LENGTH);
}

export async function generateMetadata({
  params,
}: TourStopPageProps): Promise<Metadata> {
  const { artist: artistSlug, city: citySlug } = await params;
  const stop = getTourStopByParams(artistSlug, citySlug);
  const artist = stop ? getArtistBySlug(stop.artistSlug) : undefined;

  if (!stop || !artist) {
    return { title: "Tour stop not found" };
  }

  return {
    title: buildTourTitle(artist.name, stop.city),
    description: buildTourDescription(artist.name, stop),
    alternates: {
      canonical: getTourStopPath(stop),
    },
  };
}

export default async function TourStopPage({ params }: TourStopPageProps) {
  const { artist: artistSlug, city: citySlug } = await params;
  const stop = getTourStopByParams(artistSlug, citySlug);
  const artist = stop ? getArtistBySlug(stop.artistSlug) : undefined;

  if (!stop || !artist) {
    notFound();
  }

  const otherCities = getTourStopsByArtist(artist.slug).filter(
    (entry) => entry.slug !== stop.slug,
  );
  const sameCityStops = getTourStopsByCity(getCitySlug(stop.city), stop.slug);
  const artistMerch = getMerchByArtist(artist.slug);
  const formattedDate = formatDateRange(stop.dateRange);
  const categoryList = artist.merchCategories.join(", ");
  const otherCitiesClause =
    otherCities.length > 0
      ? ` Additional stops include ${otherCities
          .slice(0, 3)
          .map((entry) => entry.city)
          .join(", ")}.`
      : "";
  const sameCityClause =
    sameCityStops.length > 0
      ? ` ${sameCityStops.length} other indexed show${sameCityStops.length === 1 ? " is" : "s are"} scheduled in ${stop.city}.`
      : "";

  return (
    <article>
      <TourEventJsonLd stop={stop} artist={artist} />

      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-[11px] uppercase tracking-[0.2em] text-zinc-500"
      >
        <Link href="/" className="hover:text-zinc-300">
          Directory
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <Link href="/tours" className="hover:text-zinc-300">
          Tours
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <span>
          {artist.name} — {stop.city}
        </span>
      </nav>

      <div className="mb-10 flex flex-col gap-4 border border-zinc-800 bg-[#111111] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-sm border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300">
            {stop.merchAvailability}
          </span>
          <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
            {formattedDate}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          {artist.name} in {stop.city} — {stop.venue}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          {artist.name} ({artist.subgenre}) scheduled at {stop.venue} in{" "}
          {stop.city}, {stop.country} on {formattedDate}. Expected booth status:{" "}
          {stop.merchAvailability}.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/merch"
            className="inline-flex items-center justify-center border border-red-700 bg-red-950/60 px-5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-zinc-50 transition-colors hover:border-red-500 hover:bg-red-900/70"
          >
            Browse Official Merch
          </Link>
          <Link
            href="/tours"
            className="inline-flex items-center justify-center border border-zinc-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
          >
            All Tour Stops
          </Link>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
          Event &amp; Merch Booth Details
        </h2>
        <div className="overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[30rem] border-collapse text-sm">
            <tbody>
              <DetailRow label="Artist" value={artist.name} />
              <DetailRow label="Subgenre" value={artist.subgenre} />
              <DetailRow label="City" value={stop.city} />
              <DetailRow label="Venue" value={stop.venue} />
              <DetailRow label="Country" value={stop.country} />
              <DetailRow label="Date" value={formattedDate} />
              <DetailRow label="Merch Availability" value={stop.merchAvailability} />
            </tbody>
          </table>
        </div>
        <p className="mt-4 border border-zinc-800/80 bg-[#111111] px-4 py-3 text-sm leading-relaxed text-zinc-300">
          {artist.name} ({artist.country} {artist.subgenre.toLowerCase()}) plays{" "}
          {stop.venue} in {stop.city}, {stop.country} on {formattedDate} with{" "}
          {stop.merchAvailability.toLowerCase()} listed for this stop.
          Online coverage includes {artistMerch.length} verified {artist.name}{" "}
          listing{artistMerch.length === 1 ? "" : "s"} across {categoryList}.
          {otherCitiesClause}
          {sameCityClause}
        </p>
      </section>

      {artistMerch.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Official {artist.name} Merch &amp; Vinyl
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {artistMerch.map((item) => (
              <MerchVariantCard
                key={item.slug}
                item={item}
                artistName={artist.name}
              />
            ))}
          </div>
        </section>
      )}

      {otherCities.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Other Cities for {artist.name}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherCities.map((other) => (
              <TourStopCard
                key={other.slug}
                stop={other}
                artistName={artist.name}
              />
            ))}
          </div>
        </section>
      )}

      {sameCityStops.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Other Metal Shows in {stop.city}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sameCityStops.map((other) => {
              const otherArtist = getArtistBySlug(other.artistSlug);
              return (
                <TourStopCard
                  key={other.slug}
                  stop={other}
                  artistName={otherArtist?.name ?? other.artistSlug}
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
