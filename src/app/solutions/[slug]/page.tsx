import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { JsonLd } from "@/components/shared/JsonLd";
import {
  DeliveredWork,
  SolutionAdvice,
  SolutionHero,
  SolutionItems,
  SolutionQuestions,
} from "@/components/solutions/sections";
import { SOLUTIONS, solutionPath } from "@/data/solutions";
import { getPortfolioItems, getProductFacts } from "@/lib/queries";
import {
  breadcrumbSchema,
  buildMetadata,
  notFoundMetadata,
  serviceSchema,
} from "@/lib/seo";
import { assetUrl } from "@/lib/storage";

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

      <SolutionHero
        solution={solution}
        crumbs={[{ label: "Home", href: "/" }, { label: solution.name }]}
        requestHref={requestHref}
      />
      <SolutionItems solution={solution} facts={facts} />
      <SolutionAdvice solution={solution} />
      <DeliveredWork jobs={jobs} />
      <SolutionQuestions faqs={solution.faqs} />

      <MobileActionBar
        href={requestHref}
        context="solution-bar"
        about={solution.name.toLowerCase()}
      />
    </>
  );
}
