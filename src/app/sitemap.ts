import type { MetadataRoute } from "next";

import { SOLUTIONS, solutionPath } from "@/data/solutions";
import {
  getAllCategorySlugs,
  getAllPortfolioSlugs,
  getAllProductSlugs,
} from "@/lib/queries";
import { absoluteUrl } from "@/lib/url";

export const revalidate = 3600;

const STATIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  ...SOLUTIONS.map((s) => ({
    path: solutionPath(s.slug),
    priority: 0.9,
    changeFrequency: "monthly" as const,
  })),
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/procurement", priority: 0.7, changeFrequency: "yearly" },
  { path: "/request-quote", priority: 0.7, changeFrequency: "yearly" },
  { path: "/portfolio", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "yearly" },
  { path: "/clients", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/returns", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, portfolio] = await Promise.all([
    getAllProductSlugs(),
    getAllCategorySlugs(),
    getAllPortfolioSlugs(),
  ]);

  return [
    ...STATIC_ROUTES.map((route) => ({
      // No lastModified: these pages have no edit date in the database, and the
      // build time would be a false one.
      url: absoluteUrl(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories.map((c) => ({
      url: absoluteUrl(`/categories/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...portfolio.map((item) => ({
      url: absoluteUrl(`/portfolio/${item.slug}`),
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
