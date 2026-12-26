"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, MessageCircle, Plus, Tag } from "lucide-react";

import { usePicked } from "@/components/quote/AddToList";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ChoiceGroup } from "@/components/ui";
import { QUANTITY_BANDS } from "@/data/brief";
import type { KitGroup, KitItem } from "@/lib/picked";
import { useUrlQuery } from "@/lib/url-query";
import { cn } from "@/lib/utils";
import { answersFor, LIST, useBriefStore } from "@/store/brief";
import { isSameItem, useQuoteList } from "@/store/quote-list";

/**
 * Tap photos to put a kit together. Everything goes to the quote list, and
 * KitBar at the bottom of the page sends it.
 */
export function KitBuilder({ groups }: { groups: KitGroup[] }) {
  const forParam = new URLSearchParams(useUrlQuery()).get("for");
  const [tab, setTab] = useState<string | null>(null);
  const group =
    groups.find((g) => g.useCase === (tab ?? forParam)) ?? groups[0];

  const hydrated = useQuoteList((s) => s.hydrated);
  const lines = useQuoteList((s) => s.lines);
  const pick = useQuoteList((s) => s.pick);
  const unpick = useQuoteList((s) => s.unpick);
  const quantityBand = useBriefStore((s) => answersFor(s, LIST).quantityBand);
  const setAnswer = useBriefStore((s) => s.setAnswer);

  const isOn = (item: KitItem) =>
    hydrated && lines.some((l) => isSameItem(l, item));
  const notePurpose = () => setAnswer(LIST, "useCase", group.useCase);

  return (
    <div>
      {groups.length > 1 ? (
        <div
          role="group"
          aria-label="What is it for?"
          className="scrollbar-none -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {groups.map((g) => (
            <button
              key={g.useCase}
              type="button"
              aria-pressed={g === group}
              onClick={() => setTab(g.useCase)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
                g === group
                  ? "border-ink bg-ink text-white"
                  : "border-line-strong bg-white text-ink hover:border-ink"
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
      ) : null}

      {group.ideas.length > 0 ? (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <p className="w-full text-sm font-semibold text-ink sm:mr-2 sm:w-auto">
            Start from an idea
          </p>
          {group.ideas.map((idea) => {
            const items = group.items.filter((i) =>
              idea.items.includes(i.label)
            );
            const on = items.every(isOn);
            return (
              <button
                key={idea.name}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  if (on) items.forEach(unpick);
                  else {
                    pick(items);
                    notePurpose();
                  }
                }}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors",
                  on
                    ? "border-brand bg-brand-tint text-brand"
                    : "border-line-strong bg-white text-ink hover:border-ink"
                )}
              >
                {on ? (
                  <Check className="size-4" aria-hidden />
                ) : (
                  <Plus className="size-4" aria-hidden />
                )}
                {idea.name}
              </button>
            );
          })}
        </div>
      ) : null}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {group.items.map((item) => (
          <KitTile key={item.label} item={item} onPick={notePurpose} />
        ))}
        {/* Fills the row when it would stand alone in it on a phone. */}
        <li className="max-sm:odd:col-span-2">
          <WhatsAppLink
            context="kit-other"
            about="an item that is not on your website"
            className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line-strong p-4 text-center hover:border-ink"
          >
            <MessageCircle className="size-8 text-[#1da851]" aria-hidden />
            <span className="text-sm font-semibold text-ink sm:text-base">
              Something else?
            </span>
            <span className="text-sm text-muted">Send us a photo of it</span>
          </WhatsAppLink>
        </li>
      </ul>

      <div className="mt-8">
        <ChoiceGroup
          name="quantityBand"
          legend="Roughly how many of each? (optional)"
          options={QUANTITY_BANDS}
          value={quantityBand}
          onChange={(value) => setAnswer(LIST, "quantityBand", value)}
        />
      </div>
    </div>
  );
}

function KitTile({ item, onPick }: { item: KitItem; onPick: () => void }) {
  const { picked, toggle } = usePicked(item);
  return (
    <li className="flex flex-col">
      <button
        type="button"
        aria-pressed={picked}
        onClick={() => {
          if (!picked) onPick();
          toggle();
        }}
        className={cn(
          "group relative flex flex-1 flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors",
          picked
            ? "border-brand ring-2 ring-brand"
            : "border-line-strong hover:border-ink"
        )}
      >
        <span className="relative block aspect-square w-full overflow-hidden bg-white">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 296px, (min-width: 640px) 31vw, 46vw"
              className={cn(
                "transition-transform duration-300 group-hover:scale-[1.03]",
                item.isJobPhoto
                  ? "origin-top scale-125 object-cover object-top group-hover:scale-[1.28]"
                  : "object-contain p-3"
              )}
            />
          ) : (
            <span className="flex h-full items-center justify-center bg-surface-alt text-muted">
              <Tag className="size-12" strokeWidth={1.25} aria-hidden />
            </span>
          )}
        </span>
        <span className="flex w-full flex-1 items-center justify-between gap-2 border-t border-line p-3">
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-snug text-ink sm:text-base">
              {item.label}
            </span>
            {item.minimum ? (
              <span className="mt-0.5 block text-xs tabular-nums text-muted">
                {item.minimum}
              </span>
            ) : null}
          </span>
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full border",
              picked
                ? "border-brand bg-brand text-white"
                : "border-line-strong text-ink"
            )}
          >
            {picked ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Plus className="size-4" aria-hidden />
            )}
          </span>
        </span>
      </button>
      {item.productSlug ? (
        <Link
          href={`/products/${item.productSlug}`}
          className="mt-0.5 inline-flex min-h-10 items-center self-start text-sm text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
          aria-label={`${item.label}: options and price`}
        >
          Options and price
        </Link>
      ) : null}
    </li>
  );
}
