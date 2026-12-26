"use client";

import { Check, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { isSameItem, useQuoteList, type PickedItem } from "@/store/quote-list";

export function usePicked(item: PickedItem) {
  const picked = useQuoteList(
    (s) => s.hydrated && s.lines.some((l) => isSameItem(l, item))
  );
  const pick = useQuoteList((s) => s.pick);
  const unpick = useQuoteList((s) => s.unpick);
  return { picked, toggle: () => (picked ? unpick(item) : pick([item])) };
}

/** The round button on a product card. */
export function AddToList({ item }: { item: PickedItem }) {
  const { picked, toggle } = usePicked(item);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={picked}
      aria-label={`Add ${item.productName} to your quote list`}
      className={cn(
        "absolute bottom-2 right-2 z-10 flex size-11 items-center justify-center rounded-full border shadow-sm transition-colors active:scale-95",
        picked
          ? "border-brand bg-brand text-white"
          : "border-line-strong bg-white text-ink hover:border-brand hover:text-brand"
      )}
    >
      {picked ? (
        <Check className="size-5" aria-hidden />
      ) : (
        <Plus className="size-5" aria-hidden />
      )}
    </button>
  );
}
