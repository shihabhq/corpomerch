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
          className="shrink-0 text-sm font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          All clients
        </Link>
      </div>
      <ul className="mt-8 grid grid-cols-2 items-center gap-x-8 gap-y-9 sm:grid-cols-4 lg:grid-cols-8">
        {clients.map((client) => (
          <li key={client.name} className="flex justify-center">
            <Image
              src={client.logo}
              alt={client.name}
              width={client.width}
              height={client.height}
              sizes={`${Math.round((logoHeight(client.width, client.height) * client.width) / client.height)}px`}
              style={{ height: logoHeight(client.width, client.height) }}
              className="w-auto max-w-full object-contain opacity-80 brightness-0"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
