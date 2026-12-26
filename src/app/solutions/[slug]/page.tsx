import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { JobList } from "@/components/portfolio/JobList";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Faq } from "@/components/shared/Faq";
import { JsonLd } from "@/components/shared/JsonLd";
import {
  Breadcrumb,
  ButtonLink,
  buttonClasses,
  Container,
  H2,
  textLink,
} from "@/components/ui";
import { SOLUTIONS, solutionPath } from "@/data/solutions";
import { jobPhotoCrop } from "@/lib/job-photo";
import { getPortfolioItems, getProductFacts } from "@/lib/queries";
import {
  breadcrumbSchema,
  buildMetadata,
  notFoundMetadata,
  serviceSchema,
} from "@/lib/seo";
import { assetUrl } from "@/lib/storage";
import { cn, CONTAINER, formatLeadTime, formatQty } from "@/lib/utils";

export const revalidate = 3600;

export function generateStaticParams() {
  return SOLUTIONS.map(({ slug }) => ({ slug }));
}

const findSolution = (slug: string) => SOLUTIONS.find((s) => s.slug === slug);

export async function generateMetadata(
  props: PageProps<"/solutions/[slug]">,
): Promise<Metadata> {
  const solution = findSolution((await props.params).slug);
  if (!solution) return notFoundMetadata("Page not found");
  return buildMetadata({
    title: solution.title,
    description: solution.description,
    path: solutionPath(solution.slug),
    images: [assetUrl(solution.photo.path)!],
  });
}

export default async function SolutionPage(
  props: PageProps<"/solutions/[slug]">,
) {
  const solution = findSolution((await props.params).slug);
  if (!solution) notFound();

  const path = solutionPath(solution.slug);
  const requestHref = `/request-quote?for=${solution.useCase}`;
  const [facts, portfolio] = await Promise.all([
    getProductFacts(solution.items.flatMap((i) => i.product ?? [])),
    getPortfolioItems(),
  ]);
  const jobs = portfolio.filter((job) => solution.jobs.includes(job.slug));

  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: solution.name,
            description: solution.description,
            path,
          }),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: solution.name, url: path },
          ]),
        ]}
      />

      <Container className="pb-14 md:pb-20">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: solution.name }]}
        />
        <div className="mt-4 grid gap-10 md:mt-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            <h1 className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {solution.heading}
            </h1>
            <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-body">
              {solution.intro}
            </p>
            {/* Phones have both in the bar at the bottom of the screen. */}
            <div className="mt-8 hidden flex-wrap gap-3 md:flex">
              <ButtonLink href={requestHref} size="lg">
                Request a quotation
              </ButtonLink>
              <WhatsAppLink
                context="solution"
                about={solution.name.toLowerCase()}
                className={buttonClasses({ variant: "outline", size: "lg" })}
              >
                WhatsApp us
              </WhatsAppLink>
            </div>
          </div>
          <figure className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
              <Image
                src={assetUrl(solution.photo.path)!}
                alt={solution.photo.alt}
                fill
                priority
                sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 100vw"
                className={cn("object-cover", jobPhotoCrop(solution.photo.path))}
              />
            </div>
            <figcaption className="mt-3 text-sm text-muted">
              <Link
                href={solution.photo.href}
                className="underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                {solution.photo.caption}
              </Link>
            </figcaption>
          </figure>
        </div>
      </Container>

      <section aria-labelledby="items-title" className="bg-surface">
        <div
          className={cn(
            CONTAINER,
            "grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-12",
          )}
        >
          <div className="lg:col-span-4">
            <h2 id="items-title" className={H2}>
              {solution.itemsTitle}
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-body">
              {solution.itemsIntro}
            </p>
          </div>
          <ul className="lg:col-span-8">
            {solution.items.map((item) => {
              // Missing when the product is no longer published.
              const product = item.product ? facts.get(item.product) : undefined;
              const lead = product
                ? formatLeadTime(
                    product.leadTimeDaysMin,
                    product.leadTimeDaysMax,
                  )
                : null;
              return (
                <li
                  key={item.name}
                  className="grid gap-x-8 gap-y-2 border-t border-line-strong py-5 sm:grid-cols-[1fr_13rem]"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-ink">
                      {product ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        item.name
                      )}
                    </h3>
                    <p className="mt-1 text-base leading-relaxed text-body">
                      {item.body}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed tabular-nums text-muted sm:pt-1">
                    {product?.effectiveMoq ? (
                      <span className="block">
                        From{" "}
                        {formatQty(
                          product.effectiveMoq,
                          product.unit,
                          product.unitLabel,
                        )}
                      </span>
                    ) : null}
                    {lead ? <span className="block">{lead}</span> : null}
                    {product ? null : "Priced from your brief"}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="advice-title"
        className={cn(
          CONTAINER,
          "grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-12",
        )}
      >
        <h2 id="advice-title" className={cn(H2, "lg:col-span-4")}>
          {solution.adviceTitle}
        </h2>
        <div className="space-y-10 lg:col-span-8">
          {solution.advice.map((item) => (
            <div key={item.title}>
              <h3 className="text-xl font-semibold tracking-tight text-ink">
                {item.title}
              </h3>
              <p className="mt-2 max-w-[40rem] text-base leading-relaxed text-body">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {jobs.length > 0 ? (
        <section
          aria-labelledby="jobs-title"
          className={cn(CONTAINER, "border-t border-line py-16 md:py-24")}
        >
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 md:mb-12">
            <h2 id="jobs-title" className={H2}>
              Work we have delivered
            </h2>
            <Link href="/portfolio" className={textLink}>
              All our work
            </Link>
          </div>
          <JobList jobs={jobs} columns={2} />
        </section>
      ) : null}

      <section aria-labelledby="faq-title" className="bg-surface">
        <div
          className={cn(
            CONTAINER,
            "grid gap-8 py-16 md:py-24 lg:grid-cols-12 lg:gap-12",
          )}
        >
          <h2 id="faq-title" className={cn(H2, "lg:col-span-4")}>
            Common questions
          </h2>
          <div className="lg:col-span-8">
            <Faq items={solution.faqs} />
          </div>
        </div>
      </section>

      <MobileActionBar
        href={requestHref}
        context="solution-bar"
        about={solution.name.toLowerCase()}
      />
    </>
  );
}
