"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { UnitKindLike } from "@/lib/pricing";

/**
 * The quote list stores WHAT was configured, never WHAT IT COST.
 *
 * Prices are re-resolved from the database on every render (and again,
 * authoritatively, on the server when the brief is sent). A list
 * saved last week must reflect a price the admin edited yesterday, and a
 * user editing localStorage must not be able to change what we quote.
 */

export interface QuoteLine {
  /** `${productId}:${skuId}` — one line per configured combination. */
  key: string;
  /** Empty for an item without a product page, such as danglers. */
  productId: string;
  productSlug: string;
  productName: string;
  /** Empty when tapped on a photo, before choosing between its variants. */
  skuId: string;
  /** Display only; the server re-derives these from skuId. */
  optionLabels: { option: string; value: string }[];
  /** Query string that reproduces the configuration, e.g. "?material=wood". */
  optionQuery: string;
  imageUrl: string | null;
  unit: UnitKindLike;
  unitLabel: string | null;
  qtyStep: number;
  quantity: number;
  /** Free text carried into the WhatsApp message (e.g. banner dimensions). */
  note?: string;
  addedAt: number;
}

interface QuoteListState {
  lines: QuoteLine[];
  hydrated: boolean;
  add: (line: Omit<QuoteLine, "key" | "addedAt">) => void;
  /** Adds the items that are not on the list yet. */
  pick: (items: PickedItem[]) => void;
  /** Takes the item off, in every variant. */
  unpick: (item: PickedItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  setNote: (key: string, note: string) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const lineKey = (line: { productId: string; productName: string; skuId: string }) =>
  `${line.productId || line.productName}:${line.skuId}`;

/** What a photo tile or product card adds. */
export type PickedItem = Pick<
  QuoteLine,
  | "productId"
  | "productSlug"
  | "productName"
  | "skuId"
  | "imageUrl"
  | "unit"
  | "unitLabel"
  | "qtyStep"
  | "note"
>;

/** A picked photo stands for the product, whichever variant is on the list. */
export const isSameItem = (
  line: { productId: string; productName: string },
  item: { productId: string; productName: string },
) =>
  item.productId
    ? line.productId === item.productId
    : line.productName === item.productName;

export const useQuoteList = create<QuoteListState>()(
  persist(
    (set) => ({
      lines: [],
      hydrated: false,

      add: (input) =>
        set((state) => {
          const key = lineKey(input);
          const existing = state.lines.find((l) => l.key === key);

          // Same product + same configuration: add to the quantity rather than
          // creating a second identical line.
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key
                  ? {
                      ...l,
                      quantity: l.quantity + input.quantity,
                      note: input.note ?? l.note,
                    }
                  : l,
              ),
            };
          }

          return {
            lines: [
              // An exact variant replaces the plain photo pick of that product.
              ...state.lines.filter(
                (l) => l.skuId || !input.skuId || !isSameItem(l, input),
              ),
              { ...input, key, addedAt: Date.now() },
            ],
          };
        }),

      pick: (items) =>
        set((state) => ({
          lines: [
            ...state.lines,
            ...items
              .filter((item) => !state.lines.some((l) => isSameItem(l, item)))
              .map((item) => ({
                ...item,
                key: lineKey(item),
                optionLabels: [],
                optionQuery: "",
                quantity: 0,
                addedAt: Date.now(),
              })),
          ],
        })),

      unpick: (item) =>
        set((state) => ({
          lines: state.lines.filter((l) => !isSameItem(l, item)),
        })),

      setQuantity: (key, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.key === key ? { ...l, quantity: Math.max(0, quantity) } : l,
          ),
        })),

      setNote: (key, note) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.key === key ? { ...l, note } : l)),
        })),

      remove: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),

      clear: () => set({ lines: [] }),
    }),
    {
      // The old name, so lists saved before the rename are kept.
      name: "corpomerch-cart",
      version: 1,
      partialize: (state) => ({ lines: state.lines }),
      onRehydrateStorage: () => (state) => {
        // Lets components render a stable server/client tree and only show real
        // counts once localStorage has been read — otherwise the list badge
        // hydration-mismatches on every page load.
        if (state) state.hydrated = true;
      },
    },
  ),
);

export const useQuoteCount = () =>
  useQuoteList((s) => (s.hydrated ? s.lines.length : 0));
