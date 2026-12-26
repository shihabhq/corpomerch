/** "Gift boxes" and "gift-box" both become " gift box ". */
function normalise(text: string): string {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const singular = words.map((word) =>
    word.replace(/(x|ch|sh|ss)es$/, "$1").replace(/([^s])s$/, "$1"),
  );
  return ` ${singular.join(" ")} `;
}

/**
 * Products that carry the searched words in the name, subtitle or a tag, name
 * matches first. Whole words only, so "pen" does not find "open".
 */
export function matchByWords<
  T extends { name: string; subtitle: string | null; tags: string[] },
>(products: T[], query: string): T[] {
  const wanted = normalise(query);
  if (!wanted.trim()) return [];

  const has = (text: string) => normalise(text).includes(wanted);
  const inName = products.filter((p) => has(p.name));
  const elsewhere = products.filter(
    (p) => !has(p.name) && [p.subtitle ?? "", ...p.tags].some(has),
  );
  return [...inName, ...elsewhere];
}
