import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { FOOTER_SECTIONS, SITE, type ContactInfo } from "@/data/site";
import { cn, CONTAINER } from "@/lib/utils";

export function Footer({ contact }: { contact: ContactInfo }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line bg-white">
      {/* Quote band — same white as the rest of the homepage, not a separate
          black slab. The WhatsApp green still gives the CTA its own weight. */}
      <div className="border-b border-line bg-white">
        <div
          className={cn(
            CONTAINER,
            "flex flex-col items-start gap-5 py-10 md:flex-row md:items-center md:justify-between md:py-12",
          )}
        >
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Tell us what you need
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Four quick answers and your brief is written out in WhatsApp. We
              usually reply within a couple of hours on working days.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <ButtonLink href="/request-quote" size="lg">
              Request a quotation
            </ButtonLink>
            <WhatsAppLink
              context="footer"
              className={buttonClasses({ variant: "outline", size: "lg" })}
            >
              <MessageCircle className="size-5 text-[#1da851]" aria-hidden />
              WhatsApp us
            </WhatsAppLink>
          </div>
        </div>
      </div>

      {/* Everything below the quote band is brand red, per the site's
          red-and-black-on-white palette — this is the one place red covers a
          whole section rather than punctuating it. */}
      <div className="footer-red bg-brand">
        <div className={cn(CONTAINER, "py-12")}>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            <div className="col-span-2 lg:col-span-2">
              <Image
                src="/assets/logo-white.png"
                alt="CorpoMerch"
                width={256}
                height={144}
                className="h-9 w-auto"
              />
              <p className="mt-4 max-w-sm text-[15px] font-medium leading-relaxed text-white/85">
                Customised corporate merchandise and print for events, offices and
                institutions across Bangladesh, from a single engraved card
                holder to a thousand-piece delegate kit.
              </p>

              <address className="mt-6 space-y-3 not-italic">
                <a
                  href={contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-[15px] font-medium text-white/85 transition-colors hover:text-white"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-white" aria-hidden />
                  <span>
                    {contact.addressLine}
                    <br />
                    {contact.addressCity}
                  </span>
                </a>
                <a
                  href={contact.phoneHref}
                  className="flex items-center gap-2.5 text-[15px] font-medium text-white/85 transition-colors hover:text-white"
                >
                  <Phone className="size-4 shrink-0 text-white" aria-hidden />
                  {contact.phoneDisplay}
                </a>
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2.5 text-[15px] font-medium text-white/85 transition-colors hover:text-white"
                >
                  <Mail className="size-4 shrink-0 text-white" aria-hidden />
                  {contact.email}
                </a>
              </address>

              {contact.socials.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {contact.socials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[15px] font-medium text-white/85 underline underline-offset-4 transition-colors hover:text-white"
                      >
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-white">
                  {section.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[15px] font-medium text-white/85 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/15">
          <div
            className={cn(
              CONTAINER,
              "flex flex-col items-center justify-between gap-3 py-5 sm:flex-row",
            )}
          >
            <p className="text-sm font-medium text-white/80">
              © {year} {SITE.name}. All rights reserved.
            </p>
            <p className="text-sm font-medium text-white/70">{contact.hours}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
