import type { Metadata } from "next";
import Link from "next/link";

import { JobList } from "@/components/portfolio/JobList";
import { KitBar } from "@/components/quote/KitBar";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageIntro } from "@/components/shared/PageIntro";
import { Container, textLink } from "@/components/ui";
import { getPortfolioItems } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/url";
import { cn } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Our Work: Merchandise Jobs We Delivered",
  description:
    "Finished jobs with photos: TEDxBUP event kits, 1,000 bags for RAZE, campaign coupons for Marico Bangladesh and a branded set for Stacked Ventures.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const jobs = await getPortfolioItems();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Our work",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: jobs.length,
            itemListElement: jobs.map((job, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: job.title,
              url: absoluteUrl(`/portfolio/${job.slug}`),
            })),
          },
        }}
      />

      <PageIntro name="Our work" path="/portfolio" heading="Work we have delivered.">
        <p>
          Every photo shows the real goods. Each job lists what we supplied and
          how it was made. See also{" "}
          <Link href="/clients" className={cn(textLink, "text-lg")}>
            all our clients
          </Link>
          .
        </p>
      </PageIntro>

      <Container className="pb-16 md:pb-24">
        <JobList jobs={jobs} columns={2} headingLevel="h2" priority />
      </Container>

      <KitBar context="portfolio" />
    </>
  );
}
