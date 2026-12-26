import { CONTACT } from "@/data/site";
import { absoluteUrl } from "@/lib/url";

export function whatsAppUrl(
  message: string,
  number = CONTACT.whatsapp
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** The short message behind every "WhatsApp us" link. It names the page. */
export function buildShortMessage(about?: string, path?: string): string {
  return [
    `Hello CorpoMerch, I have a question about ${about ?? "branded merchandise"}.`,
    path && path !== "/" ? absoluteUrl(path) : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
