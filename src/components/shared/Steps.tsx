import Image from "next/image";
import { FileCheck2 } from "lucide-react";

import { H2 } from "@/components/ui";
import { STEPS } from "@/data/home";
import { assetUrl } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";

/** What the customer sends: a small drawing of the chat. */
function ListPicture() {
  return (
    <span className="flex h-full flex-col justify-center gap-2 bg-[#e9e3da] p-4 text-[13px] leading-snug text-ink">
      <span className="ml-auto max-w-[90%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 shadow-sm">
        I need a quotation.
        <br />
        1. Notebook
        <br />
        2. Pen
        <br />
        3. Mug
      </span>
      <span className="mr-auto max-w-[90%] rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm">
        How many people is it for?
      </span>
    </span>
  );
}

/** What comes back: one page for the whole list. */
function QuotationPicture() {
  return (
    <span className="flex h-full items-end justify-center bg-surface-alt px-6 pt-5">
      <span className="flex h-full w-full max-w-44 flex-col gap-2 rounded-t-md bg-white p-3.5 text-xs text-body shadow-md">
        <span className="flex items-center justify-between text-[13px] font-semibold text-ink">
          Quotation
          <FileCheck2 className="size-4 text-brand" />
        </span>
        {["Notebook", "Pen", "Mug", "Delivery"].map((row) => (
          <span
            key={row}
            className="flex items-center justify-between border-t border-line pt-2"
          >
            {row}
            <span className="h-1.5 w-9 rounded-full bg-line-strong" />
          </span>
        ))}
      </span>
    </span>
  );
}

/** "How we work", on the homepage and /about. */
export function Steps() {
  return (
    <section aria-labelledby="steps-title" className="bg-ink">
      <div className={cn(CONTAINER, "py-14 md:py-20")}>
        <h2 id="steps-title" className={cn(H2, "text-white")}>
          How we work
        </h2>
        <ol className="mt-8 grid gap-x-5 gap-y-6 md:mt-10 md:grid-cols-5 md:gap-x-4 lg:gap-x-5">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[8.5rem_1fr] items-center gap-4 md:block"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-alt md:aspect-[4/5]">
                {step.photo ? (
                  <Image
                    src={assetUrl(step.photo.path)!}
                    alt={step.photo.alt}
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 768px) 18vw, 136px"
                    // Scaled from the top to leave out the printed watermark.
                    className="origin-top scale-125 object-cover object-top"
                  />
                ) : (
                  <div
                    aria-hidden
                    className="h-[143%] w-[143%] origin-top-left scale-[0.7] lg:h-full lg:w-full lg:scale-100"
                  >
                    {i === 0 ? <ListPicture /> : <QuotationPicture />}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold leading-snug text-white md:mt-4 md:text-base lg:text-lg">
                  <span className="mr-2 tabular-nums text-white/60">
                    {i + 1}
                  </span>
                  {step.title}
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-white/75 md:text-sm lg:text-[15px]">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
