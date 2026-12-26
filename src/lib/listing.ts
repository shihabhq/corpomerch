import type { ProductCardDTO } from "@/types/catalog";

/**
 * Filtering and sorting for the listing pages. It runs in the browser so the
 * pages themselves can be served from cache.
 */

export type ListingSort =
  "featured" | "name" | "price-asc" | "price-desc" | "newest";

export interface ListingFilters {
  sort: ListingSort;
  unit?: string;
  minPrice?: number;
  maxPrice?: number;
  maxMoq?: number;
  hasOptions: boolean;
}

const SORT_KEYS: ListingSort[] = [
  "featured",
  "name",
  "price-asc",
  "price-desc",
  "newest",
];

const toNumber = (raw: string | null | undefined): number | undefined => {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
};

export function parseListingFilters(query: string): ListingFilters {
  const params = new URLSearchParams(query);
  const [min, max] = (params.get("price") ?? "").split("-");
  const sort = params.get("sort") as ListingSort;

  return {
    sort: SORT_KEYS.includes(sort) ? sort : "featured",
    unit: params.get("unit") ?? undefined,
    minPrice: toNumber(min),
    maxPrice: toNumber(max),
    maxMoq: toNumber(params.get("moq")),
    hasOptions: params.get("variants") === "1",
  };
}

/** A missing price sorts last in both directions. */
function byPrice(direction: 1 | -1) {
  return (a: ProductCardDTO, b: ProductCardDTO) => {
    if (a.minUnitPrice === null || b.minUnitPrice === null) {
      return Number(a.minUnitPrice === null) - Number(b.minUnitPrice === null);
    }
    return (
      (a.minUnitPrice - b.minUnitPrice) * direction ||
      a.name.localeCompare(b.name)
    );
  };
}

/** `products` must arrive in "featured" order, which is how the query sorts. */
export function applyListingFilters(
  products: ProductCardDTO[],
  filters: ListingFilters
): ProductCardDTO[] {
  const { sort, unit, minPrice, maxPrice, maxMoq, hasOptions } = filters;

  const matches = products.filter((p) => {
    if (unit && p.unit !== unit) return false;
    if (
      minPrice !== undefined &&
      (p.minUnitPrice === null || p.minUnitPrice < minPrice)
    )
      return false;
    if (
      maxPrice !== undefined &&
      (p.minUnitPrice === null || p.minUnitPrice > maxPrice)
    )
      return false;
    if (
      maxMoq !== undefined &&
      (p.effectiveMoq === null || p.effectiveMoq > maxMoq)
    )
      return false;
    if (hasOptions && !p.hasOptions) return false;
    return true;
  });

  switch (sort) {
    case "name":
      return matches.sort((a, b) => a.name.localeCompare(b.name));
    case "price-asc":
      return matches.sort(byPrice(1));
    case "price-desc":
      return matches.sort(byPrice(-1));
    case "newest":
      return matches.sort((a, b) =>
        (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")
      );
    default:
      return matches;
  }
}

/** The first `count` products, taking one per category before a second. */
export function pickVaried(
  products: ProductCardDTO[],
  count: number
): ProductCardDTO[] {
  const seen = new Map<string, number>();
  return products
    .map((product, index) => {
      const key = product.primaryCategory?.slug ?? "";
      const round = seen.get(key) ?? 0;
      seen.set(key, round + 1);
      return { product, index, round };
    })
    .sort((a, b) => a.round - b.round || a.index - b.index)
    .slice(0, count)
    .map(({ product }) => product);
}
