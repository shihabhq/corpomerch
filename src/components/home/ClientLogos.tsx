import Image from "next/image";

import { CLIENTS } from "@/data/site";

/**
 * Plain logo grid — no card, no border, no motion. Logos sit in equal-sized
 * cells and are contained within them, so rows always fill evenly (21 logos =
 * 3 full rows of 7 on desktop, 7 rows of 3 below) and marks with very
 * different shapes still read at a comparable size.
 */
export function ClientLogos() {
  return (
    <ul className="mx-auto grid max-w-6xl grid-cols-3 items-center gap-x-6 gap-y-8 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-7">
      {CLIENTS.map((client) => (
        <li key={client.name} className="flex h-12 items-center justify-center sm:h-14">
          <Image
            src={client.logo}
            alt={client.name}
            width={client.width}
            height={client.height}
            sizes="(min-width: 1024px) 160px, 30vw"
            className="h-full w-full object-contain"
            style={client.scale ? { transform: `scale(${client.scale})` } : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
