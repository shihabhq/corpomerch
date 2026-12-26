"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { AlertTriangle, Check, ListPlus, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ProductGallery } from "@/components/product/ProductGallery";
import { QuantityInput, SqftCalculator } from "@/components/product/QuantityInput";
import { TierTable } from "@/components/product/TierTable";
import { VariantSelector } from "@/components/product/VariantSelector";
import { SentNote } from "@/components/quote/SentNote";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { SolutionLinks } from "@/components/solutions/SolutionLinks";
import { Button } from "@/components/ui";
import { PRICE_NOTE } from "@/data/company";
import { solutionLinksFor } from "@/data/solutions";
import { buildTierRanges, resolvePrice } from "@/lib/pricing";
import { quantityOptions } from "@/lib/quantity";
import { useUrlQuery, writeUrlQuery } from "@/lib/url-query";
import { cn, formatBDT, formatLeadTime, formatQty, unitLabel } from "@/lib/utils";
import { resolveSelection } from "@/lib/variant-selection";
import { useSendBrief } from "@/lib/use-send-brief";
import { answersFor, useBriefStore } from "@/store/brief";
import { useQuoteList } from "@/store/quote-list";
import type { ProductDetailDTO, SpecRow } from "@/types/catalog";

/** How the logo goes on, taken from the specification. */
function brandingMethods(specs: SpecRow[]) {
  const rows = specs.filter((s) => /^(print|printing|.*method)$/i.test(s.key.trim()));
  return [...new Set(rows.map((s) => s.value.trim()))].slice(0, 2).join("; ");
}

/**
 * Owns the whole PDP right column plus the gallery, because selecting an
 * axis-1 value has to change both at once.
 *
 * Selection lives in the URL query string (?material=wood&width=20mm) so a
 * configured spec is linkable and shareable. The page is cached, so the server
 * always renders the default variant and the browser applies the query string.
 */
