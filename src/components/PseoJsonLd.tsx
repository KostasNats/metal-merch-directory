import { getSiteUrl } from "@/lib/catalog";
import {
  getTourStopPath,
  parseDateRange,
  parsePriceRange,
  type Artist,
  type MerchItem,
  type TourStop,
} from "@/lib/pseo";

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
  };

  if (dates) {
    payload.startDate = dates.startDate;
    if (dates.endDate) {
      payload.endDate = dates.endDate;
    }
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
