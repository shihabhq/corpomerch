import type { Metadata } from "next";
import { Clock4, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { JsonLd } from "@/components/shared/JsonLd";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Breadcrumb, ButtonLink, Container, Section } from "@/components/ui";
import type { ContactInfo } from "@/data/site";
import { getContact } from "@/lib/queries";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const contact = await getContact();
  return buildMetadata({
    title: "Contact CorpoMerch in Panthapath, Dhaka",
    description: `Ask CorpoMerch for a quotation. WhatsApp or call ${contact.phoneDisplay}, or visit our office at Concept Tower, Panthapath, Dhaka. Open Saturday to Thursday.`,
    path: "/contact",
  });
}

const getChannels = (contact: ContactInfo) => [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: contact.phoneDisplay,
    // No address of its own: WhatsAppLink makes it.
    href: null,
    hint: "Fastest, usually answered within a couple of hours",
  },
  {
    icon: Phone,
    label: "Phone",
    value: contact.phoneDisplay,
    href: contact.phoneHref,
    hint: "During business hours",
  },
  {
    icon: Mail,
    label: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
    hint: "For purchase orders and formal quotes",
  },
];

export default async function ContactPage() {
  const contact = await getContact();

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ])}
      />

      <Container>
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        />
      </Container>

      <Container className="pb-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Get in touch
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Tell us what you need, how many, and when you need it by. That is
            usually enough for us to come back with a firm price the same day.
          </p>
        </div>
      </Container>

      <Section className="pt-6">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div className="space-y-3">
              {getChannels(contact).map((channel) => {
                const className =
                  "group flex items-start gap-4 rounded-xl border border-line bg-white p-4 shadow-sm transition-all sm:p-5 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg active:scale-[0.99]";
                const body = (
                  <>
                    <span
                      className={
                        channel.href === null
                          ? "flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/10 text-[#1da851]"
                          : "flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand"
                      }
                    >
                      <channel.icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                        {channel.label}
                      </p>
                      <p className="mt-0.5 text-base [overflow-wrap:anywhere] font-semibold text-ink transition-colors group-hover:text-brand">
                        {channel.value}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {channel.hint}
                      </p>
                    </div>
                  </>
                );
                return channel.href === null ? (
                  <WhatsAppLink
                    key={channel.label}
                    context="contact"
                    className={className}
                  >
                    {body}
                  </WhatsAppLink>
                ) : (
                  <a
                    key={channel.label}
                    href={channel.href}
                    className={className}
                  >
                    {body}
                  </a>
                );
              })}

              <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
                <span className="flex size-11 items-center justify-center rounded-lg bg-brand-tint text-brand">
                  <Clock4 className="size-5" aria-hidden />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                  Business hours
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {contact.hours}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Friday closed. Urgent event deadlines: message on WhatsApp any
                  time and we will pick it up.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <span className="flex size-11 items-center justify-center rounded-lg bg-brand-tint text-brand">
                <MapPin className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                Visit the office
              </h2>
              <address className="mt-2 text-sm not-italic leading-relaxed text-body">
                {contact.addressLine}
                <br />
                {contact.addressCity}
              </address>

              <a
                href={contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-white px-4 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
              >
                <MapPin className="size-4 text-brand" aria-hidden />
                Open in Google Maps
              </a>

              <div className="mt-6 rounded-lg bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">
                  What to include in your first message
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-body">
                  {[
                    "What you need (or a link to the product page)",
                    "Quantity, or a rough range",
                    "The date you need it delivered by",
                    "Whether artwork is ready, or you need design",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <ButtonLink
                href="/request-quote"
                size="lg"
                fullWidth
                className="mt-5"
              >
                Choose your items
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
