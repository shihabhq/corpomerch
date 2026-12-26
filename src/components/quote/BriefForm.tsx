"use client";

import Link from "next/link";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Loader2, MessageCircle } from "lucide-react";

import { BriefSent } from "@/components/quote/BriefSent";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Button, ChoiceGroup, FieldError } from "@/components/ui";
import {
  ARTWORK_STATES,
  DELIVERY_SCOPES,
  HEARD_FROM,
  QUANTITY_BANDS,
  USE_CASES,
} from "@/data/brief";
import {
  bandForQuantity,
  type BriefAnswers,
  type BriefLine,
} from "@/lib/brief";
import { useUrlQuery } from "@/lib/url-query";
import { useSendBrief } from "@/lib/use-send-brief";
import { formatQty } from "@/lib/utils";
import { useBriefStore } from "@/store/brief";
import { useQuoteList } from "@/store/quote-list";

/** Every orderable variant, to name the one in `?sku=`. */
export type BriefCatalogue = Record<
  string,
  Omit<BriefLine, "quantity" | "note">
>;

const REQUIRED = {
  useCase: "Choose what it is for.",
  quantityBand: "Choose a rough quantity. “Not sure yet” is fine.",
  company: "Enter your company or organisation.",
  name: "Enter your name.",
} as const;
type RequiredKey = keyof typeof REQUIRED;

const inputClasses =
  "mt-2 w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

const noSubscription = () => () => {};
/** YYYY-MM-DD here, not in UTC. Empty on the server, which is cached. */
const today = () => new Date().toLocaleDateString("en-CA");

