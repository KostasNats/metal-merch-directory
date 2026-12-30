import artistsJson from "../../data/artists.json";
import merchItemsJson from "../../data/merch-items.json";
import tourStopsJson from "../../data/tour-stops.json";

export type Artist = {
  slug: string;
  name: string;
  genre: string;
  subgenre: string;
  country: string;
  tourCities: string[];
  merchCategories: string[];
};

export type MerchItem = {
  slug: string;
  artistSlug: string;
  title: string;
  category: string;
  variant: string;
  priceRange: string;
  currency: string;
  affiliateUrl: string;
  lastVerified: string;
};

export type TourOffer = {
  url: string;
  price?: string | number;
  priceCurrency?: string;
  availability?: string;
  validFrom?: string;
};

export type TourOrganizer = {
  name: string;
  url?: string;
};

export type TourStop = {
  slug: string;
  artistSlug: string;
  city: string;
  venue: string;
  country: string;
  dateRange: string;
  merchAvailability: string;
  endDate?: string;
  image?: string;
  organizer?: TourOrganizer;
  offers?: TourOffer | TourOffer[];
};

export const artists: Artist[] = artistsJson;
export const merchItems: MerchItem[] = merchItemsJson;
export const tourStops: TourStop[] = tourStopsJson;

const artistMap = new Map(artists.map((artist) => [artist.slug, artist]));
const merchMap = new Map(merchItems.map((item) => [item.slug, item]));

export function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/þ/g, "th")
    .replace(/ð/g, "d")
    .replace(/ø/g, "o")
    .replace(/æ/g, "ae")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCitySlug(city: string): string {
  return slugifySegment(city);
}

export function getTourStopPath(stop: TourStop): string {
  return `/tours/${stop.artistSlug}/${getCitySlug(stop.city)}`;
}

export function getArtists(): Artist[] {
  return artists;
}

export function getArtistBySlug(slug: string): Artist | undefined {
  return artistMap.get(slug);
}

export function getMerchItems(): MerchItem[] {
  return merchItems;
}

export function getMerchItemBySlug(slug: string): MerchItem | undefined {
  return merchMap.get(slug);
}

export function getMerchByArtist(artistSlug: string): MerchItem[] {
  return merchItems.filter((item) => item.artistSlug === artistSlug);
}

export function getRelatedMerch(item: MerchItem, limit = 6): {
  sameArtist: MerchItem[];
  similar: MerchItem[];
} {
  const artist = getArtistBySlug(item.artistSlug);
  const sameArtist = merchItems.filter(
    (candidate) =>
      candidate.artistSlug === item.artistSlug && candidate.slug !== item.slug,
  );

  const similar = merchItems
    .filter((candidate) => candidate.artistSlug !== item.artistSlug)
    .map((candidate, index) => {
      const candidateArtist = getArtistBySlug(candidate.artistSlug);
      let score = 0;
      if (candidate.category === item.category) score += 40;
      if (artist && candidateArtist) {
        if (candidateArtist.subgenre === artist.subgenre) score += 30;
        if (candidateArtist.genre === artist.genre) score += 15;
        if (candidateArtist.country === artist.country) score += 10;
      }
      return { candidate, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.candidate);

  return { sameArtist, similar };
}

export function getTourStops(): TourStop[] {
  return tourStops;
}

export function getTourStopByParams(
  artistSlug: string,
  citySlug: string,
): TourStop | undefined {
  return tourStops.find(
    (stop) =>
      stop.artistSlug === artistSlug && getCitySlug(stop.city) === citySlug,
  );
}

export function getTourStopsByArtist(artistSlug: string): TourStop[] {
  return tourStops
    .filter((stop) => stop.artistSlug === artistSlug)
    .sort((a, b) => a.dateRange.localeCompare(b.dateRange));
}

export function getTourStopsByCity(
  citySlug: string,
  excludeSlug?: string,
): TourStop[] {
  return tourStops
    .filter(
      (stop) =>
        getCitySlug(stop.city) === citySlug && stop.slug !== excludeSlug,
    )
    .sort((a, b) => a.dateRange.localeCompare(b.dateRange));
}

export function parsePriceRange(
  priceRange: string,
): { lowPrice: string; highPrice: string } | null {
  const match = priceRange.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
  if (match) {
    return { lowPrice: match[1], highPrice: match[2] };
  }
  const single = priceRange.match(/(\d+(?:\.\d+)?)/);
  if (single) {
    return { lowPrice: single[1], highPrice: single[1] };
  }
  return null;
}

export function formatPriceRange(priceRange: string, currency: string): string {
  const symbols: Record<string, string> = {
    EUR: "€",
    GBP: "£",
    USD: "$",
  };
  const symbol = symbols[currency.toUpperCase()] ?? "";
  const parsed = parsePriceRange(priceRange);
  if (!parsed) return `${priceRange} ${currency}`;
  if (parsed.lowPrice === parsed.highPrice) {
    return symbol
      ? `${symbol}${parsed.lowPrice}`
      : `${parsed.lowPrice} ${currency}`;
  }
  return symbol
    ? `${symbol}${parsed.lowPrice}–${symbol}${parsed.highPrice}`
    : `${parsed.lowPrice}–${parsed.highPrice} ${currency}`;
}

export function parseDateRange(
  dateRange: string,
): { startDate: string; endDate?: string } | null {
  const rangeMatch = dateRange.match(
    /^(\d{4}-\d{2}-\d{2})\s+(?:to|–|-)\s+(\d{4}-\d{2}-\d{2})$/i,
  );
  if (rangeMatch) {
    return { startDate: rangeMatch[1], endDate: rangeMatch[2] };
  }
  const singleMatch = dateRange.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (singleMatch) {
    return { startDate: singleMatch[1] };
  }
  return null;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDateRange(dateRange: string): string {
  const parsed = parseDateRange(dateRange);
  if (!parsed) return dateRange;
  const start = dateFormatter.format(new Date(`${parsed.startDate}T00:00:00Z`));
  if (!parsed.endDate) return start;
  const end = dateFormatter.format(new Date(`${parsed.endDate}T00:00:00Z`));
  return `${start} – ${end}`;
}

export function getStoreDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const truncated =
    lastSpace > 0 ? slice.slice(0, lastSpace).trimEnd() : slice.trimEnd();
  return `${truncated}...`;
}
