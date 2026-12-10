import Image from "next/image";

import { CLIENTS } from "@/data/site";

/**
 * Large-format client logo grid for /clients and the portfolio page. Each logo
 * sits in a fixed-height card with its real aspect ratio, so marks of any
 * shape read at a comparable size.
 */
export function ClientGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {CLIENTS.map((client) => {
        const logo = client.largeLogo ?? {
          src: client.logo,
          width: client.width,
          height: client.height,
        };
        return (
          <li
            key={client.name}
            className="flex h-36 items-center justify-center rounded-xl border border-line bg-white p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg sm:h-44 sm:p-9"
          >
            <Image
              src={logo.src}
              alt={client.name}
              width={logo.width}
              height={logo.height}
              sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
              className="h-full w-full object-contain"
            />
          </li>
        );
      })}
    </ul>
  );
}
