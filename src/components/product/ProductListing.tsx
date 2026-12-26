"use client";

import { useMemo } from "react";
import { PackageSearch } from "lucide-react";

import {
  FilterPanel,
  MobileFilters,
  SortSelect,
} from "@/components/product/ListingControls";
import { ProductCard, ProductGrid } from "@/components/shared/ProductCard";
import { ButtonLink, Container, EmptyState } from "@/components/ui";
import { applyListingFilters, parseListingFilters } from "@/lib/listing";
import { useUrlQuery } from "@/lib/url-query";
import type { CategoryTreeDTO, ProductCardDTO } from "@/types/catalog";

/**
 * Shared body for /products, /categories/[slug] and /search.
 *
 * Keeping one component means the three routes cannot drift apart — the
 * reference project ended up with three near-identical listing pages and only
 * one of them ever got the empty state.
 *
 * The server sends every matching product and the filters run here, so the
 * cached HTML lists the full range and a filter needs no request.
 */
export function ProductListing({
  products: allProducts,
  categories,
  lockedCategory,
  emptyTitle = "No products match those filters",
  emptyDescription = "Try widening the price band or clearing a filter. If you cannot find what you need, message us, we source well beyond what is listed here.",
}: {
  products: ProductCardDTO[];
  categories: CategoryTreeDTO[];
  lockedCategory?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const query = useUrlQuery();
  const products = useMemo(
    () => applyListingFilters(allProducts, parseListingFilters(query)),
    [allProducts, query],
  );
  const total = products.length;

  return (
    <Container className="py-8">
      <h2 className="sr-only">Product list</h2>
      <div className="flex gap-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-32">
            <FilterPanel categories={categories} lockedCategory={lockedCategory} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="shrink-0 text-sm text-muted">
              <span className="font-semibold tabular-nums text-ink">{total}</span>{" "}
              product{total === 1 ? "" : "s"}
            </p>
            <div className="flex min-w-0 items-center gap-2">
              <MobileFilters
                categories={categories}
                lockedCategory={lockedCategory}
                resultCount={total}
              />
              <SortSelect />
            </div>
          </div>

          {products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="size-10" />}
              title={emptyTitle}
              description={emptyDescription}
              action={
                <ButtonLink href="/products" variant="outline" size="sm">
                  Browse everything
                </ButtonLink>
              }
            />
          ) : (
            <ProductGrid>
              {products.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={i < 4}
                  sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                />
              ))}
            </ProductGrid>
          )}
        </div>
      </div>
    </Container>
  );
}
