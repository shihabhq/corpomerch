import { STEPS } from "@/data/home";
import { H2 } from "@/components/ui";
import { cn, CONTAINER } from "@/lib/utils";

/** "How we work", on the homepage and /about. */
export function Steps() {
  return (
    <section aria-labelledby="steps-title" className="bg-ink">
      <div
        className={cn(
          CONTAINER,
          "grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-12",
        )}
      >
        <div className="lg:col-span-4">
          <h2 id="steps-title" className={cn(H2, "text-white")}>
            How we work
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-white/75">
            Five steps, the same for one item or twenty. You know what you will
            receive at each one.
          </p>
        </div>
        <ol className="lg:col-span-8">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[2rem_1fr] gap-x-4 border-t border-white/20 py-6 sm:grid-cols-[2.5rem_1fr_1fr] sm:gap-x-6"
            >
              <span className="text-lg font-semibold tabular-nums text-white/60">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-1 text-base leading-relaxed text-white/75">
                  {step.body}
                </p>
              </div>
              <p className="col-start-2 mt-3 text-base leading-relaxed text-white sm:col-start-3 sm:mt-0">
                <span className="block text-sm text-white/60">You receive</span>
                {step.receive}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
