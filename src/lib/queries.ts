import "server-only";

import { cache } from "react";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { toContactInfo } from "@/lib/contact";
import { matchByWords } from "@/lib/search";
import { imageUrl } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import type {
  CategoryTreeDTO,
  ProductCardDTO,
  ProductDetailDTO,
  ProductImageDTO,
  ProductOptionDTO,
  SkuDTO,
  SpecRow,
} from "@/types/catalog";

/**
 * The ONLY place Prisma rows become plain DTOs.
 *
 * Two rules hold everywhere in this file:
 *   1. Public queries always filter `status: PUBLISHED` and `deletedAt: null`.
 *      That lives in PUBLISHED below so no call site can forget it.
 *   2. Nothing returns a Decimal or a Date. Both break serialisation into a
 *      client component.
 */

const PUBLISHED = {
  status: "PUBLISHED",
  deletedAt: null,
} satisfies Prisma.ProductWhereInput;

const dec = (v: Prisma.Decimal | null | undefined): number | null =>
  v == null ? null : v.toNumber();

// ─── Mappers ─────────────────────────────────────────────────────────────────

type ImageRow = {
  id: string;
  storagePath: string | null;
  externalUrl: string | null;
  alt: string;
  width: number | null;
  height: number | null;
  blurDataUrl: string | null;
  optionValueId: string | null;
};

function toImage(row: ImageRow): ProductImageDTO {
  return {
    id: row.id,
    url: imageUrl(row),
    alt: row.alt,
    width: row.width,
    height: row.height,
    blurDataUrl: row.blurDataUrl,
    optionValueId: row.optionValueId,
  };
}

const productCardSelect = {
  id: true,
  slug: true,
  name: true,
  subtitle: true,
  shortDescription: true,
  unit: true,
  unitLabel: true,
  minUnitPrice: true,
  maxUnitPrice: true,
  effectiveMoq: true,
  pricingMode: true,
  isFeatured: true,
  primaryImage: {
    select: {
      id: true,
      storagePath: true,
      externalUrl: true,
      alt: true,
      width: true,
      height: true,
      blurDataUrl: true,
      optionValueId: true,
    },
  },
  categories: {
    where: { isPrimary: true },
    select: { category: { select: { slug: true, name: true } } },
    take: 1,
  },
  publishedAt: true,
  qtyStep: true,
  skus: {
    where: { isActive: true, deletedAt: null },
    orderBy: { isDefault: "desc" },
    select: { id: true },
    take: 1,
  },
  _count: { select: { skus: true, options: true } },
} satisfies Prisma.ProductSelect;

type ProductCardRow = Prisma.ProductGetPayload<{
  select: typeof productCardSelect;
}>;

function toCard(row: ProductCardRow): ProductCardDTO {
  const primary = row.categories[0]?.category ?? null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    shortDescription: row.shortDescription,
    unit: row.unit,
    unitLabel: row.unitLabel,
    minUnitPrice: dec(row.minUnitPrice),
    maxUnitPrice: dec(row.maxUnitPrice),
    effectiveMoq: dec(row.effectiveMoq),
    pricingMode: row.pricingMode,
    isFeatured: row.isFeatured,
    image: row.primaryImage ? toImage(row.primaryImage) : null,
    primaryCategory: primary,
    variantCount: row._count.skus,
    skuId: row._count.options === 0 ? (row.skus[0]?.id ?? null) : null,
    qtyStep: row.qtyStep.toNumber(),
    hasOptions: row._count.options > 0,
    publishedAt: row.publishedAt?.toISOString() ?? null,
  };
}

// ─── Products ────────────────────────────────────────────────────────────────

export interface ProductListParams {
  categorySlug?: string;
  query?: string;
}

function buildWhere(params: ProductListParams): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { ...PUBLISHED };
  const and: Prisma.ProductWhereInput[] = [];

  if (params.categorySlug) {
    // Match the category itself or any of its children, so a parent page shows
    // everything beneath it.
    and.push({
      categories: {
        some: {
          category: {
            OR: [
              { slug: params.categorySlug },
              { parent: { slug: params.categorySlug } },
            ],
          },
        },
      },
    });
  }

  if (params.query?.trim()) {
    const q = params.query.trim();
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
        { shortDescription: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { hasSome: [q.toLowerCase()] } },
      ],
    });
  }

  if (and.length) where.AND = and;
  return where;
}

/**
 * Every match, in "featured" order. The catalogue is small enough to send
 * whole, and the browser filters and sorts it (see lib/listing.ts), which is
 * what lets the listing pages be cached.
 */
