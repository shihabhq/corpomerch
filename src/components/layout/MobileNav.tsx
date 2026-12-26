"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";

import { useContact } from "@/components/layout/ContactProvider";
import { SearchForm } from "@/components/layout/SearchForm";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { NAV_LINKS } from "@/data/site";
import { SOLUTION_LINKS } from "@/data/solutions";

const LINK = "block py-3 text-base font-medium text-ink";

/**
 * A native dialog, so the browser keeps the keyboard inside it, closes it with
 * Escape and returns the focus to the button.
 */
export function MobileNav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const contact = useContact();
  const close = () => dialog.current?.close();

  // Also covers the browser's back button.
  useEffect(() => dialog.current?.close(), [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-lg text-ink lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-6" aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        // Only the backdrop and links reach the dialog itself.
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as Element).closest("a"))
            close();
        }}
        className="m-0 h-dvh max-h-none w-[88vw] max-w-sm bg-white backdrop:bg-black/40"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-4 pr-2">
            <Image
              src="/assets/logo.png"
              alt="CorpoMerch"
              width={256}
              height={144}
              className="h-11 w-auto"
            />
            <button
              type="button"
              onClick={close}
              className="flex size-11 items-center justify-center rounded-lg text-ink"
              aria-label="Close menu"
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>

          <nav
            aria-label="Main"
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-5"
          >
            <SearchForm onSubmitted={close} />
            <p className="mt-6 text-sm text-muted">Solutions</p>
            <ul className="mt-1 divide-y divide-line border-b border-line">
              {SOLUTION_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {[
                ...NAV_LINKS,
                { href: "/clients", label: "Clients" },
                { href: "/faq", label: "Questions" },
                { href: "/contact", label: "Contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="shrink-0 space-y-2 border-t border-line p-4">
            <WhatsAppLink
              quotation
              context="menu"
              className={buttonClasses({ fullWidth: true })}
            >
              <MessageCircle className="size-4" aria-hidden />
              Request a quotation
            </WhatsAppLink>
            <div className="grid grid-cols-2 gap-2">
              <ButtonLink
                href="/request-quote"
                variant="outline"
                className="px-2"
              >
                Choose items
              </ButtonLink>
              <a
                href={contact.phoneHref}
                className={buttonClasses({
                  variant: "outline",
                  className: "px-2",
                })}
              >
                <Phone className="size-4" aria-hidden />
                Call us
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
