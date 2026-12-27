import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemJsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { StatusBadge } from "@/components/StatusBadge";
import { getCatalog, getItemBySlug, getRelatedItems } from "@/lib/catalog";
import { buildItemSeoContent } from "@/lib/item-content";

type ItemPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getCatalog().map((item) => ({ slug: item.slug }));
}

const TITLE_SUFFIX = " | Official Merch";
const MAX_TITLE_LENGTH = 55;
const MAX_DESCRIPTION_LENGTH = 142;

function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }

  const slice = text.slice(0, maxLength - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const truncated =
    lastSpace > 0 ? slice.slice(0, lastSpace).trimEnd() : slice.trimEnd();

  return `${truncated}...`;
}

function buildItemPageTitle(band: string, itemTitle: string): string {
  const baseTitle = `${band} - ${itemTitle}`;
  const withSuffix = `${baseTitle}${TITLE_SUFFIX}`;

  if (withSuffix.length <= MAX_TITLE_LENGTH) {
    return withSuffix;
  }

  if (baseTitle.length <= MAX_TITLE_LENGTH) {
    return baseTitle;
  }

  return truncateAtWord(baseTitle, MAX_TITLE_LENGTH);
}

function buildItemDescription(item: {
  band: string;
  item_title: string;
  category: string;
  label_or_store: string;
  status: string;
}): string {
  const compactBase = `Buy ${item.band} - ${item.item_title} direct from ${item.label_or_store}.`;
  const withStatus = `${compactBase} Status: ${item.status}.`;
  const fullBase = `Where to buy ${item.band} - ${item.item_title} (${item.category}) from ${item.label_or_store}.`;

  if (fullBase.length <= MAX_DESCRIPTION_LENGTH) {
    return fullBase;
  }

  if (withStatus.length <= MAX_DESCRIPTION_LENGTH) {
    return withStatus;
  }

  if (compactBase.length <= MAX_DESCRIPTION_LENGTH) {
    return compactBase;
  }

  return truncateAtWord(compactBase, MAX_DESCRIPTION_LENGTH);
}

export async function generateMetadata({
  params,
}: ItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getItemBySlug(slug);

  if (!item) {
    return { title: "Item not found" };
  }

  return {
    title: buildItemPageTitle(item.band, item.item_title),
    description: buildItemDescription(item),
    alternates: {
      canonical: `/item/${item.slug}`,
    },
  };
}

export default async function ItemPage({ params }: ItemPageProps) {
  const { slug } = await params;
  const item = getItemBySlug(slug);

  if (!item) {
    notFound();
  }

  const related = getRelatedItems(item, 6);
  const seoContent = buildItemSeoContent(item);

  return (
    <article>
      <ItemJsonLd item={item} />

      <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-zinc-500">
        <Link href="/" className="hover:text-zinc-300">
          Directory
        </Link>
        <span className="mx-2 text-zinc-700">/</span>
        <span>{item.band}</span>
      </p>

      <div className="mb-8 flex flex-col gap-4 border border-zinc-800 bg-[#111111] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={item.status} />
          <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
            {item.category}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          {item.band} — {item.item_title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          Official {item.category.toLowerCase()} from {item.band} ({item.country}).
          Sold by {item.label_or_store}. Genre: {item.genre}.
        </p>

        <a
          href={item.buy_link}
          target="_blank"
          rel="nofollow noopener noreferrer"
          className="inline-flex w-full items-center justify-center border border-red-700 bg-red-950/60 px-5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-zinc-50 transition-colors hover:border-red-500 hover:bg-red-900/70 sm:w-auto"
        >
          Check Official Store →
        </a>
      </div>

      <section className="mb-12">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
          Specifications
        </p>
        <div className="overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
            <tbody>
              <SpecRow label="Band" value={item.band} />
              <SpecRow label="Origin" value={item.country} />
              <SpecRow label="Genre" value={item.genre} />
              <SpecRow label="Format" value={item.category} />
              <SpecRow label="Official Label/Distro" value={item.label_or_store} />
              <SpecRow label="Availability Status" value={item.status} />
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-12 space-y-6">
        <div className="border border-zinc-800 bg-[#111111] p-6 sm:p-8">
          <h2 className="mb-2 text-lg font-semibold tracking-tight text-zinc-100">
            {seoContent.aboutHeading}
          </h2>
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-red-400/90">
            {seoContent.overviewHeading}
          </h3>
          <div className="space-y-3 text-sm leading-relaxed text-zinc-300">
            {seoContent.overviewParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="border border-zinc-800 bg-[#111111] p-6 sm:p-8">
          <h2 className="mb-5 text-lg font-semibold tracking-tight text-zinc-100">
            {seoContent.faqHeading}
          </h2>
          <div className="divide-y divide-zinc-800/80">
            {seoContent.faqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="mb-2 text-sm font-semibold text-zinc-100">
                  {faq.question}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-300">
            Related Merch
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedItem) => (
              <ProductCard
                key={relatedItem.slug}
                item={relatedItem}
                headingLevel="p"
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <tr className="border-b border-zinc-800 last:border-b-0">
      <th className="w-48 bg-[#0f0f0f] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </th>
      <td className="px-4 py-3 text-zinc-200">{value}</td>
    </tr>
  );
}
