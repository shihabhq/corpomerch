"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

import { useContact } from "@/components/layout/ContactProvider";
import { track } from "@/lib/track";
import { buildShortMessage, whatsAppUrl } from "@/lib/whatsapp";

const noSubscription = () => () => {};

/**
 * Every link to WhatsApp on this site. It carries a short message that names
 * the page, and is counted in Vercel and Google Analytics.
 */
export function WhatsAppLink({
  context,
  about,
  path,
  quotation = false,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  /** Where the link is, for example "header". Counted, never shown. */
  context: string;
  /** Completes "I have a question about ..." or "I need a quotation for ...". */
  about?: string;
  /** Page to name, when it is not the current address. */
  path?: string;
  /** Set on "Request a quotation" buttons. */
  quotation?: boolean;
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
      href={whatsAppUrl(buildShortMessage(about, page, quotation), whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      onClick={() =>
        track(quotation ? "quotation_click" : "whatsapp_click", {
          context,
          page: pathname,
        })
      }
    >
      {children}
    </a>
  );
}
