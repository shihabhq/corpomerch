import { slugify } from "@/lib/utils";
import type { ProductDetailDTO } from "@/types/catalog";

/**
 * Maps ?material=wood&width=20mm onto { optionId: optionValueId }. A missing or
 * unknown value falls back to that option's default.
 */
export function resolveSelection(
  options: ProductDetailDTO["options"],
  query: string
): Record<string, string> {
  const params = new URLSearchParams(query);
  const selection: Record<string, string> = {};

  for (const option of options) {
    const code = params.get(option.paramKey)?.toLowerCase();
    const chosen =
      (code && option.values.find((v) => v.valueCode.toLowerCase() === code)) ||
      option.values.find((v) => v.isDefault) ||
      option.values[0];

    if (chosen) selection[option.id] = chosen.id;
  }

  return selection;
}

/** The chosen options of a SKU, in order, and the query that reproduces them. */
export function describeVariant(
  optionValues: {
    option: { name: string; position: number };
    optionValue: { label: string; valueCode: string };
  }[]
): { options: { option: string; value: string }[]; optionQuery: string } {
  const sorted = [...optionValues].sort(
    (a, b) => a.option.position - b.option.position
  );
  const query = new URLSearchParams(
    sorted.map((v) => [slugify(v.option.name), v.optionValue.valueCode])
  ).toString();

  return {
    options: sorted.map((v) => ({
      option: v.option.name,
      value: v.optionValue.label,
    })),
    optionQuery: query ? `?${query}` : "",
  };
}
