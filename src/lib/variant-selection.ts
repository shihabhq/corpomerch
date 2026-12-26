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
