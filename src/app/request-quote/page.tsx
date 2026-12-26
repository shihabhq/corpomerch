import type { Metadata } from "next";

import { BriefForm } from "@/components/quote/BriefForm";
import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container } from "@/components/ui";
import { getBriefCatalogue } from "@/lib/queries";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Request a Quotation",
  description:
    "Tell us what it is for, how many you need and who you are. Your brief goes to CorpoMerch on WhatsApp, and we reply with a quotation.",
  path: "/request-quote",
});

export default async function RequestQuotePage() {
  const catalogue = await getBriefCatalogue();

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
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Request a quotation
        </h1>
        <p className="mt-2 mb-8 text-base leading-relaxed text-body">
          Four quick answers. We write them out as a WhatsApp message for you to
          send, and reply there with your quotation.
        </p>
        <BriefForm catalogue={catalogue} />
      </div>
    </Container>
  );
}
