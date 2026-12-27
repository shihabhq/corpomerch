import { track as trackVercel } from "@vercel/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Counts one action in Vercel Analytics and Google Analytics. Never pass names,
 * phone numbers or anything a visitor typed.
 */
export function track(
  event: "quotation_click" | "whatsapp_click" | "brief_sent",
  details: Record<string, string>,
) {
  trackVercel(event, details);
  // Missing outside production, and when a visitor blocks Google's script.
  window.gtag?.("event", event, details);
}
