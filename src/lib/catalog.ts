import fs from "fs";
import path from "path";
import Papa from "papaparse";
import type { CatalogItem } from "./types";

export function getCatalog(): CatalogItem[] {
  const csvPath = path.join(process.cwd(), "catalog.csv");
  const file = fs.readFileSync(csvPath, "utf8");
  const parsed = Papa.parse<CatalogItem>(file, {
    header: true,
    skipEmptyLines: true,
  });

  return parsed.data.filter((row) => Boolean(row.slug));
}

export function getItemBySlug(slug: string): CatalogItem | undefined {
  return getCatalog().find((item) => item.slug === slug);
}

export function getRelatedItems(item: CatalogItem, limit = 4): CatalogItem[] {
  const catalog = getCatalog();
  const related = catalog.filter(
    (candidate) =>
      candidate.slug !== item.slug &&
      (candidate.band === item.band || candidate.country === item.country),
  );

  const sameBand = related.filter((candidate) => candidate.band === item.band);
  const sameCountry = related.filter(
    (candidate) => candidate.band !== item.band && candidate.country === item.country,
  );

  return [...sameBand, ...sameCountry].slice(0, limit);
}

export function normalizeUrl(url: string): string {
  const cleaned = url.replace(/\s+/g, "").trim();
  const protoMatch = cleaned.match(/^(https?:)\/+(.*)$/i);
  if (protoMatch) {
    return `${protoMatch[1]}//${protoMatch[2].replace(/\/+/g, "/")}`;
  }

  return cleaned.replace(/\/+/g, "/");
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\s+/g, "").trim();
  const siteUrl =
    raw && raw.length > 0 ? raw : "https://metal-merch-directory.vercel.app";

  return normalizeUrl(siteUrl).replace(/\/+$/, "");
}
