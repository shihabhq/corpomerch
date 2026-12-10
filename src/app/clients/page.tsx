import type { Metadata } from "next";

import { ClientGrid } from "@/components/home/ClientGrid";
import { Breadcrumb, ButtonLink, Container, Section } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Our Clients",
  description:
    "Organisations CorpoMerch has supplied with customised merchandise, print and event kits across Bangladesh.",
  path: "/clients",
});

export default function ClientsPage() {
  return (
    <>
      <Container>
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Clients" }]} />
      </Container>

      <Container className="pb-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Our clients
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Universities, clubs, agencies, manufacturers and event teams we&apos;ve
          produced merchandise and print for.
        </p>
      </Container>

      <Section className="pt-6">
        <Container>
          <ClientGrid />
          <div className="mt-10 text-center">
            <ButtonLink href="/contact">Work with us</ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
