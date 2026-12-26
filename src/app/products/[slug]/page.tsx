import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { ProductConfigurator } from "@/components/product/ProductConfigurator";
import { JobList } from "@/components/portfolio/JobList";
import { ProductCard, ProductGrid } from "@/components/shared/ProductCard";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container, Section, SectionHeader } from "@/components/ui";
import {
  getAllProductSlugs,
  getPortfolioItems,
  getProductDetail,
  getRelatedProducts,
} from "@/lib/queries";
import { getRedirectTarget } from "@/lib/redirects";
import {
  breadcrumbSchema,
  buildMetadata,
  notFoundMetadata,
  productSchema,
} from "@/lib/seo";
import { fillPriceToken } from "@/lib/seo-text";
import { formatBDT, formatQty, toPlainText, truncate, unitLabel } from "@/lib/utils";
import type { SpecRow } from "@/types/catalog";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductDetail(slug);
  if (!product) return notFoundMetadata("Product not found");

  const priceLine =
    product.minUnitPrice !== null
      ? ` from ${formatBDT(product.minUnitPrice)} per ${unitLabel(product.unit, 1, product.unitLabel)}`
      : "";
  const moqLine = product.effectiveMoq
    ? ` MOQ ${formatQty(product.effectiveMoq, product.unit, product.unitLabel)}.`
    : "";

  // Same test as the page: a product quoted on request shows no price.
  const price =
    product.pricingMode !== "ON_REQUEST" && product.minUnitPrice !== null
      ? formatBDT(product.minUnitPrice)
      : null;

  const description =
    fillPriceToken(product.seoDescription, price) ??
    truncate(
      `${toPlainText(product.shortDescription ?? product.description ?? product.name)}${priceLine ? ` Available${priceLine}.` : ""}${moqLine}`,
      158,
    );

  const images = [
    ...product.sharedImages,
    ...product.options.flatMap((o) => o.values.flatMap((v) => v.images)),
  ]
    .slice(0, 4)
    .map((img) => img.url);

  return {
    ...buildMetadata({
      title:
        fillPriceToken(product.seoTitle, price) ??
        `${product.name}: Custom Printing & Bulk Pricing`,
      description,
      path: `/products/${product.slug}`,
      images,
    }),
    other: {
      ...(product.minUnitPrice !== null
        ? {
            "product:price:amount": String(product.minUnitPrice),
            "product:price:currency": product.currency,
          }
        : {}),
      "product:availability": "in stock",
      "product:condition": "new",
      "product:brand": "CorpoMerch",
      ...(product.categories.find((c) => c.isPrimary)
        ? { "product:category": product.categories.find((c) => c.isPrimary)!.name }
        : {}),
    },
  };
}

function SpecTable({ specs }: { specs: SpecRow[] }) {
  // Preserve the authored order; group headings are just runs of the same
  // `group` value, which is why specs is an array and not an object.
  const groups: { name: string | null; rows: SpecRow[] }[] = [];
  for (const row of specs) {
    const name = row.group ?? null;
    const last = groups.at(-1);
    if (last && last.name === name) last.rows.push(row);
    else groups.push({ name, rows: [row] });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <table className="w-full text-sm">
        <tbody>
          {groups.map((group, gi) => (
            <Fragment key={`group-${gi}`}>
              {group.name ? (
                <tr className="bg-surface">
                  <th
                    colSpan={2}
                    scope="colgroup"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-[0.08em] text-brand"
                  >
                    {group.name}
                  </th>
                </tr>
              ) : null}
              {group.rows.map((row, ri) => (
                <tr
                  key={`${gi}-${ri}`}
                  className="border-t border-line align-top"
                >
                  <th
                    scope="row"
                    className="w-2/5 px-4 py-3 text-left font-medium text-muted sm:w-1/3"
                  >
                    {row.key}
                  </th>
                  <td className="px-4 py-3 text-ink">{row.value}</td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  // Never read searchParams here: it would render the page on every request.
  // The configurator applies ?material=wood in the browser. Slug casing is
  // canonicalised by src/proxy.ts.
  const { slug } = await props.params;

  const product = await getProductDetail(slug);
  if (!product) {
    const target = await getRedirectTarget(`/products/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }

  const primary = product.categories.find((c) => c.isPrimary) ?? product.categories[0];
  const [related, usedIn, allJobs] = await Promise.all([
    getRelatedProducts(
      product.id,
      product.categories.map((c) => c.slug),
    ),
    getPortfolioItems([product.id]),
    getPortfolioItems(),
  ]);

  const jobs = (usedIn.length > 0 ? usedIn : allJobs).slice(0, 3);

  const allImages = [
    ...product.sharedImages,
    ...product.options.flatMap((o) => o.values.flatMap((v) => v.images)),
  ].map((i) => i.url);

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(primary?.parentSlug && primary.parentName
      ? [{ label: primary.parentName, href: `/categories/${primary.parentSlug}` }]
      : []),
    ...(primary ? [{ label: primary.name, href: `/categories/${primary.slug}` }] : []),
    { label: product.name },
  ];

  const schema = productSchema(product, allImages);

  return (
    <>
      <JsonLd
        data={[
          ...(schema ? [schema] : []),
          breadcrumbSchema(
            crumbs.map((c) => ({ name: c.label, url: c.href })),
          ),
        ]}
      />

      <Container>
        <Breadcrumb items={crumbs} />
      </Container>

      <Container className="pb-12">
        {/* The SEO text is only for the metadata, so keep it out of the page data. */}
        <ProductConfigurator
          product={{ ...product, seoTitle: null, seoDescription: null }}
        />
      </Container>

      {(product.specs.length > 0 || product.description) ? (
        <Section muted>
          <Container>
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
              {product.specs.length > 0 ? (
                <div>
                  <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    Specifications
                  </h2>
                  <SpecTable specs={product.specs} />
                </div>
              ) : null}

              {product.description ? (
                <div>
                  <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    About this product
                  </h2>
                  <div className="cm-prose rounded-xl border border-line bg-white p-5 text-sm sm:p-6">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {product.description}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : null}
            </div>

            {product.tags.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-line bg-white px-3 py-1 text-xs text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </Container>
        </Section>
      ) : null}

      {jobs.length > 0 ? (
        <Section>
          <Container>
            <SectionHeader
              title={usedIn.length > 0 ? "Jobs that used it" : "Work we have delivered"}
            />
            <JobList jobs={jobs} short />
          </Container>
        </Section>
      ) : null}

      {related.length > 0 ? (
        <Section className={jobs.length > 0 ? "border-t border-line" : undefined}>
          <Container>
            <SectionHeader title="More products" />
            <ProductGrid>
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </ProductGrid>
          </Container>
        </Section>
      ) : null}
    </>
  );
}

export const dynamicParams = true;
