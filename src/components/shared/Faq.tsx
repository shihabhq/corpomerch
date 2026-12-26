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
