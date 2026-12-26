import type { ReactNode } from "react";

import { JsonLd } from "@/components/shared/JsonLd";
import { Breadcrumb, Container } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/seo";

/** Breadcrumb, heading and opening text of an information page. */
export function PageIntro({
  name,
  path,
  heading,
  children,
}: {
  /** Short name for the breadcrumb. */
  name: string;
  path: string;
  heading: string;
  children?: ReactNode;
}) {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name, url: path },
        ])}
      />
      <Container className="pb-12 md:pb-16">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: name }]} />
        <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl md:mt-8 lg:text-5xl">
          {heading}
        </h1>
        {children ? (
          <div className="mt-5 max-w-[40rem] space-y-4 text-lg leading-relaxed text-body">
            {children}
          </div>
        ) : null}
      </Container>
    </>
  );
}
