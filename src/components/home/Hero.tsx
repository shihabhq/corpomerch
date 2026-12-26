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
        <p className="mb-4 text-sm font-medium text-brand">
          Corporate merchandise supplier, Dhaka
        </p>
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
          All your company&apos;s branded merchandise, from one vendor.
        </h1>
        <p className="mx-auto mt-5 max-w-[36rem] text-lg leading-relaxed text-body">
          We source it, print your logo, check it, pack it and deliver it
          anywhere in Bangladesh.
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

      <div className="relative -mx-4 mt-9 aspect-[2/1] overflow-hidden bg-surface-alt sm:mx-0 sm:rounded-xl md:mt-12">
        <Image
          src="/illustrations/range.webp"
          alt="The kinds of items we brand: gift box, notebook, mug, bottle, pens, ID card, umbrella, paper bag, pin, keyring and tickets"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1280px) 1232px, 100vw"
          className="object-cover"
        />
        <ul>
          {HERO_ITEMS.filter((item) => slugs.has(item.slug)).map((item) => {
            const [left, top, width, height] = item.box;
            return (
              <li key={item.slug}>
                <Link
                  href={`/products/${item.slug}`}
                  // Eleven pages at once would slow down the picture itself.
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
                  <span className="pointer-events-none hidden translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-medium text-ink shadow-sm transition-colors group-hover:bg-brand group-hover:text-white group-focus-visible:bg-brand group-focus-visible:text-white lg:block">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
