import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, MessageCircle } from "lucide-react";

import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ButtonLink, buttonClasses } from "@/components/ui";
import { HERO_ITEMS } from "@/data/home";
import { cn, CONTAINER } from "@/lib/utils";

export function Hero({ slugs }: { slugs: Set<string> }) {
  return (
    <section className={cn(CONTAINER, "pb-12 pt-10 md:pb-16 md:pt-16")}>
      <div className="mx-auto max-w-4xl text-center">
        <p className="mb-4 text-base font-medium text-brand">
          Corporate merchandise supplier in Bangladesh
        </p>
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
          All your company&apos;s branded merchandise, from one vendor.
        </h1>
        <p className="mx-auto mt-5 max-w-[36rem] text-lg leading-relaxed text-body">
          We source it, print it, check it, pack it and deliver it anywhere in
          Bangladesh.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 md:flex-row">
          {/* Phones have this one in the bar at the bottom of the screen. */}
          <WhatsAppLink
            quotation
            context="hero"
            path="/"
            className={buttonClasses({
              size: "lg",
              className: "hidden md:inline-flex",
            })}
          >
            <MessageCircle className="size-5" aria-hidden />
            Request a quotation
          </WhatsAppLink>
          <ButtonLink href="/request-quote" size="lg" variant="outline">
            <LayoutGrid className="size-5" aria-hidden />
            Choose your items
          </ButtonLink>
        </div>
      </div>

      {/* Under 800px the picture keeps its size and slides sideways, so the
          items stay large enough to see and tap. */}
      <div className="scrollbar-none -mx-4 mt-9 overflow-x-auto overscroll-x-contain bg-surface-alt sm:mx-0 sm:rounded-xl md:mt-12">
        <div className="relative aspect-[2/1] min-w-[800px]">
          <Image
            src="/illustrations/range-set.webp"
            alt="The kinds of items we brand, from gift boxes, notebooks, mugs and bottles to ID cards, bags, certificates and banners"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1280px) 1232px, (min-width: 800px) 100vw, 800px"
            className="object-cover"
          />
          <ul>
            {HERO_ITEMS.map((item) => {
              const [left, top, width, height] = item.box;
              return (
                <li key={item.slug}>
                  <Link
                    // An item without a product page yet opens the picker.
                    href={
                      slugs.has(item.slug)
                        ? `/products/${item.slug}`
                        : "/request-quote"
                    }
                    // This many pages at once would slow down the picture.
                    prefetch={false}
                    aria-label={item.label}
                    style={{
                      left: `${left}%`,
                      top: `${top}%`,
                      width: `${width}%`,
                      height: `${height}%`,
                    }}
                    className="group absolute flex items-end justify-center rounded-lg transition-colors hover:bg-white/25 focus-visible:bg-white/25"
                  >
                    {/* With a mouse: a dot, and the name on hover. */}
                    <span
                      aria-hidden
                      className="absolute -bottom-1.5 hidden size-3 rounded-full border-2 border-white bg-brand shadow-sm group-hover:opacity-0 group-focus-visible:opacity-0 pointer-fine:block"
                    />
                    {/* On a touch screen the name always shows. */}
                    <span className="pointer-events-none z-10 translate-y-1/2 whitespace-nowrap rounded-full bg-white px-1.5 py-0.5 text-xs font-medium text-ink shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-fine:bg-brand pointer-fine:px-2.5 pointer-fine:py-1 pointer-fine:text-white pointer-fine:opacity-0">
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-muted md:hidden">
        Swipe to see more. Tap an item to open it.
      </p>
    </section>
  );
}
