"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, ListChecks, MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { QuantityInput } from "@/components/product/QuantityInput";
import { SentNote } from "@/components/quote/SentNote";
import { Button, ButtonLink, EmptyState } from "@/components/ui";
import { money, resolvePrice } from "@/lib/pricing";
import type { PricingModeLike, UnitKindLike } from "@/lib/pricing";
import { PLACEHOLDER_IMAGE } from "@/lib/storage";
import { useSendList } from "@/lib/use-send-brief";
import { cn, formatBDT, formatQty } from "@/lib/utils";
import { useQuoteList } from "@/store/quote-list";

interface PricingEntry {
  skuId: string;
  priceOnRequest: boolean;
  moq: number | null;
  priceTiers: { minQty: number; unitPrice: number }[];
  product: {
    id: string;
    slug: string;
    name: string;
    unit: UnitKindLike;
    unitLabel: string | null;
    qtyStep: number;
    moq: number | null;
    pricingMode: PricingModeLike;
  };
}

export type ListPricing = Record<string, PricingEntry>;

export function QuoteListView({ pricing }: { pricing: ListPricing }) {
  const lines = useQuoteList((s) => s.lines);
  const hydrated = useQuoteList((s) => s.hydrated);
  const setQuantity = useQuoteList((s) => s.setQuantity);
  const setNote = useQuoteList((s) => s.setNote);
  const remove = useQuoteList((s) => s.remove);
  const clear = useQuoteList((s) => s.clear);
  const { send, sent, pending } = useSendList();

  /**
   * Prices are recomputed here on every render from server-supplied tier data —
   * never read back from localStorage. A price the admin edited yesterday shows
   * correctly in a list saved last week.
   */
  const rows = useMemo(
    () =>
      lines.map((line) => {
        const entry = line.skuId
          ? pricing[line.skuId]
          : Object.values(pricing).find((e) => e.product.id === line.productId);
        // Items without a product page are priced by hand.
        const isGone = !entry && line.productId !== "";
        // No price until one of the variants is chosen.
        if (!entry || !line.skuId)
          return { line, entry: entry ?? null, priced: null, isGone };

        const priced = resolvePrice({
          product: {
            pricingMode: entry.product.pricingMode,
            moq: entry.product.moq,
            qtyStep: entry.product.qtyStep,
            unit: entry.product.unit,
          },
          sku: {
            id: entry.skuId,
            priceOnRequest: entry.priceOnRequest,
            moq: entry.moq,
            priceTiers: entry.priceTiers,
          },
          quantity: line.quantity,
        });

        return { line, entry, priced, isGone };
      }),
    [lines, pricing],
  );

  const total = useMemo(
    () => money(rows.reduce((sum, r) => sum + (r.priced?.lineTotal ?? 0), 0)),
    [rows],
  );
  const anyOnRequest = rows.some((r) => r.priced?.isPriceOnRequest ?? true);
  const staleRows = rows.filter((r) => r.isGone);

  // Render nothing product-specific until localStorage has been read, or the
  // server and client markup disagree and React logs a hydration error.
  if (!hydrated) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-surface-alt" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<ListChecks className="size-10" />}
        title="Your quote list is empty"
        description="Tap the items you need and send them to us in one WhatsApp message."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/request-quote">Choose your items</ButtonLink>
            <ButtonLink href="/products" variant="outline">
              Browse the catalogue
            </ButtonLink>
          </div>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="space-y-3">
        {rows.map(({ line, entry, priced, isGone }) => (
          <article
            key={line.key}
            className={cn(
              "flex gap-3 rounded-xl border border-line bg-white p-3 sm:gap-4 sm:p-4",
              isGone && "border-warning/30 bg-warning-tint",
            )}
          >
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-line bg-white sm:size-24">
              <Image
                src={line.imageUrl ?? PLACEHOLDER_IMAGE}
                alt=""
                fill
                sizes="96px"
                className="object-contain p-1.5"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="line-clamp-2 text-sm font-semibold text-ink sm:text-base">
                    {line.productSlug ? (
                      <Link
                        href={`/products/${line.productSlug}${line.optionQuery}`}
                        className="hover:text-brand"
                      >
                        {line.productName}
                      </Link>
                    ) : (
                      line.productName
                    )}
                  </h2>
                  {line.optionLabels.length > 0 ? (
                    <p className="mt-0.5 text-xs text-muted">
                      {line.optionLabels
                        .map((o) => `${o.option}: ${o.value}`)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => remove(line.key)}
                  className="-mr-1.5 -mt-2.5 flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-brand"
                  aria-label={`Remove ${line.productName}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              {isGone ? (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-warning">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  This item is no longer available.
                </p>
              ) : (
                <>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="w-full max-w-52">
                      <QuantityInput
                        value={line.quantity || null}
                        onChange={(q) => setQuantity(line.key, q ?? 0)}
                        allowEmpty
                        qtyStep={line.qtyStep}
                        unit={line.unit}
                        unitLabelOverride={line.unitLabel}
                      />
                    </div>

                    <div className="text-right">
                      {!priced || priced.isPriceOnRequest ? (
                        <p className="text-sm font-semibold text-ink">
                          Price on request
                          {entry && !line.skuId ? (
                            <Link
                              href={`/products/${line.productSlug}`}
                              className="block text-xs font-normal text-muted underline underline-offset-4 hover:text-ink"
                            >
                              Choose options to see it
                            </Link>
                          ) : null}
                        </p>
                      ) : (
                        <>
                          <p className="text-base font-semibold tabular-nums text-ink">
                            {formatBDT(priced.lineTotal)}
                          </p>
                          <p className="text-xs tabular-nums text-muted">
                            {formatBDT(priced.unitPrice)} each
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {priced?.belowMoq && line.quantity > 0 ? (
                    <p className="mt-2 text-xs text-warning">
                      Below the{" "}
                      {formatQty(
                        priced.moq,
                        line.unit,
                        line.unitLabel,
                      )}{" "}
                      minimum, we&apos;ll confirm when we quote.
                    </p>
                  ) : null}

                  <input
                    type="text"
                    value={line.note ?? ""}
                    onChange={(e) => setNote(line.key, e.target.value)}
                    placeholder="Add a note (optional)"
                    className="mt-2.5 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-brand/40 focus:bg-white focus:ring-2 focus:ring-brand/15"
                  />
                </>
              )}
            </div>
          </article>
        ))}

        <div className="flex justify-between pt-1">
          <ButtonLink href="/products" variant="ghost" size="sm">
            Continue browsing
          </ButtonLink>
          <button
            type="button"
            onClick={() => {
              clear();
              toast.success("List cleared");
            }}
            className="min-h-11 px-3 text-sm font-medium text-muted transition-colors hover:text-brand"
          >
            Clear list
          </button>
        </div>
      </div>

      {/* Summary */}
      <aside className="rounded-xl border border-line bg-white p-5 shadow-sm lg:sticky lg:top-32">
        <h2 className="text-base font-semibold text-ink">Request a quotation</h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Items</dt>
            <dd className="tabular-nums text-ink">{lines.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">
              Estimated total
              {anyOnRequest ? (
                <span className="block text-xs text-muted">priced items only</span>
              ) : null}
            </dt>
            <dd className="text-lg font-semibold tabular-nums text-brand">
              {total > 0 ? formatBDT(total) : "-"}
            </dd>
          </div>
        </dl>

        <p className="mt-3 rounded-lg bg-surface px-3 py-2.5 text-xs leading-relaxed text-muted">
          An estimate from published bulk rates. Delivery, artwork and any
          special finishing are confirmed in the quotation.
        </p>

        {staleRows.length > 0 ? (
          <p className="mt-4 text-sm text-warning">
            {staleRows.length === 1
              ? "One item is no longer available and will be left out."
              : `${staleRows.length} items are no longer available and will be left out.`}
          </p>
        ) : null}

        <Button
          type="button"
          size="lg"
          fullWidth
          className="mt-5"
          disabled={pending}
          onClick={send}
        >
          <MessageCircle className="size-5" aria-hidden />
          {pending ? "Opening WhatsApp…" : "Send on WhatsApp"}
        </Button>
        {sent ? (
          <div className="mt-4">
            <SentNote sent={sent} />
          </div>
        ) : null}
        <p className="mt-3 text-sm text-muted">
          <Link
            href="/request-quote"
            className="py-2 underline underline-offset-4 hover:text-ink"
          >
            Add more items, a date or a note
          </Link>
        </p>
      </aside>
    </div>
  );
}
