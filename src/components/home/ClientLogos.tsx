import Image from "next/image";
import Link from "next/link";

import { HOME_CLIENTS } from "@/data/home";
import { CLIENTS } from "@/data/site";
import { cn, CONTAINER } from "@/lib/utils";

/** Wide marks look larger than tall ones at the same height, so even them out. */
const logoHeight = (width: number, height: number) =>
  Math.round(Math.min(56, Math.max(30, 74 / Math.sqrt(width / height))));

export function ClientLogos() {
  const clients = CLIENTS.filter((c) => HOME_CLIENTS.includes(c.name));

  return (
    <section
      aria-labelledby="clients-title"
      className={cn(CONTAINER, "border-t border-line py-10 md:py-12")}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="clients-title" className="text-base font-semibold text-ink">
          Companies we have supplied
        </h2>
        <Link
          href="/clients"
          className="-my-3 shrink-0 py-3 text-sm font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          All clients
        </Link>
      </div>
      {/* Phones: one line that keeps running, held still while a finger is on it.
          The second copy closes the gap when the line starts again. */}
      <div className="mt-8 max-sm:mask-fade-x max-sm:-mx-4 max-sm:overflow-hidden max-sm:motion-reduce:overflow-x-auto">
        <div className="max-sm:animate-marquee max-sm:flex max-sm:w-max max-sm:active:[animation-play-state:paused]">
          {[false, true].map((isCopy) => (
            <ul
              key={String(isCopy)}
              aria-hidden={isCopy || undefined}
              className={cn(
                "items-center max-sm:flex max-sm:shrink-0 max-sm:gap-x-11 max-sm:pr-11",
                "sm:grid sm:grid-cols-4 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-8",
                isCopy && "sm:hidden motion-reduce:hidden",
              )}
            >
              {clients.map((client) => (
                <li key={client.name} className="flex shrink-0 justify-center">
                  <Image
                    src={client.logo}
                    alt={isCopy ? "" : client.name}
                    width={client.width}
                    height={client.height}
                    // Lazy pictures would still be blank when they run into view.
                    loading="eager"
                    fetchPriority="low"
                    sizes={`${Math.round((logoHeight(client.width, client.height) * client.width) / client.height)}px`}
                    style={{ height: logoHeight(client.width, client.height) }}
                    className="w-auto object-contain opacity-80 brightness-0 max-sm:max-w-none sm:max-w-full"
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
