import {
  ARTWORK_STATES,
  DELIVERY_SCOPES,
  HEARD_FROM,
  QUANTITY_BANDS,
  USE_CASES,
  type BriefOption,
} from "../data/brief.ts";
import type { UnitKindLike } from "./pricing";
import { absoluteUrl } from "./url.ts";
import { formatQty } from "./utils.ts";

/** What the visitor typed or tapped. Everything is text until it is cleaned. */
export interface BriefAnswers {
  useCase?: string;
  quantityBand?: string;
  company?: string;
  name?: string;
  phone?: string;
  /** Free text: items they have in mind, or anything else. */
  message?: string;
  /** YYYY-MM-DD */
  neededBy?: string;
  budgetNote?: string;
  deliveryScope?: string;
  artwork?: string;
  heardFrom?: string;
}

/** One product line, for showing and for the message. */
export interface BriefLine {
  name: string;
  slug: string;
  options: { option: string; value: string }[];
  /** Reproduces the exact variant, for example "?material=wood". */
  optionQuery: string;
  /** 0 = the visitor did not give a quantity. */
  quantity: number;
  unit: UnitKindLike;
  unitLabel: string | null;
  note?: string | null;
}

const optionOf = (options: BriefOption[], value: unknown) =>
  options.find((o) => o.value === value);

export const labelOf = (options: BriefOption[], value: unknown) =>
  optionOf(options, value)?.label;

/** Trimmed and cut to length, or null. The input comes from the browser. */
export function cleanText(value: unknown, max: number): string | null {
  return typeof value === "string" ? value.trim().slice(0, max) || null : null;
}

function cleanDate(value: unknown): string | null {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\d$/.test(value))
    return null;
  const date = new Date(`${value}T00:00:00Z`);
  // 2027-02-31 parses as 3 March, so compare it with what was typed.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
    ? value
    : null;
}

export type CleanBrief = ReturnType<typeof cleanBrief>;

/** Unknown codes and bad dates are dropped, never refused. */
export function cleanBrief(answers: BriefAnswers) {
  const code = (options: BriefOption[], value: unknown) =>
    optionOf(options, value)?.value ?? null;
  const artwork = code(ARTWORK_STATES, answers.artwork);

  return {
    useCase: code(USE_CASES, answers.useCase),
    quantityBand: code(QUANTITY_BANDS, answers.quantityBand),
    company: cleanText(answers.company, 160),
    name: cleanText(answers.name, 120),
    phone: cleanText(answers.phone, 40),
    message: cleanText(answers.message, 2000),
    neededBy: cleanDate(answers.neededBy),
    budgetNote: cleanText(answers.budgetNote, 160),
    deliveryScope: code(DELIVERY_SCOPES, answers.deliveryScope),
    artworkReady: artwork === null ? null : artwork === "ready",
    heardFrom: code(HEARD_FROM, answers.heardFrom),
  };
}

/** The band a quantity falls in. */
export function bandForQuantity(quantity: number): string | undefined {
  return [...QUANTITY_BANDS]
    .reverse()
    .find((b) => b.min !== undefined && quantity >= b.min)?.value;
}

/** "2027-01-12" becomes "12 Jan 2027". */
export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The WhatsApp message. Empty lines are left out. */
export function buildBriefMessage(
  brief: CleanBrief,
  lines: BriefLine[],
  ref: string
): string {
  const facts = [
    ["Company", brief.company],
    ["Name", brief.name],
    ["Phone", brief.phone],
    ["For", labelOf(USE_CASES, brief.useCase)],
    ["Quantity", labelOf(QUANTITY_BANDS, brief.quantityBand)],
    ["Needed by", brief.neededBy && formatDay(brief.neededBy)],
    ["Budget per piece or set", brief.budgetNote],
    ["Delivery", labelOf(DELIVERY_SCOPES, brief.deliveryScope)],
    [
      "Artwork",
      brief.artworkReady === null
        ? null
        : brief.artworkReady
          ? "Ready"
          : "Not ready yet",
    ],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);

  const items = lines.flatMap((line, i) => {
    const variant = line.options.length
      ? ` (${line.options.map((o) => o.value).join(" / ")})`
      : "";
    const quantity =
      line.quantity > 0
        ? `, ${formatQty(line.quantity, line.unit, line.unitLabel)}`
        : "";
    return [
      `${i + 1}. ${line.name}${variant}${quantity}`,
      `   ${absoluteUrl(`/products/${line.slug}${line.optionQuery}`)}`,
      ...(line.note ? [`   Note: ${line.note}`] : []),
    ];
  });

  return [
    "Hello CorpoMerch, I need a quotation.",
    facts.join("\n"),
    items.join("\n"),
    brief.message,
    `Ref: #${ref}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
