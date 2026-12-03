import type { CatalogItem } from "@/lib/types";
import { getSiteUrl } from "@/lib/catalog";

export function ItemJsonLd({ item }: { item: CatalogItem }) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/item/${item.slug}`;
  const isRelease = item.category === "Vinyl" || item.category === "CD";

  const product = {
    "@type": "Product",
    name: `${item.band} - ${item.item_title}`,
    description: `Official ${item.category.toLowerCase()} from ${item.band}. Buy ${item.item_title} from ${item.label_or_store}.`,
    brand: {
      "@type": "Brand",
      name: item.band,
    },
    category: item.category,
    url: pageUrl,
    offers: {
      "@type": "Offer",
      url: item.buy_link,
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: item.label_or_store,
      },
    },
  };

  const musicAlbum = isRelease
    ? {
        "@type": "MusicAlbum",
        name: item.item_title,
        byArtist: {
          "@type": "MusicGroup",
          name: item.band,
          foundingLocation: {
            "@type": "Country",
            name: item.country,
          },
          genre: item.genre,
        },
        genre: item.genre,
        url: pageUrl,
      }
    : null;

  const payload = {
    "@context": "https://schema.org",
    "@graph": musicAlbum ? [product, musicAlbum] : [product],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
