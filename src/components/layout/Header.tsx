"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ListChecks, Search, X } from "lucide-react";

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
      {announcement ? (
        <div className="bg-ink text-white">
          <p className={cn(CONTAINER, "py-2 text-center text-[13px]")}>
            {announcement}
          </p>
        </div>
      ) : null}

      <header
        ref={header}
        // A phone held sideways has no height to spare for it.
        className="sticky top-0 z-50 border-b border-line bg-white [@media(max-height:480px)]:relative"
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
              className="h-9 w-auto min-[360px]:h-11 lg:h-[52px]"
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
              // Below the header on phones and tablets, in its row on computers.
              <div
                id="search-panel"
                className="absolute inset-x-0 top-full border-b border-line bg-white p-4 shadow-lg sm:px-6 lg:static lg:w-96 lg:border-0 lg:p-0 lg:shadow-none xl:w-56"
              >
                <SearchForm autoFocus onSubmitted={() => setOpened(null)} />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => toggle("search")}
              aria-expanded={panel === "search"}
              aria-controls="search-panel"
              aria-label={panel === "search" ? "Close search" : "Search"}
              className="flex size-11 items-center justify-center rounded-lg text-ink hover:text-brand"
            >
              {panel === "search" ? (
                <X className="size-6 lg:size-5" aria-hidden />
              ) : (
                <Search className="size-6 lg:size-5" aria-hidden />
              )}
            </button>

            {/* Always there on phones. Wider screens show it once it has items. */}
            <Link
              href="/quote-list"
              className={cn(
                "relative flex size-11 items-center justify-center rounded-lg text-ink hover:text-brand",
                quoteCount === 0 && "md:hidden",
              )}
              aria-label={`Quote list, ${quoteCount} item${quoteCount === 1 ? "" : "s"}`}
            >
              <ListChecks className="size-6 lg:size-5" aria-hidden />
              {quoteCount > 0 ? (
                <span className="absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                  {quoteCount > 9 ? "9+" : quoteCount}
                </span>
              ) : null}
            </Link>

            {/* Phones have this button in the bar at the bottom of the screen. */}
            <WhatsAppLink
              quotation
              context="header-button"
              className={buttonClasses({
                size: "sm",
                className: "ml-1 hidden px-4 md:inline-flex lg:h-11",
              })}
            >
              Request a quotation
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
