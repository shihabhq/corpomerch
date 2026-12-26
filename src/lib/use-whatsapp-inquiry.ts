"use client";

import { useRef, useState } from "react";

import {
  sendInquiry,
  type InquiryContactInput,
  type InquiryItemInput,
} from "@/app/actions/inquiry";
import { useContact } from "@/components/layout/ContactProvider";
import { inquiryRef } from "@/lib/utils";
import { whatsAppUrl } from "@/lib/whatsapp";

interface Submission {
  source: "PRODUCT" | "CART";
  items: InquiryItemInput[];
  contact?: InquiryContactInput;
}

interface SavedInquiry {
  /** The submission itself. Anything different is a new inquiry. */
  key: string;
  ref: string;
  /** null until the server has answered. */
  url: string | null;
  at: number;
}

const STORAGE_KEY = "corpomerch-last-inquiry";
/** Sending the same list again within this time reopens the same inquiry. */
const REPEAT_WINDOW_MS = 30 * 60 * 1000;

function readSaved(key: string): SavedInquiry | null {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? "null"
    ) as SavedInquiry | null;
    return saved?.key === key && Date.now() - saved.at < REPEAT_WINDOW_MS
      ? saved
      : null;
  } catch {
    return null; // storage blocked: the inquiry still works, repeats are not merged
  }
}

function writeSaved(saved: SavedInquiry) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // See readSaved.
  }
}

/** Must run inside the click itself, or browsers treat it as a pop-up. */
function openTab(): Window | null {
  const tab = window.open("", "_blank");
  if (!tab || tab.closed) return null;
  tab.opener = null;
  tab.document.title = "Opening WhatsApp";
  tab.document.body.textContent = "Opening WhatsApp…";
  return tab;
}

function goTo(tab: Window | null, url: string) {
  if (tab && !tab.closed) tab.location.replace(url);
  else window.location.assign(url);
}

/**
 * Sends an inquiry and opens WhatsApp, every time:
 *
 * - The tab opens before the server call. If it is blocked, this page goes to
 *   WhatsApp instead.
 * - Repeated taps reuse one reference, so they make one inquiry.
 * - If the server cannot be reached, WhatsApp still opens with `fallbackText`.
 */
export function useWhatsAppInquiry() {
  const { whatsapp } = useContact();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<{ ref: string; url: string } | null>(null);

  async function send(submission: Submission, fallbackText: string) {
    if (busy.current) return;

    const key = JSON.stringify(submission);
    const saved = readSaved(key);
    const tab = openTab();

    if (saved?.url) {
      setSent({ ref: saved.ref, url: saved.url });
      goTo(tab, saved.url);
      return;
    }

    busy.current = true;
    setPending(true);
    const ref = saved?.ref ?? inquiryRef();
    writeSaved({ key, ref, url: null, at: Date.now() });

    let result: { ref: string; url: string };
    try {
      const response = await sendInquiry({ ...submission, ref });
      result = { ref: response.ref, url: response.whatsappUrl };
      writeSaved({ key, ...result, at: Date.now() });
    } catch {
      result = {
        ref,
        url: whatsAppUrl(`${fallbackText}\n\nRef: #${ref}`, whatsapp),
      };
    }

    busy.current = false;
    setPending(false);
    setSent(result);
    goTo(tab, result.url);
  }

  return { send, pending, sent };
}
