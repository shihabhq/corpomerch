import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { KitBar } from "@/components/quote/KitBar";
import { PageIntro } from "@/components/shared/PageIntro";
import { Container, H2, textLink } from "@/components/ui";
import { CLIENTS, type ClientGroup } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Our Clients: Companies and Organisations We Supply",
  description:
    "Companies, brands and organisations in Bangladesh that CorpoMerch has supplied with branded merchandise, print and event kits.",
  path: "/clients",
});

const GROUPS: { group: ClientGroup; title: string }[] = [
  { group: "company", title: "Companies and brands" },
  { group: "organisation", title: "Organisations and events" },
  { group: "university", title: "Universities" },
];

/** The emblem is protected, so it is never recoloured. */
const KEEP_COLOUR = "Bangladesh Red Crescent Society";

export default function ClientsPage() {
  return (
    <>
      <PageIntro
        name="Clients"
        path="/clients"
        heading="Companies and organisations we have supplied."
      >
        <p>
          Companies, event teams and university clubs in Bangladesh. You can see
          finished jobs, with photos, in{" "}
          <Link href="/portfolio" className={cn(textLink, "text-lg")}>
            our work
          </Link>
          .
        </p>
      </PageIntro>

      <Container className="space-y-16 pb-16 md:space-y-20 md:pb-24">
        {GROUPS.map(({ group, title }) => (
          <section key={group} aria-labelledby={`${group}-title`}>
            <h2 id={`${group}-title`} className={H2}>
              {title}
            </h2>
            <ul className="mt-8 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-4">
              {CLIENTS.filter((c) => c.group === group).map((client) => {
                const logo = client.largeLogo ?? {
                  src: client.logo,
                  width: client.width,
                  height: client.height,
                };
                return (
                  <li
                    key={client.name}
                    className="flex h-36 items-center justify-center border-b border-r border-line p-7 sm:h-44 sm:p-10"
                  >
                    <Image
                      src={logo.src}
                      alt={client.name}
                      width={logo.width}
                      height={logo.height}
                      sizes="(min-width: 1024px) 220px, (min-width: 640px) 28vw, 40vw"
                      className={cn(
                        "max-h-full w-auto object-contain",
                        client.name !== KEEP_COLOUR && "grayscale",
                      )}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Container>

      <KitBar context="clients" />
    </>
  );
}
