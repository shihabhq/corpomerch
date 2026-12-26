import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/ui";
import { HERO } from "@/data/home";
import { assetUrl } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";

export function Hero() {
  return (
    <section
      className={cn(
        CONTAINER,
        "grid gap-10 pb-14 pt-10 md:pb-20 md:pt-14 lg:grid-cols-12 lg:items-center lg:gap-12"
      )}
    >
      <div className="lg:col-span-6">
        <p className="text-sm font-medium text-brand">
          Corporate merchandise supplier, Dhaka
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl xl:text-[3.5rem]">
          Corporate merchandise for your whole company, from one vendor.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-body">
          Welcome kits, corporate gifts, event kits, ID cards and campaign
          materials. We source, brand, check, pack and deliver them anywhere in
          Bangladesh.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/request-quote" size="lg">
            Request a quotation
          </ButtonLink>
          <ButtonLink href="/portfolio" size="lg" variant="outline">
            See our work
          </ButtonLink>
        </div>
      </div>

      <figure className="lg:col-span-6">
        {/* Aligned to the top: the bottom of our job photos has a watermark. */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
          <Image
            src={assetUrl(HERO.photo)!}
            alt={HERO.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 100vw"
            className="object-cover object-top"
          />
        </div>
        <figcaption className="mt-3 text-sm text-muted">
          <Link
            href={HERO.href}
            className="underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            {HERO.caption}
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
