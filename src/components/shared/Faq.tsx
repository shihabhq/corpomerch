import { ChevronDown } from "lucide-react";

/** Questions with visible answers. */
export function Faq({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <dl>
      {items.map((faq) => (
        <div key={faq.question} className="border-t border-line py-6">
          <dt className="text-lg font-semibold text-ink">{faq.question}</dt>
          <dd className="mt-2 max-w-[40rem] text-base leading-relaxed text-body">
            {faq.answer}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** One line per entry, opened by a tap. The text is still in the page. */
export function Accordion({
  items,
}: {
  items: { title: string; body: string }[];
}) {
  return (
    <div className="border-b border-line">
      {items.map((item) => (
        <details key={item.title} className="group border-t border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-semibold text-ink hover:text-brand [&::-webkit-details-marker]:hidden">
            {item.title}
            <ChevronDown
              className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="max-w-[40rem] pb-5 text-base leading-relaxed text-body">
            {item.body}
          </p>
        </details>
      ))}
    </div>
  );
}
