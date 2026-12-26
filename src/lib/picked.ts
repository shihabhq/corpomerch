import type { Solution } from "@/data/solutions";
import { assetUrl } from "@/lib/storage";
import { formatQty } from "@/lib/utils";
import type { PickedItem } from "@/store/quote-list";
import type { ProductCardDTO } from "@/types/catalog";

/** A photo that can be tapped onto the quote list. */
export interface KitItem extends PickedItem {
  label: string;
  /** Job photos fill the tile. Product photos keep their white border. */
  isJobPhoto?: boolean;
  minimum?: string;
}

export interface KitGroup {
  /** Code from USE_CASES in data/brief.ts. */
  useCase: string;
  label: string;
  items: KitItem[];
  /** Ready ideas: a name and the labels of its items. */
  ideas: { name: string; items: string[] }[];
}

export function toPicked(product: ProductCardDTO): PickedItem {
  return {
    productId: product.id,
    productSlug: product.slug,
    productName: product.name.trim(),
    skuId: product.skuId ?? "",
    imageUrl: product.image?.url ?? null,
    unit: product.unit,
    unitLabel: product.unitLabel,
    qtyStep: product.qtyStep,
  };
}

export function toKitItem(product: ProductCardDTO, label?: string): KitItem {
  return {
    ...toPicked(product),
    label: label ?? product.name.trim(),
    minimum: product.effectiveMoq
      ? `From ${formatQty(product.effectiveMoq, product.unit, product.unitLabel)}`
      : undefined,
  };
}

export function toKitGroup(
  solution: Solution,
  products: ProductCardDTO[]
): KitGroup {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return {
    useCase: solution.useCase,
    label: solution.name,
    ideas: solution.ideas,
    items: solution.items.map((item): KitItem => {
      const product = item.product ? bySlug.get(item.product) : undefined;
      if (product)
        return { ...toKitItem(product, item.name), note: item.note };
      // No product page: it goes on the list by name and is priced by hand.
      return {
        productId: "",
        productSlug: "",
        productName: item.name,
        skuId: "",
        imageUrl: assetUrl(item.photo),
        unit: "PC",
        unitLabel: null,
        qtyStep: 1,
        label: item.name,
        isJobPhoto: true,
      };
    }),
  };
}
