"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { CatalogItem, CategoryFilter, CountryFilter } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function Directory({ items }: { items: CatalogItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [country, setCountry] = useState<CountryFilter>("All");

  const countries = useMemo<CountryFilter[]>(() => {
    const uniqueCountries = Array.from(
      new Set(items.map((item) => item.country).filter(Boolean)),
    ).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

    return ["All", ...uniqueCountries];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesQuery =
        q.length === 0 ||
        item.band.toLowerCase().includes(q) ||
        item.item_title.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q);

      const matchesCategory = category === "All" || item.category === category;
      const matchesCountry = country === "All" || item.country === country;

      return matchesQuery && matchesCategory && matchesCountry;
    });
  }, [items, query, category, country]);

  return (
    <div>
      <div className="mb-8 space-y-4">
        <label className="block">
          <span className="sr-only">Search catalog</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search band, title, or country…"
            className="w-full border border-zinc-800 bg-[#111111] px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-zinc-500"
          />
        </label>

        <FilterRow label="Category">
          {CATEGORIES.map((value) => (
            <FilterPill
              key={value}
              label={value}
              active={category === value}
              onClick={() => setCategory(value)}
            />
          ))}
        </FilterRow>

        <FilterRow label="Country">
          {countries.map((value) => (
            <FilterPill
              key={value}
              label={value}
              active={country === value}
              onClick={() => setCountry(value)}
            />
          ))}
        </FilterRow>
      </div>

      {filtered.length === 0 ? (
        <p className="border border-zinc-800 bg-[#111111] px-4 py-10 text-center text-sm text-zinc-400">
          No items match that filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className="w-20 shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
        active
          ? "border-red-700/80 bg-red-950/70 text-zinc-100"
          : "border-zinc-800 bg-transparent text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
      }`}
    >
      {label}
    </button>
  );
}