export async function listProducts(
  params: ProductListParams = {}
): Promise<ProductCardDTO[]> {
  const orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: "desc" },
    { sortOrder: "asc" },
    { name: "asc" },
  ];

  // Whole words in the name, subtitle or tags come first. Descriptions mention
  // other items, so they only count when nothing else matches.
  if (params.query) {
    const named = matchByWords(
      await prisma.product.findMany({
        where: buildWhere({ ...params, query: undefined }),
        select: { id: true, name: true, subtitle: true, tags: true },
        orderBy,
      }),
      params.query
    );
    if (named.length > 0) {
      const found = await prisma.product.findMany({
        where: { id: { in: named.map((p) => p.id) } },
        select: productCardSelect,
      });
      const byId = new Map(found.map((row) => [row.id, row]));
      return named.flatMap(({ id }) => byId.get(id) ?? []).map(toCard);
    }
  }

  const rows = await prisma.product.findMany({
    where: buildWhere(params),
    select: productCardSelect,
    orderBy,
  });
  return rows.map(toCard);
}

export async function getRelatedProducts(
  productId: string,
  categorySlugs: string[],
  limit = 6
): Promise<ProductCardDTO[]> {
  const slug = { in: categorySlugs };
  const find = (where: Prisma.ProductWhereInput) =>
    prisma.product.findMany({
      where: { ...PUBLISHED, id: { not: productId }, ...where },
      select: productCardSelect,
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
      take: limit,
    });
  const related = await find({
    categories: { some: { category: { OR: [{ slug }, { parent: { slug } }] } } },
  });
  // A product alone in its category still leads somewhere.
  return (related.length > 0 ? related : await find({})).map(toCard);
}

/** Minimum and production time for the item lists on the solution pages. */
export async function getProductFacts(slugs: string[]) {
  const rows = await prisma.product.findMany({
    where: { ...PUBLISHED, slug: { in: slugs } },
    select: {
      slug: true,
      unit: true,
      unitLabel: true,
      effectiveMoq: true,
      leadTimeDaysMin: true,
      leadTimeDaysMax: true,
    },
  });
  return new Map(
    rows.map(({ effectiveMoq, ...row }) => [
      row.slug,
      { ...row, effectiveMoq: dec(effectiveMoq) },
    ])
  );
}

/** Cached per render: metadata and the page both need it. */
export const getProductDetail = cache(
  async (slug: string): Promise<ProductDetailDTO | null> => {
    const row = await prisma.product.findFirst({
      where: { ...PUBLISHED, slug },
      include: {
        categories: {
          include: {
            category: {
              include: { parent: { select: { slug: true, name: true } } },
            },
          },
          orderBy: { sortOrder: "asc" },
        },
        options: {
          orderBy: { position: "asc" },
          include: { values: { orderBy: { sortOrder: "asc" } } },
        },
        images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        skus: {
          where: { isActive: true, deletedAt: null },
          orderBy: { sortOrder: "asc" },
          include: {
            priceTiers: { orderBy: { minQty: "asc" } },
            optionValues: true,
          },
        },
      },
    });

    if (!row) return null;

    const imagesByValue = new Map<string, ProductImageDTO[]>();
    const sharedImages: ProductImageDTO[] = [];
    for (const img of row.images) {
      const dto = toImage(img);
      if (img.optionValueId) {
        const list = imagesByValue.get(img.optionValueId) ?? [];
        list.push(dto);
        imagesByValue.set(img.optionValueId, list);
      } else {
        sharedImages.push(dto);
      }
    }

    const options: ProductOptionDTO[] = row.options.map((opt) => ({
      id: opt.id,
      position: opt.position,
      name: opt.name,
      paramKey: slugify(opt.name),
      helpText: opt.helpText,
      displayAs: opt.displayAs,
      values: opt.values.map((v) => ({
        id: v.id,
        label: v.label,
        valueCode: v.valueCode,
        swatchHex: v.swatchHex,
        description: v.description,
        isDefault: v.isDefault,
        images: imagesByValue.get(v.id) ?? [],
      })),
    }));

    const axis1 = options.find((o) => o.position === 1);
    const valuesWithImages =
      axis1?.values.filter((v) => v.images.length > 0).length ?? 0;

    const skus: SkuDTO[] = row.skus.map((sku) => ({
      id: sku.id,
      skuCode: sku.skuCode,
      label: sku.label,
      isDefault: sku.isDefault,
      priceOnRequest: sku.priceOnRequest,
      moq: dec(sku.moq),
      priceTiers: sku.priceTiers.map((t) => ({
        minQty: t.minQty.toNumber(),
        unitPrice: t.unitPrice.toNumber(),
        compareAtPrice: dec(t.compareAtPrice),
        note: t.note,
      })),
      optionValueIds: Object.fromEntries(
        sku.optionValues.map((ov) => [ov.optionId, ov.optionValueId])
      ),
    }));

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      subtitle: row.subtitle,
      shortDescription: row.shortDescription,
      description: row.description,
      specs: Array.isArray(row.specs)
        ? (row.specs as unknown as SpecRow[])
        : [],
      tags: row.tags,
      unit: row.unit,
      unitLabel: row.unitLabel,
      qtyStep: row.qtyStep.toNumber(),
      moq: dec(row.moq),
      pricingMode: row.pricingMode,
      currency: row.currency,
      leadTimeDaysMin: row.leadTimeDaysMin,
      leadTimeDaysMax: row.leadTimeDaysMax,
      minUnitPrice: dec(row.minUnitPrice),
      maxUnitPrice: dec(row.maxUnitPrice),
      effectiveMoq: dec(row.effectiveMoq),
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
      categories: row.categories.map((pc) => ({
        id: pc.category.id,
        slug: pc.category.slug,
        name: pc.category.name,
        isPrimary: pc.isPrimary,
        parentSlug: pc.category.parent?.slug ?? null,
        parentName: pc.category.parent?.name ?? null,
      })),
      options,
      skus,
      sharedImages,
      swapsOnAxis1: valuesWithImages >= 2,
    };
  }
);

