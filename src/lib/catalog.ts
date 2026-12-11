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

function scoreRelatedCandidate(item: CatalogItem, candidate: CatalogItem): number {
  let score = 0;

  if (candidate.band === item.band) score += 100;
  if (candidate.genre === item.genre) {
    score += 40;
  } else {
    const itemTokens = new Set(item.genre.toLowerCase().split(/\s+/));
    const sharedSubgenre = candidate.genre
      .toLowerCase()
      .split(/\s+/)
      .some((token) => token !== "metal" && itemTokens.has(token));
    if (sharedSubgenre) score += 20;
  }
  if (candidate.category === item.category) score += 15;
  if (candidate.country === item.country) score += 10;

  return score;
}

export function getRelatedItems(item: CatalogItem, limit = 6): CatalogItem[] {
  return getCatalog()
    .filter((candidate) => candidate.slug !== item.slug)
    .map((candidate, index) => ({
      candidate,
      index,
      score: scoreRelatedCandidate(item, candidate),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.candidate);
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
