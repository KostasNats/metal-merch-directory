import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const isoDateTimePattern = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;
const currencyPattern = /^[A-Z]{3}$/i;
const offerPricePattern = /^\d+(?:\.\d+)?$/;
const allowedAvailability = new Set([
  "InStock",
  "SoldOut",
  "PreOrder",
  "LimitedAvailability",
  "OnlineOnly",
  "Discontinued",
]);
const pricePattern = /^\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?$/;

function readJson(filename) {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing dataset file: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function slugify(value) {
  return String(value)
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

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validateOffer(offer, offerCtx) {
  if (!offer || typeof offer !== "object" || Array.isArray(offer)) {
    errors.push(`${offerCtx}: must be an object`);
    return;
  }
  if (!offer.url || typeof offer.url !== "string" || !isValidHttpUrl(offer.url)) {
    errors.push(`${offerCtx}: invalid url "${offer.url}"`);
  }
  if (offer.price !== undefined) {
    const priceValid =
      (typeof offer.price === "number" && Number.isFinite(offer.price) && offer.price >= 0) ||
      (typeof offer.price === "string" && offerPricePattern.test(offer.price.trim()));
    if (!priceValid) {
      errors.push(`${offerCtx}: invalid price "${offer.price}"`);
    }
  }
  if (
    offer.priceCurrency !== undefined &&
    (typeof offer.priceCurrency !== "string" || !currencyPattern.test(offer.priceCurrency.trim()))
  ) {
    errors.push(`${offerCtx}: invalid priceCurrency "${offer.priceCurrency}" (expected 3-letter ISO code)`);
  }
  if (offer.availability !== undefined) {
    const rawAvail = typeof offer.availability === "string" ? offer.availability.trim() : "";
    const normalizedAvail = rawAvail.replace(/^https:\/\/schema\.org\//, "");
    if (!allowedAvailability.has(normalizedAvail)) {
      errors.push(`${offerCtx}: invalid availability "${offer.availability}"`);
    }
  }
  if (
    offer.validFrom !== undefined &&
    (typeof offer.validFrom !== "string" || !isoDateTimePattern.test(offer.validFrom.trim()))
  ) {
    errors.push(`${offerCtx}: invalid validFrom "${offer.validFrom}" (expected YYYY-MM-DD or ISO datetime)`);
  }
}

const errors = [];

const artists = readJson("artists.json");
const merchItems = readJson("merch-items.json");
const tourStops = readJson("tour-stops.json");

if (!Array.isArray(artists)) errors.push("artists.json must be an array");
if (!Array.isArray(merchItems)) errors.push("merch-items.json must be an array");
if (!Array.isArray(tourStops)) errors.push("tour-stops.json must be an array");

const artistSlugs = new Set();
const artistNames = new Set();
const artistBySlug = new Map();

for (const [index, artist] of artists.entries()) {
  const ctx = `artists.json[${index}]`;
  if (!artist.slug || typeof artist.slug !== "string" || !artist.slug.trim()) {
    errors.push(`${ctx}: missing slug`);
  } else if (!slugPattern.test(artist.slug)) {
    errors.push(`${ctx}: invalid slug format "${artist.slug}"`);
  } else if (artistSlugs.has(artist.slug)) {
    errors.push(`${ctx}: duplicate artist slug "${artist.slug}"`);
  } else {
    artistSlugs.add(artist.slug);
    artistBySlug.set(artist.slug, artist);
  }

  for (const field of ["name", "genre", "subgenre", "country"]) {
    if (!artist[field] || typeof artist[field] !== "string" || !artist[field].trim()) {
      errors.push(`${ctx}: missing ${field}`);
    }
  }

  const normalizedName = String(artist.name || "").trim().toLowerCase();
  if (normalizedName) {
    if (artistNames.has(normalizedName)) {
      errors.push(`${ctx}: duplicate artist name "${artist.name}"`);
    }
    artistNames.add(normalizedName);
  }

  if (!Array.isArray(artist.tourCities)) {
    errors.push(`${ctx}: tourCities must be an array`);
  }
  if (!Array.isArray(artist.merchCategories) || artist.merchCategories.length === 0) {
    errors.push(`${ctx}: merchCategories must be a non-empty array`);
  }
}

const merchSlugs = new Set();
const merchTitles = new Set();
const categoriesByArtist = new Map();

for (const [index, item] of merchItems.entries()) {
  const ctx = `merch-items.json[${index}]`;
  if (!item.slug || typeof item.slug !== "string" || !item.slug.trim()) {
    errors.push(`${ctx}: missing slug`);
  } else if (!slugPattern.test(item.slug)) {
    errors.push(`${ctx}: invalid slug format "${item.slug}"`);
  } else if (merchSlugs.has(item.slug)) {
    errors.push(`${ctx}: duplicate merch slug "${item.slug}"`);
  } else {
    merchSlugs.add(item.slug);
  }

  if (!item.artistSlug || !artistSlugs.has(item.artistSlug)) {
    errors.push(`${ctx}: broken artistSlug reference "${item.artistSlug}"`);
  } else {
    if (!categoriesByArtist.has(item.artistSlug)) {
      categoriesByArtist.set(item.artistSlug, new Set());
    }
    if (item.category) {
      categoriesByArtist.get(item.artistSlug).add(item.category);
    }
  }

  for (const field of ["title", "category", "variant", "priceRange", "currency", "affiliateUrl", "lastVerified"]) {
    if (!item[field] || typeof item[field] !== "string" || !item[field].trim()) {
      errors.push(`${ctx}: missing ${field}`);
    }
  }

  const normalizedTitle = String(item.title || "").trim().toLowerCase();
  if (normalizedTitle) {
    if (merchTitles.has(normalizedTitle)) {
      errors.push(`${ctx}: duplicate merch title "${item.title}"`);
    }
    merchTitles.add(normalizedTitle);
  }

  if (item.affiliateUrl && !isValidHttpUrl(item.affiliateUrl)) {
    errors.push(`${ctx}: invalid affiliateUrl "${item.affiliateUrl}"`);
  }
  if (item.lastVerified && !datePattern.test(item.lastVerified)) {
    errors.push(`${ctx}: invalid lastVerified date "${item.lastVerified}" (expected YYYY-MM-DD)`);
  }
  if (item.priceRange && !pricePattern.test(item.priceRange)) {
    errors.push(`${ctx}: invalid priceRange "${item.priceRange}"`);
  }
}

const tourSlugs = new Set();
const artistCityPairs = new Set();
const citiesByArtist = new Map();

for (const [index, stop] of tourStops.entries()) {
  const ctx = `tour-stops.json[${index}]`;
  if (!stop.slug || typeof stop.slug !== "string" || !stop.slug.trim()) {
    errors.push(`${ctx}: missing slug`);
  } else if (!slugPattern.test(stop.slug)) {
    errors.push(`${ctx}: invalid slug format "${stop.slug}"`);
  } else if (tourSlugs.has(stop.slug)) {
    errors.push(`${ctx}: duplicate tour slug "${stop.slug}"`);
  } else {
    tourSlugs.add(stop.slug);
  }

  if (!stop.artistSlug || !artistSlugs.has(stop.artistSlug)) {
    errors.push(`${ctx}: broken artistSlug reference "${stop.artistSlug}"`);
  } else {
    if (!citiesByArtist.has(stop.artistSlug)) {
      citiesByArtist.set(stop.artistSlug, new Set());
    }
    if (stop.city) {
      citiesByArtist.get(stop.artistSlug).add(stop.city);
      const pairKey = `${stop.artistSlug}/${slugify(stop.city)}`;
      if (artistCityPairs.has(pairKey)) {
        errors.push(`${ctx}: duplicate tour route "${pairKey}"`);
      }
      artistCityPairs.add(pairKey);
    }
  }

  for (const field of ["city", "venue", "country", "dateRange", "merchAvailability"]) {
    if (!stop[field] || typeof stop[field] !== "string" || !stop[field].trim()) {
      errors.push(`${ctx}: missing ${field}`);
    }
  }

  if (stop.endDate !== undefined) {
    if (typeof stop.endDate !== "string" || !datePattern.test(stop.endDate)) {
      errors.push(`${ctx}: invalid endDate "${stop.endDate}" (expected YYYY-MM-DD)`);
    } else if (typeof stop.dateRange === "string") {
      const startMatch = stop.dateRange.match(/^(\d{4}-\d{2}-\d{2})/);
      if (startMatch && stop.endDate < startMatch[1]) {
        errors.push(`${ctx}: endDate "${stop.endDate}" cannot be before start date "${startMatch[1]}"`);
      }
    }
  }

  if (stop.image !== undefined) {
    if (
      typeof stop.image !== "string" ||
      !stop.image.trim() ||
      (!stop.image.startsWith("/") && !isValidHttpUrl(stop.image))
    ) {
      errors.push(`${ctx}: invalid image "${stop.image}" (expected http(s) URL or root-relative path)`);
    }
  }

  if (stop.organizer !== undefined) {
    if (!stop.organizer || typeof stop.organizer !== "object" || Array.isArray(stop.organizer)) {
      errors.push(`${ctx}: organizer must be an object`);
    } else {
      if (!stop.organizer.name || typeof stop.organizer.name !== "string" || !stop.organizer.name.trim()) {
        errors.push(`${ctx}: organizer.name must be a non-empty string`);
      }
      if (stop.organizer.url !== undefined && (typeof stop.organizer.url !== "string" || !isValidHttpUrl(stop.organizer.url))) {
        errors.push(`${ctx}: invalid organizer.url "${stop.organizer.url}"`);
      }
    }
  }

  if (stop.offers !== undefined) {
    if (Array.isArray(stop.offers)) {
      if (stop.offers.length === 0) {
        errors.push(`${ctx}: offers array must not be empty`);
      } else {
        for (const [offerIndex, offer] of stop.offers.entries()) {
          validateOffer(offer, `${ctx}: offers[${offerIndex}]`);
        }
      }
    } else {
      validateOffer(stop.offers, `${ctx}: offers`);
    }
  }
}

for (const [slug, artist] of artistBySlug.entries()) {
  const itemCats = categoriesByArtist.get(slug) ?? new Set();
  for (const cat of itemCats) {
    if (!artist.merchCategories.includes(cat)) {
      errors.push(`artists.json (${slug}): merchCategories missing "${cat}" found in merch-items.json`);
    }
  }
  const stopCities = citiesByArtist.get(slug) ?? new Set();
  for (const city of stopCities) {
    if (!artist.tourCities.includes(city)) {
      errors.push(`artists.json (${slug}): tourCities missing "${city}" found in tour-stops.json`);
    }
  }
}

if (errors.length > 0) {
  console.error(`pSEO validation failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("pSEO dataset validation passed:");
console.log(`  - artists.json: ${artists.length} artists`);
console.log(`  - merch-items.json: ${merchItems.length} items`);
console.log(`  - tour-stops.json: ${tourStops.length} tour stops`);
console.log(`  - unique tour routes: ${artistCityPairs.size}`);
