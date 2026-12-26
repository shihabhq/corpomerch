"use client";

import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

import { useContact } from "@/components/layout/ContactProvider";
import { buildShortMessage, whatsAppUrl } from "@/lib/whatsapp";

const noSubscription = () => () => {};

/**
 * Every link to WhatsApp on this site. It carries a short message that names
 * the page, and is counted in Vercel Analytics.
 */
export function WhatsAppLink({
  context,
  about,
  path,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  /** Where the link is, for example "header". Counted, never shown. */
  context: string;
  /** Completes "I have a question about ...". */
  about?: string;
  /** Page to name, when it is not the current address. */
  path?: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const { whatsapp } = useContact();
  const pathname = usePathname();
  // A cached 404 page is rendered under another address than the visitor's, so
  // the current page is added in the browser.
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  );
  const page = path ?? (inBrowser ? pathname : undefined);

  return (
    <a
      href={whatsAppUrl(buildShortMessage(about, page), whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={() => track("whatsapp_click", { context, page: pathname })}
    >
      {children}
    </a>
  );
}
