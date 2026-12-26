"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock4,
  ListPlus,
  Package,
} from "lucide-react";
import { toast } from "sonner";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ProductGallery } from "@/components/product/ProductGallery";
import { QuantityInput, SqftCalculator } from "@/components/product/QuantityInput";
import { TierTable } from "@/components/product/TierTable";
import { VariantSelector } from "@/components/product/VariantSelector";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { buildTierRanges, resolvePrice } from "@/lib/pricing";
import { quantityOptions } from "@/lib/quantity";
import { useUrlQuery, writeUrlQuery } from "@/lib/url-query";
import { cn, formatBDT, formatQty, unitLabel } from "@/lib/utils";
import { resolveSelection } from "@/lib/variant-selection";
import { useBriefStore } from "@/store/brief";
import { useQuoteList } from "@/store/quote-list";
import type { ProductDetailDTO } from "@/types/catalog";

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
  const startFromProduct = useBriefStore((s) => s.startFromProduct);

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

  const requestHref = activeSku
    ? `/request-quote?sku=${activeSku.id}${quantity === null ? "" : `&qty=${quantity}`}`
    : "/request-quote";
  function handleRequest() {
    if (activeSku) startFromProduct(activeSku.id, note);
  }

  const isSqft = product.unit === "SQFT";
  const lead =
    product.leadTimeDaysMin && product.leadTimeDaysMax
      ? product.leadTimeDaysMin === product.leadTimeDaysMax
        ? `${product.leadTimeDaysMin} working days`
        : `${product.leadTimeDaysMin}–${product.leadTimeDaysMax} working days`
      : null;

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
        {/* Title block */}
        <div className="flex flex-wrap items-center gap-2">
          {product.badgeText ? <Badge>{product.badgeText}</Badge> : null}
          {lead ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <Clock4 className="size-3.5" aria-hidden />
              Ready in {lead}
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {product.name}
        </h1>
        {product.subtitle ? (
          <p className="mt-1 text-sm font-medium text-brand">{product.subtitle}</p>
        ) : null}
        {product.shortDescription ? (
          <p className="mt-3 text-sm leading-relaxed text-body">
            {product.shortDescription}
          </p>
        ) : null}

        {/* Headline price */}
        <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {priced.isPriceOnRequest ? (
            <span className="text-2xl font-semibold text-ink">Price on request</span>
          ) : (
            <>
              {quantity === null && cheapest !== priced.unitPrice ? (
                <span className="text-sm text-muted">from</span>
              ) : null}
              <span className="text-3xl font-semibold tabular-nums text-brand">
                {formatBDT(quantity === null ? cheapest : priced.unitPrice)}
              </span>
              <span className="text-sm text-muted">
                per {unitLabel(product.unit, 1, product.unitLabel)}
              </span>
            </>
          )}
          {priced.moq ? (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted">
              <Package className="size-3.5" aria-hidden />
              MOQ {formatQty(priced.moq, product.unit, product.unitLabel)}
            </span>
          ) : null}
        </div>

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

        {/* Pricing */}
        <div className="mt-6">
          {priced.isPriceOnRequest ? (
            <div className="rounded-xl border border-brand/20 bg-brand-tint p-5">
              <h2 className="text-sm font-semibold text-ink">
                This one is quoted, not listed
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-body">
                The price depends on the specification: size, materials,
                finishing and quantity all move it. Send us what you need and
                we&apos;ll come back with an exact figure, usually the same day.
              </p>
            </div>
          ) : (
            <>
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                Bulk pricing
              </h2>
              <TierTable
                tiers={tierRanges}
                activeIndex={quantity === null ? -1 : priced.tierIndex}
                unit={product.unit}
                unitLabel={product.unitLabel}
                onPick={(minQty) => setQuantity(Math.max(minQty, product.qtyStep))}
              />
            </>
          )}
        </div>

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
            Anything we should know? <span className="font-normal normal-case tracking-normal text-faint">(optional)</span>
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
          <ButtonLink
            href={requestHref}
            onClick={handleRequest}
            size="lg"
            className="hidden flex-1 md:inline-flex"
          >
            Request a quotation
          </ButtonLink>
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
      </div>

      <MobileActionBar
        href={requestHref}
        onRequest={handleRequest}
        context="product-bar"
        about={product.name}
        path={`/products/${product.slug}${optionQuery}`}
      />
    </div>
  );
}
