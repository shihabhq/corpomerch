/**
 * SEO titles and descriptions are typed in the admin. `{price}` stands for the
 * current lowest unit price, so a price change never leaves an old figure in
 * Google. The admin app has the same helper for its preview; change both.
 */
const PRICE_TOKEN = /\{price\}/gi;

/**
 * Returns null when the text needs a price and there is none, so the caller
 * falls back to its generated text instead of printing "from ".
 */
export function fillPriceToken(
  text: string | null | undefined,
  price: string | null
): string | null {
  if (!text?.trim()) return null;
  if (text.search(PRICE_TOKEN) === -1) return text;
  return price ? text.replace(PRICE_TOKEN, () => price) : null;
}

/**
 * Some saved titles already end in the brand, which the layout template adds.
 * Strips that suffix and says whether the brand is still in the title, in which
 * case the template must not add it again.
 */
export function splitBrand(title: string, brand: string) {
  const suffix = new RegExp(`(\\s*[|:–—-]\\s*${brand})+\\s*$`, "i");
  const clean = title.replace(suffix, "").trim() || title;
  return {
    title: clean,
    hasBrand: clean.toLowerCase().includes(brand.toLowerCase()),
  };
}
