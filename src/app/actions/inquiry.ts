"use server";

import { Prisma } from "@prisma/client";
import { headers } from "next/headers";

import { CONTACT } from "@/data/site";
import { cleanAttribution, deriveChannel } from "@/lib/attribution";
import {
  buildBriefMessage,
  cleanBrief,
  cleanText,
  type BriefAnswers,
} from "@/lib/brief";
import { money, resolvePrice } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { getContact } from "@/lib/queries";
import { inquiryRef } from "@/lib/utils";
import { describeVariant } from "@/lib/variant-selection";
import { whatsAppUrl } from "@/lib/whatsapp";

/**
 * The only write path a visitor has.
 *
 * The browser sends SKU ids and quantities, and nothing else about a product is
 * trusted: names, options and prices are read again from the database here.
 *
 * Saving must never stop the customer. If it fails, the WhatsApp link is still
 * returned. A lost row is acceptable, a lost customer is not.
 */

/** Where the visitor started: a product page, the quote list, or neither. */
export type InquiryOrigin = "PRODUCT" | "CART" | "BRIEF";

export interface InquiryItemInput {
  skuId: string;
  /** 0 = not given */
  quantity: number;
  note?: string;
}

export interface InquirySubmission {
  origin: InquiryOrigin;
  answers: BriefAnswers;
  items: InquiryItemInput[];
  attribution: unknown;
  /** One per request, so sending it again updates the same inquiry. */
  clientKey: string;
  /** Shown to the customer. Replaced if another inquiry already has it. */
  ref: string;
}

const MAX_ITEMS = 50;
const MAX_QTY = 1_000_000;
const REF_PATTERN = /^CM-[2-9A-HJ-NP-Z]{4}$/;
const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function resolveItems(items: InquiryItemInput[]) {
  const inputs = (Array.isArray(items) ? items : [])
    .filter((i) => UUID_PATTERN.test(String(i?.skuId)))
    .slice(0, MAX_ITEMS)
    .map((i) => ({
      skuId: i.skuId,
      quantity: Math.min(MAX_QTY, Math.max(0, Number(i.quantity) || 0)),
      note: cleanText(i.note, 500),
    }));
  if (inputs.length === 0) return [];

  const skus = await prisma.sku.findMany({
    where: {
      id: { in: inputs.map((i) => i.skuId) },
      deletedAt: null,
      product: { status: "PUBLISHED", deletedAt: null },
    },
    include: {
      priceTiers: { orderBy: { minQty: "asc" } },
      optionValues: {
        include: {
          option: { select: { name: true, position: true } },
          optionValue: { select: { label: true, valueCode: true } },
        },
      },
      product: {
        select: {
          id: true,
          slug: true,
          name: true,
          unit: true,
          unitLabel: true,
          qtyStep: true,
          moq: true,
          pricingMode: true,
        },
      },
    },
  });
  const bySkuId = new Map(skus.map((s) => [s.id, s]));

  return inputs.flatMap(({ skuId, quantity, note }) => {
    const sku = bySkuId.get(skuId);
    if (!sku) return []; // unpublished or deleted since it was chosen
    const { product } = sku;

    const priced = resolvePrice({
      product: {
        pricingMode: product.pricingMode,
        moq: product.moq?.toNumber() ?? null,
        qtyStep: product.qtyStep.toNumber(),
        unit: product.unit,
      },
      sku: {
        id: sku.id,
        priceOnRequest: sku.priceOnRequest,
        moq: sku.moq?.toNumber() ?? null,
        priceTiers: sku.priceTiers.map((t) => ({
          minQty: t.minQty.toNumber(),
          unitPrice: t.unitPrice.toNumber(),
        })),
      },
      quantity,
    });

    return [
      {
        productId: product.id,
        skuId,
        name: product.name,
        slug: product.slug,
        ...describeVariant(sku.optionValues),
        quantity,
        unit: product.unit,
        unitLabel: product.unitLabel,
        note,
        // Without a quantity there is no price band to quote.
        unitPrice: quantity > 0 ? priced.unitPrice : null,
        lineTotal: quantity > 0 ? priced.lineTotal : null,
      },
    ];
  });
}

/** Creates the inquiry, or updates it when `clientKey` was sent before. */
async function saveInquiry(
  clientKey: string | null,
  firstRef: string,
  create: Omit<
    Prisma.InquiryUncheckedCreateInput,
    "ref" | "clientKey" | "items"
  >,
  items: Prisma.InquiryItemUncheckedCreateWithoutInquiryInput[]
): Promise<string> {
  let ref = firstRef;

  for (let attempt = 0; ; attempt++) {
    const existing = clientKey
      ? await prisma.inquiry.findUnique({
          where: { clientKey },
          select: { id: true, ref: true, status: true },
        })
      : null;

    if (existing) {
      // Once the team has started on it, the record stays as they saw it. The
      // WhatsApp message still carries what the customer changed.
      if (existing.status === "NEW") {
        await prisma.inquiry.update({
          where: { id: existing.id },
          data: { ...create, items: { deleteMany: {}, create: items } },
        });
      }
      return existing.ref;
    }

    try {
      await prisma.inquiry.create({
        data: { ...create, ref, clientKey, items: { create: items } },
      });
      return ref;
    } catch (error) {
      // Either a second tap won the race, and the next pass updates its row, or
      // another customer already has this four-character reference.
      const taken =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";
      if (!taken || attempt >= 3) throw error;
      ref = inquiryRef();
    }
  }
}

export async function sendInquiry(
  submission: InquirySubmission
): Promise<{ ref: string; whatsappUrl: string }> {
  const brief = cleanBrief(submission.answers ?? {});
  const items = await resolveItems(submission.items);
  const attribution = cleanAttribution(submission.attribution);
  let ref = REF_PATTERN.test(submission.ref) ? submission.ref : inquiryRef();

  try {
    const headerList = await headers();
    const total = money(items.reduce((sum, i) => sum + (i.lineTotal ?? 0), 0));

    ref = await saveInquiry(
      UUID_PATTERN.test(submission.clientKey) ? submission.clientKey : null,
      ref,
      {
        source:
          (["PRODUCT", "CART"] as const).find((o) => o === submission.origin) ??
          "BRIEF",
        ...brief,
        neededBy: brief.neededBy
          ? new Date(`${brief.neededBy}T00:00:00Z`)
          : null,
        totalEstimate: total > 0 ? total : null,
        channel: deriveChannel(attribution),
        landingPath: attribution.landingPath,
        firstReferrer: attribution.firstReferrer,
        utm: attribution.utm ?? Prisma.DbNull,
        userAgent: headerList.get("user-agent")?.slice(0, 400),
        referer: headerList.get("referer")?.slice(0, 400),
      },
      items.map((i) => ({
        productId: i.productId,
        skuId: i.skuId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
        note: i.note,
        productNameSnapshot: i.name,
        productSlugSnapshot: i.slug,
        optionsSnapshot: i.options,
        unitSnapshot: i.unit,
      }))
    );
  } catch (error) {
    console.error("[inquiry] could not be saved", ref, error);
  }

  const { whatsapp } = await getContact().catch(() => CONTACT);
  return {
    ref,
    whatsappUrl: whatsAppUrl(buildBriefMessage(brief, items, ref), whatsapp),
  };
}