export function ProductConfigurator({ product }: { product: ProductDetailDTO }) {
  const router = useRouter();
  const addToList = useQuoteList((s) => s.add);
  const brief = useBriefStore();
  const { send, pending } = useSendBrief();

  const urlQuery = useUrlQuery();
  /** optionId -> optionValueId */
  const selection = useMemo(
    () => resolveSelection(product.options, urlQuery),
    [product.options, urlQuery],
  );
  const [note, setNote] = useState<string>("");
  const [added, setAdded] = useState(false);
  /** Empty until they choose. A prefilled minimum looks like a real answer. */
  const [quantity, setQuantityState] = useState<number | null>(null);
  const [askQuantity, setAskQuantity] = useState(false);

  function setQuantity(next: number | null) {
    setQuantityState(next);
    setAdded(false);
    if (next !== null) setAskQuantity(false);
  }

  // ── Resolve the active SKU from the selection ──
  const activeSku = useMemo(() => {
    if (product.options.length === 0) {
      return product.skus.find((s) => s.isDefault) ?? product.skus[0] ?? null;
    }
    return (
      product.skus.find((sku) =>
        product.options.every(
          (opt) => sku.optionValueIds[opt.id] === selection[opt.id],
        ),
      ) ?? null
    );
  }, [product.options, product.skus, selection]);

  const priced = useMemo(
    () =>
      resolvePrice({
        product: {
          pricingMode: product.pricingMode,
          moq: product.moq,
          qtyStep: product.qtyStep,
          unit: product.unit,
        },
        sku: activeSku,
        quantity: quantity ?? 0,
      }),
    [product, activeSku, quantity],
  );

  /** The same "from" price as on the product cards. */
  const cheapest = Math.min(
    ...(activeSku?.priceTiers ?? []).map((t) => t.unitPrice),
  );

  const tierRanges = useMemo(
    () => buildTierRanges(activeSku?.priceTiers ?? [], product.qtyStep),
    [activeSku, product.qtyStep],
  );

  // ── Gallery: axis-1 images for the selected value, then shared ──
  const axis1 = product.options.find((o) => o.position === 1);
  const galleryImages = useMemo(() => {
    if (axis1) {
      const valueId = selection[axis1.id];
      const scoped = axis1.values.find((v) => v.id === valueId)?.images ?? [];
      if (scoped.length > 0) return [...scoped, ...product.sharedImages];
    }
    return product.sharedImages;
  }, [axis1, selection, product.sharedImages]);

  const choices = useMemo(
    () =>
      // Banners are sized with the calculator, not picked from round numbers.
      product.unit === "SQFT"
        ? []
        : quantityOptions(activeSku?.priceTiers ?? [], priced.moq),
    [product.unit, activeSku, priced.moq],
  );

  // The exact variant, for the quote list and WhatsApp.
  const optionQuery = useMemo(() => {
    const params = new URLSearchParams();
    for (const opt of product.options) {
      const value = opt.values.find((v) => v.id === selection[opt.id]);
      if (value) params.set(opt.paramKey, value.valueCode);
    }
    const s = params.toString();
    return s ? `?${s}` : "";
  }, [product.options, selection]);

  const handleSelect = useCallback(
    (optionId: string, valueId: string) => {
      const next = { ...selection, [optionId]: valueId };
      writeUrlQuery(
        Object.fromEntries(
          product.options.map((opt) => [
            opt.paramKey,
            opt.values.find((v) => v.id === next[opt.id])?.valueCode ?? null,
          ]),
        ),
        "replace",
      );
      setAdded(false);
    },
    [product.options, selection],
  );

  // Values that would leave no active SKU, given everything else selected.
  const unavailable = useMemo(() => {
    const off = new Set<string>();
    for (const opt of product.options) {
      for (const value of opt.values) {
        const candidate = { ...selection, [opt.id]: value.id };
        const exists = product.skus.some((sku) =>
          product.options.every((o) => sku.optionValueIds[o.id] === candidate[o.id]),
        );
        if (!exists) off.add(value.id);
      }
    }
    return off;
  }, [product.options, product.skus, selection]);

  const optionLabels = useMemo(
    () =>
      product.options
        .map((opt) => ({
          option: opt.name,
          value: opt.values.find((v) => v.id === selection[opt.id])?.label ?? "",
        }))
        .filter((o) => o.value),
    [product.options, selection],
  );

  // ── Actions ──
  function handleAddToList() {
    if (!activeSku) return;
    if (quantity === null) {
      setAskQuantity(true);
      document.getElementById("quantity")?.focus();
      return;
    }
    addToList({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      skuId: activeSku.id,
      optionLabels,
      optionQuery,
      imageUrl: galleryImages[0]?.url ?? null,
      unit: product.unit,
      unitLabel: product.unitLabel,
      qtyStep: product.qtyStep,
      quantity,
      note: note || undefined,
    });

    setAdded(true);
    toast.success("Added to your quote list", {
      description: `${product.name}: ${formatQty(quantity, product.unit, product.unitLabel)}`,
      action: { label: "View list", onClick: () => router.push("/quote-list") },
    });
  }

  const requestOf = JSON.stringify([product.id, selection, quantity, note]);
  const sent = brief.sent?.of === requestOf ? brief.sent : null;

  /** Saves the request and opens WhatsApp with this exact item written out. */
  function handleRequest() {
    void send({
      subject: product.id,
      of: requestOf,
      origin: "PRODUCT",
      answers: answersFor(brief, product.id),
      lines: [
        {
          skuId: activeSku?.id ?? "",
          productId: product.id,
          name: product.name,
          slug: product.slug,
          options: optionLabels,
          optionQuery,
          quantity: quantity ?? 0,
          unit: product.unit,
          unitLabel: product.unitLabel,
          note,
        },
      ],
    });
  }

  const isSqft = product.unit === "SQFT";
  const lead = formatLeadTime(product.leadTimeDaysMin, product.leadTimeDaysMax);
  const branding = brandingMethods(product.specs);
  // resolvePrice() falls back to 1. Never show that as a real minimum.
  const hasMinimum =
    activeSku?.moq || product.moq || activeSku?.priceTiers.length;
  const minimum = hasMinimum
    ? formatQty(priced.moq, product.unit, product.unitLabel)
    : null;
  const usedIn = solutionLinksFor([product.slug]);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <ProductGallery
          images={galleryImages}
          productName={product.name}
          crossFade={product.swapsOnAxis1}
        />
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-4xl">
          {product.name}
        </h1>
        {product.subtitle ? (
          <p className="mt-1.5 text-base text-muted">{product.subtitle}</p>
        ) : null}
        {product.shortDescription ? (
          <p className="mt-4 text-base leading-relaxed text-body">
            {product.shortDescription}
          </p>
        ) : null}
        <p className="mt-3 text-base text-body">
          {usedIn.length > 0
            ? "We also supply it as part of "
            : "Need more than one item? See our "}
          <SolutionLinks links={usedIn} />.
        </p>

        <dl className="mt-6 border-b border-line">
          {[
            ["Minimum", minimum],
            ["Production time", lead ? `${lead} after artwork approval` : null],
            ["Branding", branding],
            ["Delivery", "Across Bangladesh"],
            [
              "Indicative price",
              priced.isPriceOnRequest
                ? "On request"
                : `${quantity === null && cheapest !== priced.unitPrice ? "From " : ""}${formatBDT(
                    quantity === null ? cheapest : priced.unitPrice,
                  )} per ${unitLabel(product.unit, 1, product.unitLabel)}`,
            ],
          ].map(([label, value]) =>
            value ? (
              <div
                key={label}
                className="grid grid-cols-[8.5rem_1fr] gap-x-4 border-t border-line py-2.5"
              >
                <dt className="text-sm leading-6 text-muted">{label}</dt>
                <dd className="text-base font-medium tabular-nums text-ink">
                  {value}
                </dd>
              </div>
            ) : null,
          )}
        </dl>

        {/* Variants */}
        {product.options.length > 0 ? (
          <div className="mt-6">
            <VariantSelector
              options={product.options}
              selection={selection}
              onSelect={handleSelect}
              unavailable={unavailable}
            />
          </div>
        ) : null}

        {/* Quantity */}
        <div className="mt-5 space-y-3">
          {isSqft ? (
            <SqftCalculator
              onApply={(sqft, description) => {
                setQuantity(Math.max(sqft, product.qtyStep));
                setNote(`Size: ${description}`);
              }}
            />
          ) : null}

          <label htmlFor="quantity" className="block text-sm font-semibold text-ink">
            How many do you need?
          </label>

          {choices.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={quantity === choice}
                  onClick={() => setQuantity(choice)}
                  className={cn(
                    "min-h-11 min-w-14 rounded-lg border px-3.5 text-sm font-medium tabular-nums transition-colors",
                    quantity === choice
                      ? "border-brand bg-brand-tint text-brand"
                      : "border-line-strong bg-white text-ink hover:border-ink",
                  )}
                >
                  {choice.toLocaleString("en-BD")}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="sm:w-52">
              <QuantityInput
                id="quantity"
                value={quantity}
                onChange={setQuantity}
                allowEmpty
                qtyStep={product.qtyStep}
                unit={product.unit}
                unitLabelOverride={product.unitLabel}
              />
            </div>

            {quantity !== null && priced.lineTotal !== null ? (
              <p className="text-sm text-muted">
                <span className="tabular-nums">
                  {formatQty(quantity, product.unit, product.unitLabel)}
                </span>{" "}
                × {formatBDT(priced.unitPrice)} ={" "}
                <span className="text-lg font-semibold tabular-nums text-ink">
                  {formatBDT(priced.lineTotal)}
                </span>
              </p>
            ) : null}
          </div>

          <p role="status" className={askQuantity ? "text-sm font-medium text-warning" : "sr-only"}>
            {askQuantity ? "Choose or type a quantity to add this to your list." : ""}
          </p>

          {priced.belowMoq ? (
            <p className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-tint px-3 py-2.5 text-xs text-warning">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                Below the {formatQty(priced.moq, product.unit, product.unitLabel)}{" "}
                minimum. Ask us anyway, we can often make smaller runs
                work, especially alongside other items.
              </span>
            </p>
          ) : quantity !== null && priced.belowLowestTier ? (
            <p className="flex items-start gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-xs text-muted">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
              <span>
                Priced at the lowest published band. We confirm the exact rate for
                this quantity in the quotation.
              </span>
            </p>
          ) : null}

          {priced.savingVsFirstTier ? (
            <p className="text-xs font-medium text-success">
              Saving {formatBDT(priced.savingVsFirstTier)} per{" "}
              {unitLabel(product.unit, 1, product.unitLabel)} at this quantity.
            </p>
          ) : null}
        </div>

        {/* Note */}
        <div className="mt-4">
          <label
            htmlFor="line-note"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-muted"
          >
            Anything we should know? <span className="font-normal normal-case tracking-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="line-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Deadline, artwork status, colour reference, delivery address…"
            className="w-full resize-none rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
          />
        </div>

        {/* Phones have the first button in the bar at the bottom of the screen. */}
        <div className="mt-5 flex gap-3">
          <Button
            type="button"
            onClick={handleRequest}
            disabled={pending}
            size="lg"
            className="hidden flex-1 md:inline-flex"
          >
            <MessageCircle className="size-5" aria-hidden />
            {pending ? "Opening WhatsApp…" : "Request a quotation"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleAddToList}
            disabled={!activeSku}
            className={cn(
              "flex-1 md:flex-none",
              added && "border-success/30 bg-success/10 text-success",
            )}
          >
            {added ? (
              <Check className="size-5" aria-hidden />
            ) : (
              <ListPlus className="size-5" aria-hidden />
            )}
            {added ? "Added" : "Add to quote list"}
          </Button>
        </div>

        {sent ? (
          <div className="mt-4">
            <SentNote sent={sent} />
          </div>
        ) : null}

        {!activeSku ? (
          <p className="mt-3 rounded-lg border border-warning/25 bg-warning-tint px-3 py-2.5 text-xs text-warning">
            That combination isn&apos;t available. Try a different option above,
            or message us, we can usually make it.
          </p>
        ) : null}

        <p className="mt-4 text-sm text-muted">
          Just a question?{" "}
          <WhatsAppLink
            context="product"
            about={product.name}
            path={`/products/${product.slug}${optionQuery}`}
            className="font-medium text-ink underline underline-offset-4 hover:text-brand"
          >
            WhatsApp us
          </WhatsAppLink>
        </p>

        <section aria-labelledby="price-title" className="mt-10">
          <h2
            id="price-title"
            className="text-lg font-semibold tracking-tight text-ink sm:text-xl"
          >
            {priced.isPriceOnRequest ? "How it is priced" : "Indicative bulk price"}
          </h2>
          {priced.isPriceOnRequest ? (
            <p className="mt-2 text-base leading-relaxed text-body">
              This item is priced from your brief, because size, material,
              finish and quantity all change the figure. Send us what you need
              and we will reply with an exact price.
            </p>
          ) : (
            <>
              <p className="mb-4 mt-2 text-sm leading-relaxed text-muted">
                {PRICE_NOTE}
              </p>
              <TierTable
                tiers={tierRanges}
                activeIndex={quantity === null ? -1 : priced.tierIndex}
                unit={product.unit}
                unitLabel={product.unitLabel}
                onPick={(minQty) => setQuantity(Math.max(minQty, product.qtyStep))}
              />
            </>
          )}
        </section>
      </div>

      <MobileActionBar>
        {sent ? (
          <SentNote sent={sent} />
        ) : (
          <Button
            type="button"
            onClick={handleRequest}
            disabled={pending}
            size="lg"
            className="flex-1"
          >
            <MessageCircle className="size-5" aria-hidden />
            {pending ? "Opening WhatsApp…" : "Request a quotation"}
          </Button>
        )}
      </MobileActionBar>
    </div>
  );
}
