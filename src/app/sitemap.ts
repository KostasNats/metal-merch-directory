import type { MetadataRoute } from "next";
import { getCatalog, getSiteUrl, normalizeUrl } from "@/lib/catalog";
import { getMerchItems, getTourStopPath, getTourStops } from "@/lib/pseo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = normalizeUrl(getSiteUrl()).replace(/\/+$/, "");
  const now = new Date();
  const catalogItems = getCatalog();
  const merchItems = getMerchItems();
  const tourStops = getTourStops();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: normalizeUrl(`${baseUrl}/merch`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: normalizeUrl(`${baseUrl}/tours`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...catalogItems.map((item) => ({
      url: normalizeUrl(`${baseUrl}/item/${item.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...merchItems.map((item) => ({
      url: normalizeUrl(`${baseUrl}/merch/${item.slug}`),
      lastModified: new Date(`${item.lastVerified}T00:00:00Z`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...tourStops.map((stop) => ({
      url: normalizeUrl(`${baseUrl}${getTourStopPath(stop)}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  ];
}
