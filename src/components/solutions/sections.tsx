import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { KitBuilder } from "@/components/quote/KitBuilder";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Accordion } from "@/components/shared/Faq";
import {
  Breadcrumb,
  buttonClasses,
  Container,
  H2,
  textLink,
} from "@/components/ui";
import type { Solution } from "@/data/solutions";
import { jobPhotoCrop } from "@/lib/job-photo";
import { toKitGroup } from "@/lib/picked";
import type { getPortfolioItems } from "@/lib/queries";
import { assetUrl } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";
import type { ProductCardDTO } from "@/types/catalog";

/** Sections shared by the solution pages and the corporate gifts page. */

export function SolutionHero({
  solution,
  crumbs,
}: {
  solution: Solution;
  crumbs: { label: string; href?: string }[];
}) {
  const { illustration, photo } = solution;
  return (
    <Container className="pb-10 md:pb-14">
      <Breadcrumb items={crumbs} />
      <div className="mt-2 grid gap-7 md:mt-4 md:grid-cols-2 md:items-center md:gap-10 lg:gap-12">
        <div>
          <h1 className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {solution.heading}
          </h1>
          <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-body">
            {solution.intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#build" className={buttonClasses({ size: "lg" })}>
              {solution.itemsTitle}
            </a>
            {/* Phones have this one in the bar at the bottom of the screen. */}
            <WhatsAppLink
              quotation
              context="solution"
              about={solution.name.toLowerCase()}
              className={buttonClasses({
                variant: "outline",
                size: "lg",
                className: "hidden md:inline-flex",
              })}
            >
              <MessageCircle className="size-5 text-[#1da851]" aria-hidden />
              Request a quotation
            </WhatsAppLink>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
          <Image
            src={illustration?.src ?? assetUrl(photo.path)!}
            alt={illustration?.alt ?? photo.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1280px) 600px, (min-width: 768px) 48vw, 100vw"
            className={cn(
              "object-cover",
              !illustration && jobPhotoCrop(photo.path)
            )}
          />
        </div>
      </div>
    </Container>
  );
}

export function SolutionBuilder({
  solution,
  products,
}: {
  solution: Solution;
  products: ProductCardDTO[];
}) {
  return (
    <section
      id="build"
      aria-labelledby="items-title"
      className="scroll-mt-16 bg-surface lg:scroll-mt-[72px]"
    >
      <div className={cn(CONTAINER, "py-12 md:py-16")}>
        <h2 id="items-title" className={H2}>
          {solution.itemsTitle}
        </h2>
        <p className="mb-6 mt-3 max-w-[40rem] text-base leading-relaxed text-body md:mb-8">
          {solution.itemsIntro}
        </p>
        <KitBuilder groups={[toKitGroup(solution, products)]} />
      </div>
    </section>
  );
}

/** Everything worth reading, folded so that the page stays easy to scan. */
export function SolutionDetails({ solution }: { solution: Solution }) {
  return (
    <section
      aria-labelledby="advice-title"
      className={cn(
        CONTAINER,
        "grid gap-12 border-t border-line py-14 md:py-20 lg:grid-cols-2"
      )}
    >
      <div>
        <h2
          id="advice-title"
          className="mb-5 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        >
          {solution.adviceTitle}
        </h2>
        <Accordion items={solution.advice} />
      </div>
      <div className="space-y-12">
        <div>
          <h2 className="mb-5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            About each item
          </h2>
          <Accordion
            items={solution.items.map((i) => ({ title: i.name, body: i.body }))}
          />
        </div>
        <div>
          <h2 className="mb-5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Common questions
          </h2>
          <Accordion
            items={solution.faqs.map((f) => ({
              title: f.question,
              body: f.answer,
            }))}
          />
        </div>
      </div>
    </section>
  );
}

/** Real photos of finished jobs, one row for each job. */
export function DeliveredWork({
  jobs,
}: {
  jobs: Awaited<ReturnType<typeof getPortfolioItems>>;
}) {
  if (jobs.length === 0) return null;
  return (
    <section
      aria-labelledby="jobs-title"
      className={cn(CONTAINER, "py-14 md:py-20")}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <h2 id="jobs-title" className={H2}>
          Work we have delivered
        </h2>
        <Link href="/portfolio" className={textLink}>
          All our work
        </Link>
      </div>
      <ul className="mt-8 space-y-12 md:mt-10">
        {jobs.map((job) => (
          <li key={job.id} className="group relative">
            <h3 className="text-lg font-semibold text-ink sm:text-xl">
              <Link
                href={`/portfolio/${job.slug}`}
                className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
              >
                {job.client ?? job.title}
              </Link>
            </h3>
            {job.summary ? (
              <p className="mt-1 line-clamp-2 max-w-[44rem] text-base leading-relaxed text-body">
                {job.summary}
              </p>
            ) : null}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {job.gallery.slice(0, 4).map((photo) => (
                <div
                  key={photo.storagePath}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt"
                >
                  <Image
                    src={assetUrl(photo.storagePath)!}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1280px) 296px, (min-width: 768px) 23vw, 46vw"
                    placeholder={photo.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={photo.blurDataUrl}
                    className={cn(
                      "object-cover",
                      jobPhotoCrop(photo.storagePath)
                    )}
                  />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
