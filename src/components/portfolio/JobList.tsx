import Image from "next/image";
import Link from "next/link";

import { jobPhotoCrop } from "@/lib/job-photo";
import { assetUrl } from "@/lib/storage";
import type { getPortfolioItems } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Job = Awaited<ReturnType<typeof getPortfolioItems>>[number];

/** Quantity and time appear only when the real figures are in the admin. */
export function JobList({
  jobs,
  columns = 3,
  headingLevel: Heading = "h3",
  priority = false,
  short = false,
}: {
  jobs: Job[];
  columns?: 2 | 3;
  headingLevel?: "h2" | "h3";
  /** Set where the first photo is the largest thing on the screen. */
  priority?: boolean;
  /** Photo first, with two lines of text. */
  short?: boolean;
}) {
  return (
    <ul
      className={cn(
        "grid gap-x-8 gap-y-12",
        columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2 md:gap-y-16",
      )}
    >
      {jobs.map((job, i) => {
        const cover = assetUrl(job.coverPath);
        const facts = [
          ["Quantity", job.quantityNote],
          ["Time taken", job.leadTimeNote],
        ].filter(([, value]) => value);

        return (
          <li key={job.id} className="group relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
              {cover ? (
                <Image
                  src={cover}
                  alt={job.gallery[0]?.alt ?? ""}
                  fill
                  loading={priority && i === 0 ? "eager" : "lazy"}
                  fetchPriority={priority && i === 0 ? "high" : "auto"}
                  sizes={
                    columns === 3
                      ? "(min-width: 1280px) 390px, (min-width: 768px) 31vw, 100vw"
                      : "(min-width: 1280px) 600px, (min-width: 768px) 48vw, 100vw"
                  }
                  placeholder={job.gallery[0]?.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={job.gallery[0]?.blurDataUrl}
                  className={cn("object-cover", jobPhotoCrop(job.coverPath))}
                />
              ) : null}
            </div>
            <Heading className="mt-5 text-lg font-semibold text-ink">
              <Link
                href={`/portfolio/${job.slug}`}
                className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
              >
                {job.client ?? job.title}
              </Link>
            </Heading>
            {job.summary ? (
              <p
                className={cn(
                  "mt-2 max-w-[38rem] text-base leading-relaxed text-body",
                  short && "line-clamp-2",
                )}
              >
                {job.summary}
              </p>
            ) : null}
            {facts.length > 0 ? (
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold tabular-nums text-ink">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
