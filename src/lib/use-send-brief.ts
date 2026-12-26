"use client";

import { track } from "@vercel/analytics";
import { useRef, useState } from "react";

import {
  sendInquiry,
  type InquiryItemInput,
  type InquiryOrigin,
} from "@/app/actions/inquiry";
import { useContact } from "@/components/layout/ContactProvider";
import { firstVisit } from "@/lib/attribution";
import {
  buildBriefMessage,
  cleanBrief,
  type BriefAnswers,
  type BriefLine,
} from "@/lib/brief";
import { whatsAppUrl } from "@/lib/whatsapp";
import { useBriefStore } from "@/store/brief";

/** Must run inside the click itself, or browsers treat it as a pop-up. */
function openTab(): Window | null {
  const tab = window.open("", "_blank");
  if (!tab || tab.closed) return null;
  tab.opener = null;
  tab.document.title = "Opening WhatsApp";
  tab.document.body.textContent = "Opening WhatsApp…";
  return tab;
}

/**
 * Saves the brief and opens WhatsApp, every time:
 *
 * - The tab opens before the server call. If it is blocked, this page goes to
 *   WhatsApp instead.
 * - Repeated taps carry the same key, so they make one inquiry.
 * - If the server cannot be reached, WhatsApp still opens with the same text.
 */
export function useSendBrief() {
  const { whatsapp } = useContact();
  const openRequest = useBriefStore((s) => s.openRequest);
  const markSent = useBriefStore((s) => s.markSent);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);

  async function send({
    subject,
    origin,
    answers,
    lines,
  }: {
    subject: string;
    origin: InquiryOrigin;
    answers: BriefAnswers;
    lines: (BriefLine & { skuId: string })[];
  }) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);

    const tab = openTab();
    const { clientKey, ref } = openRequest(subject);

    let result: { ref: string; url: string };
    try {
      const items: InquiryItemInput[] = lines.map((line) => ({
        skuId: line.skuId,
        quantity: line.quantity,
        note: line.note ?? undefined,
      }));
      const response = await sendInquiry({
        origin,
        answers,
        items,
        attribution: firstVisit(),
        clientKey,
        ref,
      });
      result = { ref: response.ref, url: response.whatsappUrl };
    } catch {
      const message = buildBriefMessage(cleanBrief(answers), lines, ref);
      result = { ref, url: whatsAppUrl(message, whatsapp) };
    }

    // Before leaving, so the back button from WhatsApp shows the reference.
    markSent(result);
    track("brief_sent", { origin });
    busy.current = false;
    setPending(false);

    if (tab && !tab.closed) tab.location.replace(result.url);
    else window.location.assign(result.url);
  }

  return { send, pending };
}
