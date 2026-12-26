import { CONTACT } from "@/data/site";
import { absoluteUrl } from "@/lib/url";

export function whatsAppUrl(
  message: string,
  number = CONTACT.whatsapp
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** The short message behind every direct WhatsApp link. It names the page. */
export function buildShortMessage(
  about = "branded merchandise",
  path?: string,
  quotation = false
): string {
  return [
    quotation
      ? `Hello CorpoMerch, I need a quotation for ${about}.`
      : `Hello CorpoMerch, I have a question about ${about}.`,
    path && path !== "/" ? absoluteUrl(path) : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
