import type { Metadata } from "next";

import { KitBar } from "@/components/quote/KitBar";
import { PageIntro } from "@/components/shared/PageIntro";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { buttonClasses, Container, H2 } from "@/components/ui";
import { COMPANY_CLAIMS } from "@/data/company";
import { SITE } from "@/data/site";
import { getContact } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Vendor Information for Procurement Teams",
  description:
    "Payment terms, quotation validity, proof and sample process, quality checks, delivery and reprint policy at CorpoMerch, a merchandise supplier in Dhaka.",
  path: "/procurement",
});

export default async function ProcurementPage() {
  const contact = await getContact();
  const terms = COMPANY_CLAIMS.filter((claim) => claim.confirmed);
  const details: [string, React.ReactNode][] = [
    ["Name", SITE.name],
    ["Supplies", "Branded merchandise, corporate gifts and print"],
    [
      "Address",
      <>
        {contact.addressLine}
        <br />
        {contact.addressCity}
      </>,
    ],
    [
      "Phone and WhatsApp",
      <a key="phone" href={contact.phoneHref} className="py-2.5 hover:underline">
        {contact.phoneDisplay}
      </a>,
    ],
    [
      "Email",
      <a
        key="email"
        href={`mailto:${contact.email}`}
        className="break-all py-2.5 hover:underline"
      >
        {contact.email}
      </a>,
    ],
    ["Hours", contact.hours],
  ];

  return (
    <>
      <PageIntro
        name="For procurement"
        path="/procurement"
        heading="How we work with procurement teams."
      >
        <p>
          Payment, samples, checks, delivery and reprints, on one page, so your
          team can review us as a vendor before asking for a quotation.
        </p>
        <p>
          <WhatsAppLink
            quotation
            context="procurement"
            className={buttonClasses({ size: "lg", className: "mt-2" })}
          >
            Request a quotation
          </WhatsAppLink>
        </p>
      </PageIntro>

      <Container className="grid gap-14 pb-16 md:pb-24 lg:grid-cols-12 lg:gap-12">
        <section aria-labelledby="terms-title" className="lg:col-span-8">
          <h2 id="terms-title" className={H2}>
            Terms and process
          </h2>
          <dl className="mt-8">
            {terms.map((term) => (
              <div
                key={term.label}
                className="grid gap-x-8 gap-y-1 border-t border-line-strong py-5 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-base font-semibold text-ink">
                  {term.label}
                </dt>
                <dd className="max-w-[38rem] text-base leading-relaxed text-body">
                  {term.body}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="vendor-title" className="lg:col-span-4">
          <h2
            id="vendor-title"
            className="text-xl font-semibold tracking-tight text-ink lg:mt-3"
          >
            Vendor details
          </h2>
          <dl className="mt-6 lg:mt-9">
            {details.map(([label, value]) => (
              <div key={label} className="border-t border-line py-3.5">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 text-base text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line pt-5 text-base leading-relaxed text-body">
            Does your enlistment form ask for something that is not here? Send
            it to us by email and we will tell you what we can provide.
          </p>
        </section>
      </Container>

      <KitBar context="procurement" />
    </>
  );
}
