import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { FOOTER_SECTIONS, SITE, type ContactInfo } from "@/data/site";
import { cn, CONTAINER } from "@/lib/utils";

const LINK = "text-white/75 hover:text-white hover:underline underline-offset-4";

export function Footer({ contact }: { contact: ContactInfo }) {
  return (
    <footer className="mt-auto">
      {/* The closing call to action of every page. */}
      <div className="border-t border-line">
        <div
          className={cn(
            CONTAINER,
            "flex flex-col gap-7 py-14 md:py-20 lg:flex-row lg:items-end lg:justify-between",
          )}
        >
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-ink lg:text-4xl">
              Tell us what you need
            </h2>
            <p className="mt-3 max-w-[34rem] text-base leading-relaxed text-body">
              Write to us on WhatsApp, or tap the items you need and send us the
              list. We usually reply within a couple of hours on working days.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <WhatsAppLink
              quotation
              context="footer"
              className={buttonClasses({ size: "lg" })}
            >
              <MessageCircle className="size-5" aria-hidden />
              Request a quotation
            </WhatsAppLink>
            <ButtonLink href="/request-quote" size="lg" variant="outline">
              Choose your items
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="bg-ink text-[15px] leading-relaxed text-white/75">
        <div
          className={cn(
            CONTAINER,
            "grid gap-x-8 gap-y-12 py-14 md:py-16 lg:grid-cols-12",
          )}
        >
          <div className="lg:col-span-4">
            <Image
              src="/assets/logo-white.png"
              alt="CorpoMerch"
              width={256}
              height={144}
              className="-ml-0.5 h-12 w-auto"
            />
            <p className="mt-3 max-w-xs">
              One vendor for all of your company&apos;s branded merchandise,
              delivered anywhere in Bangladesh.
            </p>
            <address className="mt-6 space-y-3.5 not-italic lg:space-y-2">
              <p>
                <a
                  href={contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {contact.addressLine}
                  <br />
                  {contact.addressCity}
                </a>
              </p>
              <p>
                <a href={contact.phoneHref} className={cn(LINK, "py-2")}>
                  {contact.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${contact.email}`}
                  className={cn(LINK, "py-2")}
                >
                  {contact.email}
                </a>
              </p>
              <p>{contact.hours}</p>
            </address>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_SECTIONS.map((section) => (
              <nav key={section.title} aria-label={section.title}>
                <h3 className="text-[15px] font-semibold text-white">
                  {section.title}
                </h3>
                <ul className="mt-2 lg:mt-3 lg:space-y-2">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(LINK, "block py-2 lg:inline lg:py-0")}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div
          className={cn(
            CONTAINER,
            "flex flex-wrap justify-between gap-x-8 gap-y-3 pb-8 text-sm",
          )}
        >
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          {contact.socials.length > 0 ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {contact.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(LINK, "py-3")}
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
