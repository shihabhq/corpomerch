import type { Metadata } from "next";

import { ProductListing } from "@/components/product/ProductListing";
import { KitBar } from "@/components/quote/KitBar";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container } from "@/components/ui";
import { getCategoryTree, listProducts } from "@/lib/queries";
import { breadcrumbSchema, buildMetadata, itemListSchema } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "All Products: Branded Merchandise and Print",
  description:
    "Every item we brand and print: ID cards, lanyards, pens, bottles, bags, certificates, magazines and banners, with minimums and indicative bulk prices.",
  path: "/products",
});

export default async function ProductsPage() {
  // Filters are applied in the browser, so this page can be cached.
  const [products, categories] = await Promise.all([
    listProducts(),
    getCategoryTree(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "All products",
            mainEntity: itemListSchema(products, "All products"),
          },
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Products", url: "/products" },
          ]),
        ]}
      />

      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
      </Container>

      <Container className="pb-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          All products
        </h1>
        <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-body">
          Everything we brand and print for companies, events and institutions
          in Bangladesh. Each product page shows its minimum quantity, production
          time and indicative bulk price. If an item is not here, send us a photo
          and we will look for it.
        </p>
      </Container>

      <ProductListing products={products} categories={categories} />
      <KitBar context="products" />
    </>
  );
}