export function BriefForm({ catalogue }: { catalogue: BriefCatalogue }) {
  const params = new URLSearchParams(useUrlQuery());
  const savedLines = useQuoteList((s) => s.lines);
  // The quote list page says which items are no longer available.
  const listLines = savedLines.filter((line) => catalogue[line.skuId]);
  const { answers, itemNote, subject: savedSubject, sent } = useBriefStore();
  const setAnswer = useBriefStore((s) => s.setAnswer);
  const edit = useBriefStore((s) => s.edit);
  const startAgain = useBriefStore((s) => s.startAgain);
  const { send, pending } = useSendBrief();
  const minDate = useSyncExternalStore(noSubscription, today, () => "");

  const form = useRef<HTMLFormElement>(null);
  const [checked, setChecked] = useState(false);

  // ── What this request is about ──
  const sku = params.get("sku") ?? "";
  const product = catalogue[sku];
  const subject = product ? sku : listLines.length > 0 ? "list" : "open";
  const isSaved = savedSubject === subject;

  const lines: (BriefLine & { skuId: string })[] = product
    ? [
        {
          ...product,
          skuId: sku,
          quantity: Math.max(0, Number(params.get("qty")) || 0),
          note: isSaved ? itemNote : "",
        },
      ]
    : listLines.map((line) => ({
        skuId: line.skuId,
        name: line.productName,
        slug: line.productSlug,
        options: line.optionLabels,
        optionQuery: line.optionQuery,
        quantity: line.quantity,
        unit: line.unit,
        unitLabel: line.unitLabel,
        note: line.note,
      }));

  // ── Answers, with what the page they came from already tells us ──
  const forParam = params.get("for");
  // Square feet say nothing about how many people or sets it is for.
  const quantities = lines
    .filter((l) => l.unit !== "SQFT")
    .map((l) => l.quantity);
  const current: BriefAnswers = {
    ...(isSaved
      ? answers
      : { company: answers.company, name: answers.name, phone: answers.phone }),
  };
  current.useCase ??= USE_CASES.find((u) => u.value === forParam)?.value;
  current.quantityBand ??= bandForQuantity(Math.max(0, ...quantities));

  const missing = (Object.keys(REQUIRED) as RequiredKey[]).filter(
    (key) => !current[key]?.trim()
  );
  const errorFor = (key: RequiredKey) =>
    checked && missing.includes(key) ? REQUIRED[key] : undefined;

  const set = (key: keyof BriefAnswers) => (value: string) =>
    setAnswer(subject, key, value);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (missing.length > 0) {
      setChecked(true);
      form.current
        ?.querySelector<HTMLElement>(`[name="${missing[0]}"]`)
        ?.focus();
      return;
    }
    void send({
      subject,
      origin: product ? "PRODUCT" : listLines.length > 0 ? "CART" : "BRIEF",
      answers: current,
      lines,
    });
  }

  if (sent) {
    return (
      <BriefSent
        sent={sent}
        onEdit={edit}
        onStartAgain={() => {
          setChecked(false);
          startAgain();
        }}
      />
    );
  }

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate className="space-y-7">
      {lines.length > 0 ? (
        <section
          aria-labelledby="brief-items"
          className="rounded-xl border border-line bg-surface p-4 sm:p-5"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="brief-items" className="text-sm font-semibold text-ink">
              {product ? "Your item" : "From your quote list"}
            </h2>
            <Link
              href={
                product
                  ? `/products/${product.slug}${product.optionQuery}`
                  : "/quote-list"
              }
              className="text-sm font-medium text-brand underline underline-offset-4"
            >
              Change
            </Link>
          </div>
          <ul className="mt-3 space-y-2">
            {lines.map((line) => (
              <li key={line.skuId} className="text-sm text-body">
                <span className="font-medium text-ink">{line.name}</span>
                {line.options.length > 0
                  ? ` (${line.options.map((o) => o.value).join(" / ")})`
                  : ""}
                {line.quantity > 0
                  ? `, ${formatQty(line.quantity, line.unit, line.unitLabel)}`
                  : ""}
                {line.note ? (
                  <span className="block text-muted">{line.note}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ChoiceGroup
        name="useCase"
        legend="What is it for?"
        options={USE_CASES}
        value={current.useCase}
        onChange={set("useCase")}
        error={errorFor("useCase")}
      />

      <ChoiceGroup
        name="quantityBand"
        legend="Roughly how many?"
        hint={lines.length > 1 ? "Pieces or sets of the main item" : undefined}
        options={QUANTITY_BANDS}
        value={current.quantityBand}
        onChange={set("quantityBand")}
        error={errorFor("quantityBand")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="company"
          label="Company or organisation"
          autoComplete="organization"
          value={current.company}
          onChange={set("company")}
          error={errorFor("company")}
        />
        <TextField
          name="name"
          label="Your name"
          autoComplete="name"
          value={current.name}
          onChange={set("name")}
          error={errorFor("name")}
        />
      </div>

      <TextField
        name="message"
        label={
          lines.length > 0
            ? "Anything else we should know?"
            : "Which items do you have in mind?"
        }
        optional
        multiline
        placeholder={
          lines.length > 0
            ? "Colours, branding, delivery address"
            : "For example: notebook, pen and mug in one box"
        }
        value={current.message}
        onChange={set("message")}
      />

      <details className="group rounded-xl border border-line">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <span>
            Date, budget and delivery{" "}
            <span className="font-normal text-muted">(optional)</span>
          </span>
          <ChevronDown
            className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>

        <div className="space-y-6 border-t border-line p-4 sm:p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="neededBy"
              label="Date needed"
              type="date"
              min={minDate}
              value={current.neededBy}
              onChange={set("neededBy")}
            />
            <TextField
              name="budgetNote"
              label="Budget per piece or set"
              placeholder="In taka"
              value={current.budgetNote}
              onChange={set("budgetNote")}
            />
          </div>
          <ChoiceGroup
            name="deliveryScope"
            legend="Where should we deliver?"
            options={DELIVERY_SCOPES}
            value={current.deliveryScope}
            onChange={set("deliveryScope")}
          />
          <ChoiceGroup
            name="artwork"
            legend="Is your logo or artwork ready?"
            options={ARTWORK_STATES}
            value={current.artwork}
            onChange={set("artwork")}
          />
          <TextField
            name="phone"
            label="Phone number"
            type="tel"
            autoComplete="tel"
            value={current.phone}
            onChange={set("phone")}
          />
          <ChoiceGroup
            name="heardFrom"
            legend="How did you hear about us?"
            options={HEARD_FROM}
            value={current.heardFrom}
            onChange={set("heardFrom")}
          />
        </div>
      </details>

      <div>
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="w-full sm:w-auto"
        >
          {pending ? (
            <Loader2 className="size-5 animate-spin" aria-hidden />
          ) : (
            <MessageCircle className="size-5" aria-hidden />
          )}
          {pending ? "Opening WhatsApp…" : "Send my brief on WhatsApp"}
        </Button>
        <p className="mt-4 text-sm text-muted">
          <WhatsAppLink
            context="brief-skip"
            about={lines.length === 1 ? lines[0].name : undefined}
            path={
              product ? `/products/${product.slug}${product.optionQuery}` : "/"
            }
            className="font-medium text-ink underline underline-offset-4 hover:text-brand"
          >
            Skip this and chat on WhatsApp
          </WhatsAppLink>
        </p>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          We save these details to prepare your quotation. See the{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

function TextField({
  name,
  label,
  optional,
  multiline,
  value = "",
  onChange,
  error,
  ...rest
}: {
  name: string;
  label: string;
  optional?: boolean;
  multiline?: boolean;
  value?: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "date" | "tel";
  min?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const id = useId();
  const shared = {
    id,
    name,
    value,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => onChange(event.target.value),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: inputClasses,
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {optional ? (
          <span className="font-normal text-muted"> (optional)</span>
        ) : null}
      </label>
      {multiline ? (
        <textarea rows={2} placeholder={rest.placeholder} {...shared} />
      ) : (
        <input {...rest} {...shared} />
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
