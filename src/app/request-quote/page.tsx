import type { Metadata } from "next";
import Link from "next/link";

import { BriefDetails } from "@/components/quote/BriefDetails";
import { KitBar } from "@/components/quote/KitBar";
import { KitBuilder } from "@/components/quote/KitBuilder";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container } from "@/components/ui";
import { CORPORATE_GIFTS, SOLUTIONS } from "@/data/solutions";
import { toKitGroup, toKitItem } from "@/lib/picked";
import { listProducts } from "@/lib/queries";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Request a Quotation",
  description:
    "Tap the branded items you need, from welcome kits to event badges and gifts, and send the list to CorpoMerch on WhatsApp for one quotation.",
  path: "/request-quote",
});

export default async function RequestQuotePage() {
  const products = await listProducts();
  const [welcome, ...otherSolutions] = SOLUTIONS;
  const groups = [
    ...[welcome, CORPORATE_GIFTS, ...otherSolutions].map((solution) =>
      toKitGroup(solution, products)
    ),
    {
      useCase: "other",
      label: "All products",
      ideas: [],
      items: products.map((product) => toKitItem(product)),
    },
  ];

  return (
    <Container className="pb-16">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Request a quotation", url: "/request-quote" },
        ])}
      />
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Request a quotation" }]}
      />
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Request a quotation
        </h1>
        <p className="mt-2 mb-8 text-base leading-relaxed text-body">
          Tap everything you need. We write the list out as a WhatsApp message
          for you to send, and reply there with one quotation.
        </p>
        <KitBuilder groups={groups} />
        <div className="mt-8 max-w-2xl">
          <BriefDetails />
          <p className="mt-4 text-xs leading-relaxed text-muted">
            We save the list and details to prepare your quotation. See the{" "}
            <Link
              href="/privacy-policy"
              className="underline underline-offset-2"
            >
              privacy policy
            </Link>
            .
          </p>
        </div>
      </div>
      <KitBar context="request-page" onRequestPage />
    </Container>
  );
}
