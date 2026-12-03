export type CatalogItem = {
  slug: string;
  band: string;
  country: string;
  genre: string;
  item_title: string;
  category: string;
  label_or_store: string;
  status: string;
  buy_link: string;
};

export const CATEGORIES = ["All", "Vinyl", "Merch", "CD", "Patch"] as const;

export type CategoryFilter = (typeof CATEGORIES)[number];
export type CountryFilter = string;
