"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ListChecks, Search, X } from "lucide-react";

import { useContact } from "@/components/layout/ContactProvider";
import { MobileNav } from "@/components/layout/MobileNav";
import { SearchForm } from "@/components/layout/SearchForm";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { buttonClasses } from "@/components/ui";
import { NAV_LINKS } from "@/data/site";
import { SOLUTION_LINKS } from "@/data/solutions";
import { assetUrl } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";
import { useQuoteCount } from "@/store/quote-list";

const isAt = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export function Header({ announcement }: { announcement?: string | null }) {
  const pathname = usePathname();
  const quoteCount = useQuoteCount();
  const contact = useContact();
  const header = useRef<HTMLElement>(null);

  /** Remembers the page it was opened on, so a new page starts closed. */
  const [opened, setOpened] = useState<{
    panel: "solutions" | "search";
    on: string;
  } | null>(null);
  const panel = opened?.on === pathname ? opened.panel : null;
  const toggle = (next: "solutions" | "search") =>
    setOpened(panel === next ? null : { panel: next, on: pathname });

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpened(null);
      header.current
        ?.querySelector<HTMLElement>(`[aria-controls="${panel}-panel"]`)
        ?.focus();
    };
    // Focus covers the keyboard, pointer covers a tap on plain page text.
    const onOutside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setOpened(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [panel]);

  const inSolutions = SOLUTION_LINKS.some((l) => isAt(pathname, l.href));

  return (
    <>
      <div className={cn("bg-ink text-white", !announcement && "hidden lg:block")}>
        <div
          className={cn(
            CONTAINER,
            "flex items-center justify-center gap-6 py-2 text-[13px] lg:justify-between",
          )}
        >
          <p className="text-center">{announcement ?? contact.hours}</p>
          <p className="hidden shrink-0 gap-6 lg:flex">
            <a href={contact.phoneHref} className="hover:underline">
              {contact.phoneDisplay}
            </a>
            <WhatsAppLink context="header" className="hover:underline">
              WhatsApp us
            </WhatsAppLink>
          </p>
        </div>
      </div>

      <header
        ref={header}
        className="sticky top-0 z-50 border-b border-line bg-white"
      >
        <div
          className={cn(
            CONTAINER,
            "flex h-16 items-center gap-2 lg:h-[72px] lg:gap-6",
          )}
        >
          <MobileNav />

          <Link href="/" className="shrink-0" aria-label="CorpoMerch home">
            <Image
              src="/assets/logo.png"
              alt="CorpoMerch"
              width={256}
              height={144}
              loading="eager"
              className="h-11 w-auto lg:h-[52px]"
            />
          </Link>

          <nav
            aria-label="Main"
            className={cn(
              "hidden h-full lg:flex",
              // Smaller laptops have no room for the links and the search field.
              panel === "search" && "lg:hidden xl:flex",
            )}
          >
            <button
              type="button"
              onClick={() => toggle("solutions")}
              aria-expanded={panel === "solutions"}
              aria-controls="solutions-panel"
              className={cn(
                "flex items-center gap-1 px-3 text-[15px] -outline-offset-2 font-medium hover:text-brand",
                inSolutions || panel === "solutions" ? "text-brand" : "text-ink",
              )}
            >
              Solutions
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  panel === "solutions" && "rotate-180",
                )}
                aria-hidden
              />
            </button>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "flex items-center whitespace-nowrap px-3 text-[15px] -outline-offset-2 font-medium hover:text-brand",
                  isAt(pathname, link.href) ? "text-brand" : "text-ink",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            {panel === "search" ? (
              <div id="search-panel" className="hidden w-96 lg:block xl:w-56">
                <SearchForm autoFocus onSubmitted={() => setOpened(null)} />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => toggle("search")}
              aria-expanded={panel === "search"}
              aria-controls="search-panel"
              aria-label={panel === "search" ? "Close search" : "Search"}
              className="hidden size-11 items-center justify-center rounded-lg text-ink hover:text-brand lg:flex"
            >
              {panel === "search" ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Search className="size-5" aria-hidden />
              )}
            </button>

            {quoteCount > 0 ? (
              <Link
                href="/quote-list"
                className="relative flex size-11 items-center justify-center rounded-lg text-ink hover:text-brand"
                aria-label={`Quote list, ${quoteCount} item${quoteCount === 1 ? "" : "s"}`}
              >
                <ListChecks className="size-5" aria-hidden />
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">
                  {quoteCount > 9 ? "9+" : quoteCount}
                </span>
              </Link>
            ) : null}

            <WhatsAppLink
              quotation
              context="header-button"
              className={buttonClasses({
                size: "sm",
                className: "ml-1 px-3 sm:px-4 lg:h-11",
              })}
              aria-label="Request a quotation"
            >
              {/* The full text does not fit next to the list icon at 360px. */}
              <span className="sm:hidden">Quotation</span>
              <span className="hidden sm:inline">Request a quotation</span>
            </WhatsAppLink>
          </div>
        </div>

        {panel === "solutions" ? (
          <div
            id="solutions-panel"
            className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-lg lg:block"
          >
            <div className={cn(CONTAINER, "py-6")}>
              <ul className="grid grid-cols-4 gap-x-8">
                {SOLUTION_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpened(null)}
                      className="block text-lg font-semibold text-ink hover:text-brand"
                    >
                      <span className="relative mb-3 block aspect-[16/9] overflow-hidden rounded-lg bg-surface-alt">
                        <Image
                          src={assetUrl(link.picture)!}
                          alt=""
                          fill
                          sizes="290px"
                          className="object-cover object-top"
                        />
                      </span>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
