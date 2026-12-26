"use client";

import { useId, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";

import { ChoiceGroup } from "@/components/ui";
import { ARTWORK_STATES, DELIVERY_SCOPES, HEARD_FROM } from "@/data/brief";
import type { BriefAnswers } from "@/lib/brief";
import { answersFor, LIST, useBriefStore } from "@/store/brief";

const inputClasses =
  "mt-2 w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-base text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

const noSubscription = () => () => {};
/** YYYY-MM-DD here, not in UTC. Empty on the server, which is cached. */
const today = () => new Date().toLocaleDateString("en-CA");

/** Nothing here is needed to send. It saves a few messages later. */
export function BriefDetails() {
  const store = useBriefStore();
  const current = answersFor(store, LIST);
  const minDate = useSyncExternalStore(noSubscription, today, () => "");
  const set = (key: keyof BriefAnswers) => (value: string) =>
    store.setAnswer(LIST, key, value);

  return (
    <details className="group rounded-xl border border-line">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <span>
          Add details{" "}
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
            name="company"
            label="Company or organisation"
            autoComplete="organization"
            value={current.company}
            onChange={set("company")}
          />
          <TextField
            name="name"
            label="Your name"
            autoComplete="name"
            value={current.name}
            onChange={set("name")}
          />
        </div>
        <TextField
          name="message"
          label="Anything else we should know?"
          multiline
          placeholder="Another item, colours, branding, delivery address"
          value={current.message}
          onChange={set("message")}
        />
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
  );
}

function TextField({
  name,
  label,
  multiline,
  value = "",
  onChange,
  ...rest
}: {
  name: string;
  label: string;
  multiline?: boolean;
  value?: string;
  onChange: (value: string) => void;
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
    className: inputClasses,
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea rows={2} placeholder={rest.placeholder} {...shared} />
      ) : (
        <input {...rest} {...shared} />
      )}
    </div>
  );
}
