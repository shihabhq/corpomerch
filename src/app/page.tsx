import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ClientLogos } from "@/components/home/ClientLogos";
import { Hero } from "@/components/home/Hero";
import { JobList } from "@/components/portfolio/JobList";
import { KitBar } from "@/components/quote/KitBar";
import { Accordion } from "@/components/shared/Faq";
import { ProductCard } from "@/components/shared/ProductCard";
import { Steps } from "@/components/shared/Steps";
import { buttonClasses, H2, textLink } from "@/components/ui";
import { HOME_FAQS, NEED_LINES, PROCUREMENT_FACTS } from "@/data/home";
import { SOLUTION_LINKS } from "@/data/solutions";
import { pickVaried } from "@/lib/listing";
import {
  getCategoryTree,
  getPortfolioItems,
  listProducts,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { assetUrl, PLACEHOLDER_IMAGE } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";
import type { CategoryTreeDTO, ProductCardDTO } from "@/types/catalog";

export const revalidate = 3600;

const TITLE = "Corporate Merchandise Supplier in Bangladesh";

export const metadata: Metadata = {
  ...buildMetadata({
    title: TITLE,
    description:
      "One vendor for all of your company's branded merchandise: welcome kits, corporate gifts, event kits, ID cards and campaign materials in Bangladesh.",
    path: "/",
  }),
  // The layout's title template does not apply to the page beside it.
  title: { absolute: `${TITLE} | CorpoMerch` },
};

const SECTION = cn(CONTAINER, "py-14 md:py-20");

/** A photo for a category: its first product, or the plain gift picture. */
function categoryPicture(
  category: CategoryTreeDTO,
  products: ProductCardDTO[]
) {
  const slugs = [category.slug, ...category.children.map((c) => c.slug)];
  const product = products.find(
    (p) => p.image && slugs.includes(p.primaryCategory?.slug ?? "")
  );
  if (product?.image) return { src: product.image.url, isProduct: true };
  return category.slug === "corporate-gifts"
    ? { src: "/illustrations/corporate-gifts.webp", isProduct: false }
    : { src: PLACEHOLDER_IMAGE, isProduct: true };
}

export default async function HomePage() {
  const [categories, portfolio, products] = await Promise.all([
    getCategoryTree(),
    getPortfolioItems(),
    listProducts(),
  ]);
  // Those marked for the homepage in the admin first, then the usual order.
  const jobs = [...portfolio]
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 3);

  return (
    <>
      <Hero slugs={new Set(products.map((p) => p.slug))} />
      <ClientLogos />

      <section aria-labelledby="products-title" className={SECTION}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <h2 id="products-title" className={H2}>
            Our products
          </h2>
          <Link href="/products" className={textLink}>
            See all products
          </Link>
        </div>
        <p className="mt-3 text-base text-body">
          Tap + on everything you need, then send the whole list on WhatsApp.
        </p>

        {/* Phones swipe through them sideways. */}
        <ul className="scrollbar-none mt-6 gap-x-3 gap-y-5 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-4 sm:grid sm:grid-cols-4 md:mt-8 lg:grid-cols-8">
          {categories.map((category) => {
            const picture = categoryPicture(category, products);
            return (
              <li
                key={category.id}
                className="max-sm:w-24 max-sm:shrink-0 max-sm:snap-start"
              >
                <Link
                  href={`/categories/${category.slug}`}
                  className="group block text-center"
                >
                  <span className="relative block aspect-square overflow-hidden rounded-full border border-line bg-white transition-colors group-hover:border-ink">
                    <Image
                      src={picture.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 136px, (min-width: 640px) 22vw, 96px"
                      className={
                        picture.isProduct
                          ? "object-contain p-3"
                          : "object-cover"
                      }
                    />
                  </span>
                  <span className="mt-2 block text-xs font-medium leading-snug text-ink group-hover:text-brand sm:text-sm">
                    {category.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 grid grid-cols-2 gap-3 max-md:[&>*:nth-child(n+9)]:hidden sm:gap-4 md:mt-10 md:grid-cols-4">
          {pickVaried(products, 12).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              sizes="(min-width: 1280px) 296px, (min-width: 768px) 23vw, 46vw"
            />
          ))}
        </div>
        <p className="mt-8 text-center">
          <Link
            href="/products"
            className={buttonClasses({ variant: "outline", size: "lg" })}
          >
            See all products
          </Link>
        </p>
      </section>

      <section aria-labelledby="needs-title" className="bg-surface">
        <div className={SECTION}>
          <h2 id="needs-title" className={H2}>
            What do you need it for?
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:mt-10 md:gap-6">
            {SOLUTION_LINKS.map((need) => (
              <li key={need.href} className="group relative">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt md:aspect-[16/9]">
                  <Image
                    src={assetUrl(need.picture)!}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 604px, 48vw"
                    className={cn(
                      "object-cover transition-transform duration-300 group-hover:scale-[1.02]",
                      !need.picture.startsWith("/") && "object-top"
                    )}
                  />
                </div>
                <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight text-ink sm:text-xl md:text-2xl">
                  <Link
                    href={need.href}
                    className="after:absolute after:inset-0 group-hover:text-brand"
                  >
                    {need.label}
                    <ArrowRight
                      className="ml-1.5 inline size-4 transition-transform group-hover:translate-x-1 md:size-5"
                      aria-hidden
                    />
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-body sm:text-base">
                  {NEED_LINES[need.label]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {jobs.length > 0 ? (
        <section aria-labelledby="work-title">
          <div className={SECTION}>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 md:mb-10">
              <h2 id="work-title" className={H2}>
                Recent work
              </h2>
              <Link href="/portfolio" className={textLink}>
                All our work
              </Link>
            </div>
            <JobList jobs={jobs} short />
          </div>
        </section>
      ) : null}

      <Steps />

      <section aria-labelledby="procurement-title">
        <div className={cn(CONTAINER, "py-12 md:py-16")}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <h2
              id="procurement-title"
              className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            >
              For procurement teams
            </h2>
            <Link href="/procurement" className={textLink}>
              Vendor information
            </Link>
          </div>
          <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCUREMENT_FACTS.map((fact) => (
              <div
                key={fact.label}
                className="border-t border-line-strong pt-4"
              >
                <dt className="text-sm text-muted">{fact.label}</dt>
                <dd className="mt-1 text-base font-medium text-ink">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="border-t border-line">
        <div className={cn(SECTION, "grid gap-8 lg:grid-cols-12 lg:gap-12")}>
          <div className="lg:col-span-4">
            <h2 id="faq-title" className={H2}>
              Common questions
            </h2>
            <p className="mt-5">
              <Link href="/faq" className={textLink}>
                All questions
              </Link>
            </p>
          </div>
          <div className="lg:col-span-8">
            <Accordion
              items={HOME_FAQS.map((f) => ({
                title: f.question,
                body: f.answer,
              }))}
            />
          </div>
        </div>
      </section>

      {/* The closing call to action is the band above the footer. */}
      <KitBar context="home-bar" />
    </>
  );
}
