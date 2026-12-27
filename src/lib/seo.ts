import type { Metadata } from "next";

import { SITE, type ContactInfo } from "@/data/site";
import { splitBrand } from "@/lib/seo-text";
import { absoluteUrl } from "@/lib/url";
import { toPlainText, truncate } from "@/lib/utils";
import type { ProductDetailDTO } from "@/types/catalog";

/**
 * Shown when a link is shared and the page has no photo of its own. Platforms
 * remember a picture by its address, so give a new picture a new file name.
 */
export const DEFAULT_OG_IMAGE = {
  url: absoluteUrl("/assets/share-2026.jpg"),
  width: 1200,
  height: 630,
  alt: "CorpoMerch, corporate merchandise supplier in Bangladesh",
};

// The <JsonLd> renderer lives in components/shared/JsonLd.tsx so this module
// stays JSX-free and importable from anywhere.

// ─── Organisation / site level ───────────────────────────────────────────────

export function organizationSchema(contact: ContactInfo) {
  // "Dhaka 1205, Bangladesh" is one field in the admin.
  const [, locality, postalCode] =
    contact.addressCity.match(/^([^,\d]+?)\s*(\d{4})?(?:,|$)/) ?? [];

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": absoluteUrl("/#organization"),
    name: SITE.name,
    description: SITE.description,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/assets/logo.png"),
    image: absoluteUrl("/assets/logo.png"),
    telephone: contact.phoneDisplay,
    email: contact.email,
    ...(contact.socials.length
      ? { sameAs: contact.socials.map((s) => s.url) }
      : {}),
    priceRange: "৳৳",
    currenciesAccepted: "BDT",
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.addressLine,
      addressLocality: locality ?? contact.addressCity,
      ...(postalCode ? { postalCode } : {}),
      addressCountry: "BD",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 23.7509,
      longitude: 90.3833,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Saturday",
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
        ],
        opens: "10:00",
        closes: "19:00",
      },
    ],
    areaServed: { "@type": "Country", name: "Bangladesh" },
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE.name,
    url: absoluteUrl("/"),
    publisher: { "@id": absoluteUrl("/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(items: { name: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: absoluteUrl(item.url) } : {}),
    })),
  };
}

// ─── Product ─────────────────────────────────────────────────────────────────

/**
 * AggregateOffer, not Offer — the price genuinely is a range across quantity
 * tiers and SKUs, and claiming a single price would be wrong. Returns null for
 * a product with no published price: Google treats a Product without an offer
 * as invalid, and we never invent a price.
 */
export function productSchema(product: ProductDetailDTO, imageUrls: string[]) {
  if (product.pricingMode === "ON_REQUEST" || product.minUnitPrice === null) {
    return null;
  }

  const offerCount = product.skus.filter(
    (s) => !s.priceOnRequest && s.priceTiers.length > 0
  ).length;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl(`/products/${product.slug}#product`),
    name: product.name,
    description: toPlainText(
      product.shortDescription ?? product.description ?? product.name
    ),
    image: imageUrls,
    sku: product.skus[0]?.skuCode ?? product.slug,
    category: product.categories.find((c) => c.isPrimary)?.name,
    brand: { "@type": "Brand", name: SITE.name },
    ...(product.specs.length
      ? {
          additionalProperty: product.specs.map((s) => ({
            "@type": "PropertyValue",
            name: s.key,
            value: s.value,
          })),
        }
      : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: product.currency,
      lowPrice: product.minUnitPrice,
      highPrice: product.maxUnitPrice ?? product.minUnitPrice,
      offerCount: Math.max(1, offerCount),
      availability: "https://schema.org/InStock",
      seller: { "@id": absoluteUrl("/#organization") },
      eligibleQuantity: product.effectiveMoq
        ? {
            "@type": "QuantitativeValue",
            minValue: product.effectiveMoq,
            unitText: product.unitLabel ?? product.unit.toLowerCase(),
          }
        : undefined,
    },
  };
}

export function itemListSchema(
  items: { name: string; slug: string }[],
  listName: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 20).map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(`/products/${item.slug}`),
    })),
  };
}

export function serviceSchema(service: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`${service.path}#service`),
    name: service.name,
    description: service.description,
    url: absoluteUrl(service.path),
    provider: { "@id": absoluteUrl("/#organization") },
    areaServed: { "@type": "Country", name: "Bangladesh" },
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

// ─── Metadata helper ─────────────────────────────────────────────────────────

/** For not-found.tsx files. Without it a 404 inherits the homepage's metadata. */
export const notFoundMetadata = (title: string): Metadata => ({
  title,
  description: "This page does not exist or has moved.",
  robots: { index: false, follow: true },
  openGraph: { title, images: [DEFAULT_OG_IMAGE] },
});

export function buildMetadata({
  title: rawTitle,
  description,
  path,
  images,
  noIndex,
}: {
  title: string;
  description: string;
  path: string;
  images?: string[];
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const { title, hasBrand } = splitBrand(rawTitle, SITE.name);
  const desc = truncate(toPlainText(description), 158);
  const shareImages = images?.length ? images : [DEFAULT_OG_IMAGE];

  return {
    // The layout template adds the brand, so skip it when it is already there.
    title: hasBrand ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: url },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      url,
      siteName: SITE.name,
      title,
      description: desc,
      locale: SITE.locale,
      images: shareImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: shareImages,
    },
  };
}
