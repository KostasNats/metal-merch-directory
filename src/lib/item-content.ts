import type { CatalogItem } from "./types";

export type ItemFaq = {
  question: string;
  answer: string;
};

export type ItemSeoContent = {
  aboutHeading: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  faqHeading: string;
  faqs: ItemFaq[];
};

const STATUS_DESCRIPTIONS: Record<string, string> = {
  "ACTIVE HYPED":
    "Currently flagged as an active, high-demand drop that tends to move quickly among collectors.",
  "NEW RELEASE":
    "Listed as a recent release available straight from the official storefront while first-run stock lasts.",
  "RECENT REPRESS":
    "Issued as a fresh repress, giving fans another chance to pick up an official edition without secondary-market markups.",
  "CLASSIC STAPLE":
    "Recognized as an enduring catalog staple from the band's discography and a cornerstone item for dedicated listeners.",
  "IN STOCK":
    "Currently listed as in stock and ready to order through the band's official label or merch distributor.",
};

function describeFormatDetail(item: CatalogItem): string {
  const titleLower = item.item_title.toLowerCase();

  switch (item.category) {
    case "Vinyl": {
      if (titleLower.includes("box")) {
        return "multi-LP vinyl box set crafted for physical media collectors";
      }
      if (titleLower.includes("gatefold")) {
        return "gatefold vinyl LP edition built for analog playback and physical artwork presentation";
      }
      if (titleLower.includes("colored") || titleLower.includes("gold")) {
        return "limited colored vinyl LP pressing aimed at collectors of physical underground releases";
      }
      if (titleLower.includes("repress")) {
        return "official vinyl LP repress restoring a sought-after pressing to active label distribution";
      }
      return "official vinyl LP pressing intended for turntable listening and archival collecting";
    }
    case "CD": {
      if (titleLower.includes("digibook")) {
        return "Digibook CD edition combining physical compact disc audio with expanded booklet packaging";
      }
      if (titleLower.includes("digipak")) {
        return "Digipak CD edition housed in printed card packaging for compact physical collections";
      }
      if (titleLower.includes("jewelcase")) {
        return "classic jewelcase CD edition suited for durable shelf storage and lossless playback";
      }
      return "official compact disc release formatted for physical music collections";
    }
    case "Merch": {
      if (titleLower.includes("hoodie")) {
        return "official band hoodie designed for everyday wear, live shows, and cold-weather layering";
      }
      if (titleLower.includes("t-shirt") || titleLower.includes("shirt")) {
        return "official band t-shirt featuring licensed artwork for concerts and daily rotation";
      }
      return "official band apparel piece produced under license for fans and supporters";
    }
    case "Patch": {
      if (titleLower.includes("backpatch")) {
        return "woven backpatch sized as a centerpiece for battle jackets, vests, and heavy denim";
      }
      return "embroidered woven patch made for customizing battle jackets, vests, backpacks, and gig bags";
    }
    default:
      return `official ${item.category.toLowerCase()} item distributed for fans and collectors`;
  }
}

function describeAudience(item: CatalogItem): string {
  const genreLower = item.genre.toLowerCase();

  switch (item.category) {
    case "Vinyl":
    case "CD":
      return `It is geared toward dedicated ${genreLower} listeners and physical-format collectors who want authentic ${item.country} underground releases straight from the source.`;
    case "Merch":
      return `It is made for followers of ${item.band} and the wider ${item.country} ${genreLower} scene looking to support the band through licensed apparel rather than unauthorized prints.`;
    case "Patch":
      return `It appeals to fans of ${item.country} ${genreLower} and patch collectors building authentic vests or jackets with official label-backed merchandise.`;
    default:
      return `It is suited for collectors and listeners following ${item.band} and the ${item.country} ${genreLower} underground.`;
  }
}

function withIndefiniteArticle(phrase: string): string {
  const article = /^[aeiou]/i.test(phrase) ? "an" : "a";
  return `${article} ${phrase}`;
}

export function buildItemSeoContent(item: CatalogItem): ItemSeoContent {
  const formatPhrase = withIndefiniteArticle(describeFormatDetail(item));
  const statusDetail =
    STATUS_DESCRIPTIONS[item.status] ??
    `Listed with a current catalog status of ${item.status} through official distribution.`;
  const audienceSentence = describeAudience(item);

  const overviewParagraphs = [
    `${item.band} is a ${item.genre} act from ${item.country}, and ${item.item_title} is ${formatPhrase}. This official ${item.category.toLowerCase()} release is sold directly by ${item.label_or_store}, keeping orders tied to an authorized label or band storefront instead of resellers or bootlegs.`,
    `${statusDetail} ${audienceSentence}`,
  ];

  const faqs: ItemFaq[] = [
    {
      question: `Where can I buy ${item.band} – ${item.item_title}?`,
      answer: `Order ${item.band} – ${item.item_title} directly through ${item.label_or_store}, the official storefront listed for this entry. The Check Official Store button above links straight to ${item.label_or_store} with no reseller markup.`,
    },
    {
      question: `What format or type is this ${item.band} release?`,
      answer: `This entry is listed under ${item.category} as ${item.item_title}, ${formatPhrase}. Rooted in ${item.country}'s ${item.genre} scene, it is an official release from ${item.label_or_store}.`,
    },
    {
      question: `How do I check stock and shipping for ${item.item_title}?`,
      answer: `Current status is ${item.status}. Since underground ${item.category.toLowerCase()} pressings and merch runs can sell out quickly, use the Check Official Store link to confirm live stock, pricing, and shipping options at ${item.label_or_store}.`,
    },
  ];

  return {
    aboutHeading: `About ${item.band} – ${item.item_title}`,
    overviewHeading: "Release & Merch Overview",
    overviewParagraphs,
    faqHeading: `${item.band} ${item.item_title} – Buying Guide & FAQ`,
    faqs,
  };
}
