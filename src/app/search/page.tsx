import type { Metadata } from "next";

import { ProductListing } from "@/components/product/ProductListing";
import { KitBar } from "@/components/quote/KitBar";
import { Breadcrumb, Container } from "@/components/ui";
import { getCategoryTree, listProducts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

async function readQuery(props: PageProps<"/search">): Promise<string> {
  const raw = (await props.searchParams).q;
  return (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
}

export async function generateMetadata(
  props: PageProps<"/search">,
): Promise<Metadata> {
  const q = await readQuery(props);

  return buildMetadata({
    title: q ? `Search results for “${q}”` : "Search",
    description: q
      ? `Products matching “${q}” at CorpoMerch: customised corporate merchandise and print in Bangladesh.`
      : "Search the CorpoMerch catalogue of customised corporate merchandise and print.",
    path: q ? `/search?q=${encodeURIComponent(q)}` : "/search",
    // Every query repeats products that have a page of their own. robots.txt
    // must keep allowing /search, or Google never sees this noindex.
    noIndex: true,
  });
}

export default async function SearchPage(props: PageProps<"/search">) {
  const q = await readQuery(props);

  const [products, categories] = await Promise.all([
    q ? listProducts({ query: q }) : [],
    getCategoryTree(),
  ]);

  return (
    <>
      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      </Container>

      <Container className="pb-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {q ? (
            <>
              Results for <span className="text-brand">“{q}”</span>
            </>
          ) : (
            "Search the catalogue"
          )}
        </h1>
        {!q ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Use the search box at the top of the page, or browse by category.
          </p>
        ) : null}
      </Container>

      <ProductListing
        products={products}
        categories={categories}
        emptyTitle={q ? `Nothing found for “${q}”` : "Start typing to search"}
        emptyDescription="Try a shorter or more general term, such as “card”, “banner” or “bottle”. We also supply plenty that is not listed on the site, so it is always worth asking."
      />
      <KitBar context="search" />
    </>
  );
}
