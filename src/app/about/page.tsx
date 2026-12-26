import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { KitBar } from "@/components/quote/KitBar";
import { PageIntro } from "@/components/shared/PageIntro";
import { Steps } from "@/components/shared/Steps";
import { Container, H2, textLink } from "@/components/ui";
import { SITE } from "@/data/site";
import { getContact } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { assetUrl } from "@/lib/storage";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "About CorpoMerch, Merchandise Supplier in Dhaka",
  description:
    "CorpoMerch is a merchandise supplier in Dhaka. One team designs, sources, checks, packs and delivers branded items for companies across Bangladesh.",
  path: "/about",
});

const ROLES: { title: string; body: string }[] = [
  {
    title: "Design is ours",
    body: "Our own design team prepares the artwork for cards, certificates, banners and full kits. If you have a designer or an agency, we work from their files.",
  },
  {
    title: "Production is through suppliers we know",
    body: "A mug, a banner and a steel bottle need three different kinds of production. We do not own a factory. We choose the right supplier for each item from our own network, and we answer for the result.",
  },
  {
    title: "Checking and packing are ours",
    body: "The goods come to our team before they go to you. We check them against the proof you approved, count them and pack them for delivery.",
  },
];

export default async function AboutPage() {
  const contact = await getContact();

  return (
    <>
      <PageIntro
        name="About"
        path="/about"
        heading="One team for all of your company's branded merchandise."
      >
        <p>
          {SITE.name} is a corporate merchandise supplier in Dhaka. Companies
          usually need many small things from many places: ID cards from one
          vendor, gifts from another, a banner from a third. Each has its own
          quotation, artwork and delivery date.
        </p>
        <p>
          We put them in one order. You send one brief, approve one set of
          proofs and speak to one team until everything has arrived.
        </p>
      </PageIntro>

      <Container className="grid gap-10 pb-16 md:pb-24 lg:grid-cols-12 lg:gap-12">
        <figure className="lg:col-span-6">
          {/* Aligned to the top: the bottom of our job photos has a watermark. */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
            <Image
              src={
                assetUrl(
                  "portfolio/raze-bangladesh-custom-fanny-packs/00-fanny1.webp",
                )!
              }
              alt="A black RAZE bag held up during checking, with more bags being sorted behind it"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            Checking bags for{" "}
            <Link
              href="/portfolio/raze-bangladesh-custom-fanny-packs"
              className="underline decoration-line-strong underline-offset-4 hover:text-ink"
            >
              RAZE
            </Link>{" "}
            before packing
          </figcaption>
        </figure>
        <div className="lg:col-span-6">
          <h2 className={H2}>Who does what</h2>
          <dl className="mt-6">
            {ROLES.map((role) => (
              <div key={role.title} className="border-t border-line py-5">
                <dt className="text-lg font-semibold text-ink">{role.title}</dt>
                <dd className="mt-1.5 text-base leading-relaxed text-body">
                  {role.body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      <Steps />

      <Container className="grid gap-10 py-16 md:grid-cols-2 md:py-24">
        <section aria-labelledby="visit-title">
          <h2 id="visit-title" className={H2}>
            Visit us
          </h2>
          <address className="mt-5 text-base not-italic leading-relaxed text-body">
            {contact.addressLine}
            <br />
            {contact.addressCity}
            <br />
            {contact.hours}
          </address>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <a
              href={contact.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={textLink}
            >
              Open in Google Maps
            </a>
            <Link href="/contact" className={textLink}>
              Contact details
            </Link>
          </p>
        </section>
        <section aria-labelledby="more-title">
          <h2 id="more-title" className={H2}>
            Check us first
          </h2>
          <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-body">
            Look at photos of finished jobs, or read the payment, sample and
            reprint terms before you write to us.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/portfolio" className={textLink}>
              Our work
            </Link>
            <Link href="/procurement" className={textLink}>
              Vendor information
            </Link>
          </p>
        </section>
      </Container>

      <KitBar context="about" />
    </>
  );
}
