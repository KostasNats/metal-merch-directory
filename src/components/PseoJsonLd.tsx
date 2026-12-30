import fs from "fs";
import path from "path";
import { getSiteUrl } from "@/lib/catalog";
import {
  getTourStopPath,
  parseDateRange,
  parsePriceRange,
  type Artist,
  type MerchItem,
  type TourOffer,
  type TourStop,
} from "@/lib/pseo";

const DEFAULT_EVENT_IMAGES = [
  "og-image.png",
  "og-image.jpg",
  "og-image.webp",
  "event-banner.png",
  "event-banner.jpg",
  "event-banner.webp",
];

const COUNTRY_CURRENCIES: Record<string, string> = {
  Austria: "EUR",
  Czechia: "CZK",
  Finland: "EUR",
  France: "EUR",
  Germany: "EUR",
  Iceland: "ISK",
  Netherlands: "EUR",
  Norway: "NOK",
  Poland: "PLN",
  Sweden: "SEK",
  Switzerland: "CHF",
  "United Kingdom": "GBP",
  "United States": "USD",
};

function getCurrencyForCountry(country: string): string {
  return COUNTRY_CURRENCIES[country.trim()] ?? "EUR";
}

function resolveAbsoluteUrl(value: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return `${siteUrl}${value.startsWith("/") ? value : `/${value}`}`;
}

function buildTourOffer(
  rawOffer: TourOffer | undefined,
  {
    siteUrl,
    pageUrl,
    country,
    fallbackValidFrom,
  }: {
    siteUrl: string;
    pageUrl: string;
    country: string;
    fallbackValidFrom?: string;
  },
): Record<string, string | number> {
  const rawOfferUrl = rawOffer?.url?.trim();
  const rawAvailability = rawOffer?.availability?.trim();
  const offer: Record<string, string | number> = {
    "@type": "Offer",
    url: rawOfferUrl ? resolveAbsoluteUrl(rawOfferUrl, siteUrl) : pageUrl,
    priceCurrency: rawOffer?.priceCurrency?.trim()
      ? rawOffer.priceCurrency.trim().toUpperCase()
      : getCurrencyForCountry(country),
    availability: rawAvailability
      ? rawAvailability.startsWith("https://schema.org/")
        ? rawAvailability
        : `https://schema.org/${rawAvailability}`
      : "https://schema.org/InStock",
  };
  if (rawOffer?.price !== undefined && String(rawOffer.price).trim() !== "") {
    offer.price = rawOffer.price;
  }
  const validFrom = rawOffer?.validFrom?.trim() || fallbackValidFrom;
  if (validFrom) {
    offer.validFrom = validFrom;
  }
  return offer;
}

function getDefaultEventImageUrl(siteUrl: string): string {
  const publicDir = path.join(process.cwd(), "public");
  for (const filename of DEFAULT_EVENT_IMAGES) {
    if (fs.existsSync(path.join(publicDir, filename))) {
      return `${siteUrl}/${filename}`;
    }
  }
  return `${siteUrl}/og-image.jpg`;
}

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function MerchItemJsonLd({
  item,
  artist,
}: {
  item: MerchItem;
  artist: Artist;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/merch/${item.slug}`;
  const price = parsePriceRange(item.priceRange);

  const offers = price
    ? {
        "@type": "AggregateOffer",
        url: item.affiliateUrl,
        priceCurrency: item.currency,
        lowPrice: price.lowPrice,
        highPrice: price.highPrice,
        availability: "https://schema.org/InStock",
        seller: {
          "@type": "Organization",
          name: `${artist.name} Official Store`,
        },
      }
    : {
        "@type": "Offer",
        url: item.affiliateUrl,
        priceCurrency: item.currency,
        availability: "https://schema.org/InStock",
      };

  const payload = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    description: `${item.title} (${item.variant}) — official ${item.category.toLowerCase()} from ${artist.name} (${artist.subgenre}, ${artist.country}).`,
    category: item.category,
    brand: {
      "@type": "Brand",
      name: artist.name,
    },
    sku: item.slug,
    url: pageUrl,
    offers,
  };

  return <JsonLdScript data={payload} />;
}

export function TourEventJsonLd({
  stop,
  artist,
}: {
  stop: TourStop;
  artist: Artist;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${getTourStopPath(stop)}`;
  const dates = parseDateRange(stop.dateRange);

  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: `${artist.name} live in ${stop.city}`,
    description: `${artist.name} tour stop at ${stop.venue} in ${stop.city}, ${stop.country}. Merch booth status: ${stop.merchAvailability}.`,
    url: pageUrl,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: stop.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: stop.city,
        addressCountry: stop.country,
      },
    },
    performer: {
      "@type": "MusicGroup",
      name: artist.name,
      genre: artist.subgenre,
    },
    organizer: stop.organizer
      ? {
          "@type": "Organization",
          name: stop.organizer.name.trim(),
          url: stop.organizer.url?.trim()
            ? resolveAbsoluteUrl(stop.organizer.url.trim(), siteUrl)
            : pageUrl,
        }
      : {
          "@type": "Organization",
          name: stop.venue,
          url: pageUrl,
        },
  };

  if (dates) {
    payload.startDate = dates.startDate;
    payload.endDate = stop.endDate?.trim() || dates.endDate || dates.startDate;
  } else if (stop.endDate?.trim()) {
    payload.endDate = stop.endDate.trim();
  }

  const rawImage = stop.image?.trim();
  payload.image = rawImage
    ? resolveAbsoluteUrl(rawImage, siteUrl)
    : getDefaultEventImageUrl(siteUrl);

  const offerOptions = {
    siteUrl,
    pageUrl,
    country: stop.country,
    fallbackValidFrom: dates?.startDate,
  };
  if (Array.isArray(stop.offers)) {
    payload.offers =
      stop.offers.length > 0
        ? stop.offers.map((entry) => buildTourOffer(entry, offerOptions))
        : buildTourOffer(undefined, offerOptions);
  } else {
    payload.offers = buildTourOffer(stop.offers, offerOptions);
  }

  return <JsonLdScript data={payload} />;
}

export function ItemListJsonLd({
  name,
  description,
  items,
}: {
  name: string;
  description: string;
  items: { name: string; path: string }[];
}) {
  const siteUrl = getSiteUrl();
  const payload = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    description,
    numberOfItems: items.length,
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: `${siteUrl}${entry.path}`,
    })),
  };

  return <JsonLdScript data={payload} />;
}