export async function getAllProductSlugs(): Promise<
  { slug: string; updatedAt: Date }[]
> {
  return prisma.product.findMany({
    where: PUBLISHED,
    select: { slug: true, updatedAt: true },
    orderBy: { sortOrder: "asc" },
  });
}

// ─── Categories ──────────────────────────────────────────────────────────────

const publishedProductIds = {
  where: { product: PUBLISHED },
  select: { productId: true },
} satisfies Prisma.Category$productsArgs;

/** A product in both a parent and its child counts once. */
function countProducts(
  ...groups: { products: { productId: string }[] }[]
): number {
  return new Set(groups.flatMap((g) => g.products.map((p) => p.productId)))
    .size;
}

export const getCategoryTree = cache(async (): Promise<CategoryTreeDTO[]> => {
  const rows = await prisma.category.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: { sortOrder: "asc" },
    include: {
      products: publishedProductIds,
      children: {
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        include: { products: publishedProductIds },
      },
    },
  });

  return rows
    .filter((c) => c.parentId === null)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      iconKey: c.iconKey,
      // A parent's own count excludes children, so roll them up for the nav.
      productCount: countProducts(c, ...c.children),
      children: c.children.map((ch) => ({
        id: ch.id,
        slug: ch.slug,
        name: ch.name,
        description: ch.description,
        iconKey: ch.iconKey,
        productCount: countProducts(ch),
        children: [],
      })),
    }));
});

export const getCategory = cache(async (slug: string) => {
  return prisma.category.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      parent: { select: { slug: true, name: true } },
      children: {
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: { slug: true, name: true, iconKey: true },
      },
    },
  });
});

export async function getAllCategorySlugs() {
  return prisma.category.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    select: { slug: true, updatedAt: true },
  });
}

// ─── Site content ────────────────────────────────────────────────────────────

export const getSiteSettings = cache(async () =>
  prisma.siteSetting.findUnique({ where: { id: 1 } })
);

/** The only source of phone, WhatsApp, email, address and social links. */
export async function getContact() {
  return toContactInfo(await getSiteSettings());
}

export async function getFaqs() {
  return prisma.faq.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }],
    select: { id: true, question: true, answer: true, category: true },
  });
}

export async function getHomepageBanners() {
  return prisma.homepageBanner.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getTestimonials() {
  return prisma.testimonial.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

/** One photograph in a case study's gallery, as stored in PortfolioItem.gallery. */
export interface PortfolioImage {
  storagePath: string;
  alt: string;
  width?: number;
  height?: number;
  blurDataUrl?: string;
}

function toGallery(value: unknown): PortfolioImage[] {
  return Array.isArray(value) ? (value as PortfolioImage[]) : [];
}

/** All case studies, or only those that used one of these products. */
export async function getPortfolioItems(productIds?: string[]) {
  const rows = await prisma.portfolioItem.findMany({
    where: {
      status: "PUBLISHED",
      ...(productIds
        ? { products: { some: { productId: { in: productIds } } } }
        : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { eventDate: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      client: true,
      clientApproved: true,
      quantityNote: true,
      leadTimeNote: true,
      isFeatured: true,
      eventType: true,
      summary: true,
      coverPath: true,
      eventDate: true,
      gallery: true,
    },
  });

  return rows.map(({ clientApproved, ...row }) => ({
    ...row,
    client: clientApproved ? row.client : null,
    gallery: toGallery(row.gallery),
  }));
}

export const getPortfolioItem = cache(async (slug: string) => {
  const row = await prisma.portfolioItem.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      products: {
        // Filter at the database, not after — an unpublished product must not
        // reach the page at all, or the case study links to a 404.
        where: { product: PUBLISHED },
        orderBy: { sortOrder: "asc" },
        select: { product: { select: productCardSelect } },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    client: row.clientApproved ? row.client : null,
    eventType: row.eventType,
    summary: row.summary,
    description: row.description,
    industry: row.industry,
    services: row.services,
    quantityNote: row.quantityNote,
    leadTimeNote: row.leadTimeNote,
    eventDate: row.eventDate,
    coverPath: row.coverPath,
    gallery: toGallery(row.gallery),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    updatedAt: row.updatedAt,
    // Only surface products that are still published — a case study should
    // never link to a 404.
    products: row.products
      .map((link) => link.product)
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map(toCard),
  };
});

export async function getAllPortfolioSlugs() {
  return prisma.portfolioItem.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
  });
}
