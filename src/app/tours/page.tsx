import type { Metadata } from "next";
import Link from "next/link";
import { ItemListJsonLd } from "@/components/PseoJsonLd";
import { TourStopCard } from "@/components/TourStopCard";
import {
  getArtists,
  getTourStopPath,
  getTourStops,
  getTourStopsByArtist,
} from "@/lib/pseo";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Metal Tour Stops & Merch Booth Index | Metal Merch Index",
  description:
    "City and venue guide for underground metal tours with official merch booth availability and links to verified band merch.",
  alternates: {
    canonical: "/tours",
  },
};

export default function ToursHubPage() {
  const artists = getArtists();
  const allStops = getTourStops();
  const touringArtists = artists.filter(
    (artist) => getTourStopsByArtist(artist.slug).length > 0,
  );

  return (
    <section>
      <ItemListJsonLd
        name="Metal Tour Stops & Merch Booth Index"
        description="Underground metal tour dates, venues, and merch booth availability."
        items={allStops.map((stop) => {
          const artist = artists.find((entry) => entry.slug === stop.artistSlug);
          return {
            name: `${artist?.name ?? stop.artistSlug} at ${stop.venue}, ${stop.city}`,
            path: getTourStopPath(stop),
          };
        })}
      />

      <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
        <Link href="/" className="hover:text-zinc-300">
          Directory
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <span>Tours Index</span>
      </p>

      <div className="mb-10 max-w-2xl">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-400/90">
          {allStops.length} tour stops · {touringArtists.length} touring artists
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          Metal Tour Stops &amp; Merch Booths
        </h1>
        <p className="text-sm leading-relaxed text-zinc-400">
          City and venue breakdown tracking merch booth status across upcoming
          shows. Browse verified releases and apparel anytime in the{" "}
          <Link href="/merch" className="text-zinc-200 underline underline-offset-4 hover:text-white">
            Merch &amp; Vinyl index
          </Link>
          .
        </p>
      </div>

      <div className="space-y-12">
        {touringArtists.map((artist) => {
          const stops = getTourStopsByArtist(artist.slug);

          return (
            <section key={artist.slug} id={artist.slug}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-900 pb-2">
                <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
                  {artist.name}
                </h2>
                <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                  {artist.subgenre} · {stops.length} stops
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stops.map((stop) => (
                  <TourStopCard
                    key={stop.slug}
                    stop={stop}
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
