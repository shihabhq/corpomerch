import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ProductListing } from "@/components/product/ProductListing";
import { SolutionLinks } from "@/components/solutions/SolutionLinks";
import {
  DeliveredWork,
  SolutionAdvice,
  SolutionHero,
  SolutionItems,
  SolutionQuestions,
} from "@/components/solutions/sections";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container } from "@/components/ui";
import { USE_CASES } from "@/data/brief";
import { CORPORATE_GIFTS, solutionLinksFor } from "@/data/solutions";
import { describeOrdering } from "@/lib/category-facts";
import {
  getAllCategorySlugs,
  getCategory,
  getCategoryTree,
  getPortfolioItems,
  getProductFacts,
  listProducts,
} from "@/lib/queries";
import { getRedirectTarget } from "@/lib/redirects";
import {
  breadcrumbSchema,
  buildMetadata,
  itemListSchema,
  notFoundMetadata,
} from "@/lib/seo";
import { assetUrl } from "@/lib/storage";

export const revalidate = 3600;

/** The one category with a written page around its product list. */
const findGuide = (slug: string) =>
  slug === CORPORATE_GIFTS.slug ? CORPORATE_GIFTS : null;

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/categories/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const category = await getCategory(slug);

  if (!category) return notFoundMetadata("Category not found");

  const guide = findGuide(slug);
  return buildMetadata({
    title:
      category.seoTitle ??
      guide?.title ??
      `${category.name} with Your Branding in Bangladesh`,
    description:
      category.seoDescription ??
      guide?.description ??
      category.description ??
      `${category.name} from CorpoMerch, printed with your branding and delivered across Bangladesh.`,
    path: `/categories/${category.slug}`,
    images: guide ? [assetUrl(guide.photo.path)!] : undefined,
  });
}

export default async function CategoryPage(
  props: PageProps<"/categories/[slug]">
) {
  const { slug } = await props.params;

  const category = await getCategory(slug);
  if (!category) {
    const target = await getRedirectTarget(`/categories/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }

  // Filters are applied in the browser, so this page can be cached.
  const [products, categories] = await Promise.all([
    listProducts({ categorySlug: slug }),
    getCategoryTree(),
  ]);
  const productSlugs = products.map((p) => p.slug);
  const guide = findGuide(slug);
  const [facts, linkedJobs, allJobs] = await Promise.all([
    getProductFacts([
      ...productSlugs,
      ...(guide?.items.flatMap((i) => i.product ?? []) ?? []),
    ]),
    getPortfolioItems(products.map((p) => p.id)),
    getPortfolioItems(),
  ]);
  const jobs = guide
    ? allJobs.filter((job) => guide.jobs.includes(job.slug))
    : (linkedJobs.length > 0 ? linkedJobs : allJobs).slice(0, 2);
  const solutionLinks = solutionLinksFor(productSlugs).filter(
    (link) => link.href !== `/categories/${slug}`,
  );
  const ordering = describeOrdering(
    productSlugs.flatMap((s) => facts.get(s) ?? [])
  );
  const requestHref = `/request-quote${
    USE_CASES.some((u) => u.value === slug) ? `?for=${slug}` : ""
  }`;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(category.parent
      ? [
          {
            label: category.parent.name,
            href: `/categories/${category.parent.slug}`,
          },
        ]
      : []),
    { label: category.name },
  ];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: category.name,
            description: guide?.intro ?? category.description ?? undefined,
            mainEntity: itemListSchema(products, category.name),
          },
          breadcrumbSchema(crumbs.map((c) => ({ name: c.label, url: c.href }))),
        ]}
      />

      {guide ? (
        <>
          <SolutionHero
            solution={guide}
            crumbs={crumbs}
            requestHref={requestHref}
          />
          <Container className="border-t border-line pt-10">
            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Corporate gift items
            </h2>
            <p className="mt-2 max-w-[40rem] text-base leading-relaxed text-body">
              {ordering}
            </p>
            {solutionLinks.length > 0 ? (
              <p className="mt-3 max-w-[40rem] text-base text-body">
                For new joiners, delegates or a campaign, see our{" "}
                <SolutionLinks links={solutionLinks} />.
              </p>
            ) : null}
          </Container>
        </>
      ) : (
        <>
          <Container>
            <Breadcrumb items={crumbs} />
          </Container>
          <Container className="pb-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {category.name}
            </h1>
            <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-body">
              {category.description} {ordering}
            </p>
            <p className="mt-3 max-w-[40rem] text-base text-body">
              Need more than one item? See our{" "}
              <SolutionLinks links={solutionLinks} />.
            </p>

            {category.children.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-2">
                {category.children.map((child) => (
                  <li key={child.slug}>
                    <Link
                      href={`/categories/${child.slug}`}
                      className="inline-flex items-center rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-body transition-colors hover:border-brand/30 hover:text-brand"
                    >
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </Container>
        </>
      )}

      <ProductListing
        products={products}
        categories={categories}
        lockedCategory={slug}
        emptyTitle={`Nothing in ${category.name} matches those filters`}
      />

      {guide ? (
        <>
          <SolutionItems solution={guide} facts={facts} />
          <SolutionAdvice solution={guide} />
        </>
      ) : null}
      <DeliveredWork jobs={jobs} />
      {guide ? <SolutionQuestions faqs={guide.faqs} /> : null}

      <MobileActionBar
        href={requestHref}
        context="category"
        about={category.name}
      />
    </>
  );
}
