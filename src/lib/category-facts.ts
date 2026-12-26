import type { UnitKindLike } from "./pricing.ts";
import { formatLeadTime, formatQty } from "./utils.ts";

interface OrderFacts {
  unit: UnitKindLike;
  unitLabel: string | null;
  effectiveMoq: number | null;
  leadTimeDaysMin: number | null;
  leadTimeDaysMax: number | null;
}

/**
 * The minimum, production time and delivery area of a category in plain
 * sentences. Read from its products, so it never disagrees with their pages.
 */
export function describeOrdering(products: OrderFacts[]): string {
  // Pieces and square feet cannot be compared, so one minimum for each unit.
  const lowest = new Map<string, OrderFacts & { effectiveMoq: number }>();
  for (const p of products) {
    if (!p.effectiveMoq) continue;
    const known = lowest.get(p.unit);
    if (!known || p.effectiveMoq < known.effectiveMoq) {
      lowest.set(p.unit, { ...p, effectiveMoq: p.effectiveMoq });
    }
  }
  const minimums = [...lowest.values()].map((p) =>
    formatQty(p.effectiveMoq, p.unit, p.unitLabel)
  );

  const timed = products.filter((p) => p.leadTimeDaysMin && p.leadTimeDaysMax);
  const time = timed.length
    ? formatLeadTime(
        Math.min(...timed.map((p) => p.leadTimeDaysMin!)),
        Math.max(...timed.map((p) => p.leadTimeDaysMax!))
      )
    : null;

  const varies = products.length > 1 ? ", depending on the item" : "";
  return [
    minimums.length
      ? `Minimum orders start at ${minimums.join(" or ")}${varies}.`
      : null,
    time ? `Production takes ${time} after you approve the artwork.` : null,
    "We deliver across Bangladesh.",
  ]
    .filter(Boolean)
    .join(" ");
}
