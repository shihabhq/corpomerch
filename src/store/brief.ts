"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { BriefAnswers } from "@/lib/brief";
import { inquiryRef } from "@/lib/utils";

/**
 * The brief being written, kept for this browser tab only so that a reload or
 * the back button from WhatsApp does not lose it.
 *
 * `subject` is what the request is about: a SKU id, "list" or "open". Sending
 * the same subject again updates the same inquiry. A different subject is a new
 * request and gets its own key.
 */
interface BriefState {
  subject: string;
  answers: BriefAnswers;
  /** Note typed on the product page. */
  itemNote: string;
  /** `at` is when it was last sent. */
  request: { clientKey: string; ref: string; at: number } | null;
  sent: { ref: string; url: string } | null;

  setAnswer: (subject: string, key: keyof BriefAnswers, value: string) => void;
  /** Called by the product page button. */
  startFromProduct: (skuId: string, note: string) => void;
  /** The key and reference to send with, made on first use. */
  openRequest: (subject: string) => { clientKey: string; ref: string };
  markSent: (sent: { ref: string; url: string }) => void;
  /** Back to the form, to correct the same request. */
  edit: () => void;
  startAgain: () => void;
}

/** After this long, sending again is a new request. */
const SAME_REQUEST_MS = 30 * 60 * 1000;

/** Who they are stays. What they need does not. */
const contactOnly = ({ company, name, phone }: BriefAnswers): BriefAnswers => ({
  company,
  name,
  phone,
});

function newKey(): string {
  // randomUUID is missing on plain http and in some older in-app browsers.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = [...crypto.getRandomValues(new Uint8Array(16))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

const isOver = (request: BriefState["request"]) =>
  request !== null && Date.now() - request.at > SAME_REQUEST_MS;

const forSubject = (state: BriefState, subject: string) =>
  state.subject === subject
    ? {
        answers: state.answers,
        itemNote: state.itemNote,
        request: state.request,
      }
    : { answers: contactOnly(state.answers), itemNote: "", request: null };

export const useBriefStore = create<BriefState>()(
  persist(
    (set, get) => ({
      subject: "open",
      answers: {},
      itemNote: "",
      request: null,
      sent: null,

      setAnswer: (subject, key, value) =>
        set((state) => {
          const current = forSubject(state, subject);
          return {
            ...current,
            subject,
            answers: { ...current.answers, [key]: value },
          };
        }),

      startFromProduct: (skuId, note) =>
        set((state) => {
          const current = forSubject(state, skuId);
          return {
            ...current,
            subject: skuId,
            itemNote: note,
            // Follows the quantity they just chose.
            answers: { ...current.answers, quantityBand: undefined },
            sent: null,
          };
        }),

      openRequest: (subject) => {
        const current = forSubject(get(), subject);
        const request = {
          ...(current.request && !isOver(current.request)
            ? current.request
            : { clientKey: newKey(), ref: inquiryRef() }),
          at: Date.now(),
        };
        set({ ...current, subject, request });
        return request;
      },

      markSent: (sent) => set({ sent }),

      edit: () => set({ sent: null }),

      startAgain: () =>
        set((state) => ({
          answers: contactOnly(state.answers),
          itemNote: "",
          request: null,
          sent: null,
        })),
    }),
    {
      name: "corpomerch-brief",
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ subject, answers, itemNote, request, sent }) => ({
        subject,
        answers,
        itemNote,
        request,
        sent,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && isOver(state.request)) state.startAgain();
      },
    }
  )
);
