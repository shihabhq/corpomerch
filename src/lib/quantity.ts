const WITHOUT_TIERS = [50, 100, 250, 500];

/**
 * Quantities to offer as one-tap choices: where each price band starts, never
 * below the minimum order. Without published prices, common round numbers.
 */
export function quantityOptions(
  tiers: readonly { minQty: number }[],
  moq: number
): number[] {
  const values = tiers.length > 0 ? tiers.map((t) => t.minQty) : WITHOUT_TIERS;
  return [...new Set(values.map((value) => Math.max(value, moq)))]
    .sort((a, b) => a - b)
    .slice(0, 5);
}
