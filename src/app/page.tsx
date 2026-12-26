import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ClientLogos } from "@/components/home/ClientLogos";
import { Hero } from "@/components/home/Hero";
import { JobList } from "@/components/portfolio/JobList";
import { Faq } from "@/components/shared/Faq";
import { Steps } from "@/components/shared/Steps";
import { H2, textLink } from "@/components/ui";
import { HOME_FAQS, NEEDS, PROCUREMENT_FACTS } from "@/data/home";
import { getCategoryTree, getPortfolioItems } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { cn, CONTAINER } from "@/lib/utils";

export const revalidate = 3600;

const TITLE = "Corporate Merchandise Supplier in Bangladesh";

export const metadata: Metadata = {
  ...buildMetadata({
    title: TITLE,
    description:
      "One vendor for all of your company's branded merchandise: welcome kits, corporate gifts, event kits, ID cards and campaign materials, delivered across Bangladesh.",
    path: "/",
  }),
  // The layout's title template does not apply to the page beside it.
  title: { absolute: `${TITLE} | CorpoMerch` },
};

const SECTION = cn(CONTAINER, "py-16 md:py-24");

export default async function HomePage() {
  const [categories, portfolio] = await Promise.all([
    getCategoryTree(),
    getPortfolioItems(),
  ]);
  // Those marked for the homepage in the admin first, then the usual order.
  const jobs = [...portfolio]
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 3);

  return (
    <>
      <Hero />
      <ClientLogos />

      <section aria-labelledby="needs-title" className="bg-surface">
        <div className={SECTION}>
          <h2 id="needs-title" className={H2}>
            What do you need it for?
          </h2>
          <ul className="mt-8 border-t border-line-strong md:mt-12">
            {NEEDS.map((need) => (
              <li key={need.title} className="border-b border-line-strong">
                <Link
                  href={need.href}
                  className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[5fr_6fr_auto] md:items-baseline md:py-7"
                >
                  <span className="flex items-baseline justify-between gap-4 text-xl font-semibold tracking-tight text-ink group-hover:text-brand md:text-2xl">
                    {need.title}
                    <ArrowRight
                      className="size-5 shrink-0 self-center md:hidden"
                      aria-hidden
                    />
                  </span>
                  <span className="max-w-[34rem] text-base leading-relaxed text-body">
                    {need.body}
                  </span>
                  <ArrowRight
                    className="hidden size-6 self-center text-ink transition-transform group-hover:translate-x-1 group-hover:text-brand md:block"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {jobs.length > 0 ? (
        <section aria-labelledby="work-title" className={SECTION}>
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 md:mb-12">
            <h2 id="work-title" className={H2}>
              Recent work
            </h2>
            <Link href="/portfolio" className={textLink}>
              All our work
            </Link>
          </div>
          <JobList jobs={jobs} />
        </section>
      ) : null}

      <Steps />

      <section aria-labelledby="supply-title" className={SECTION}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 id="supply-title" className={H2}>
              What we supply
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-body">
              If it can carry your logo and is not listed, ask us. We source
              items to order.
            </p>
            <p className="mt-5">
              <Link href="/products" className={textLink}>
                Browse all products
              </Link>
            </p>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
            {categories.map((category) => (
              <li key={category.id} className="border-t border-line py-4">
                <Link
                  href={`/categories/${category.slug}`}
                  className="text-lg font-medium text-ink underline-offset-4 hover:text-brand hover:underline"
                >
                  {category.name}
                </Link>
                {category.children.length > 0 ? (
                  <p className="mt-0.5 text-sm text-muted">
                    {category.children.map((c) => c.name).join(", ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="procurement-title" className="bg-surface">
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

      <section aria-labelledby="faq-title" className={SECTION}>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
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
            <Faq items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* The closing call to action is the band above the footer. */}
    </>
  );
}
