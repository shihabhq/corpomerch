import { Fragment } from "react";
import Link from "next/link";

import { CORPORATE_GIFTS } from "@/data/solutions";

/** "welcome kits, corporate gifts and event kits", each one a link. */
export function SolutionLinks({
  links,
}: {
  links: { label: string; href: string }[];
}) {
  const list = links.length
    ? links
    : [{ label: CORPORATE_GIFTS.name, href: "/categories/corporate-gifts" }];

  return list.map((link, i) => (
    <Fragment key={link.href}>
      {i === 0 ? "" : i === list.length - 1 ? " and " : ", "}
      <Link
        href={link.href}
        className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
      >
        {link.label.toLowerCase()}
      </Link>
    </Fragment>
  ));
}
