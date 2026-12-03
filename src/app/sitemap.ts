import type { MetadataRoute } from "next";
import { getCatalog, getSiteUrl, normalizeUrl } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = normalizeUrl(getSiteUrl()).replace(/\/+$/, "");
  const items = getCatalog();

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...items.map((item) => ({
      url: normalizeUrl(`${baseUrl}/item/${item.slug}`),
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
