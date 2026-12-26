import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { KitBar } from "@/components/quote/KitBar";
import { JsonLd } from "@/components/shared/JsonLd";
import {
  DeliveredWork,
  SolutionBuilder,
  SolutionDetails,
  SolutionHero,
} from "@/components/solutions/sections";
import { SOLUTIONS, solutionPath } from "@/data/solutions";
import { getPortfolioItems, listProducts } from "@/lib/queries";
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
  const [products, portfolio] = await Promise.all([
    listProducts(),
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
      />
      <SolutionBuilder solution={solution} products={products} />
      <DeliveredWork jobs={jobs} />
      <SolutionDetails solution={solution} />

      <KitBar context="solution-bar" about={solution.name.toLowerCase()} />
    </>
  );
}
