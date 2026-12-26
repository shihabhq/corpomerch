import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MessageCircle } from "lucide-react";

import { PortfolioGallery } from "@/components/portfolio/PortfolioGallery";
import { KitBar } from "@/components/quote/KitBar";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { JsonLd } from "@/components/shared/JsonLd";
import {
  Breadcrumb,
  buttonClasses,
  Container,
  textLink,
} from "@/components/ui";
import { getAllPortfolioSlugs, getPortfolioItem } from "@/lib/queries";
import { getRedirectTarget } from "@/lib/redirects";
import { breadcrumbSchema, buildMetadata, notFoundMetadata } from "@/lib/seo";
import { assetUrl } from "@/lib/storage";
import { absoluteUrl } from "@/lib/url";
import { toPlainText, truncate } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getAllPortfolioSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/portfolio/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const item = await getPortfolioItem(slug);

  if (!item) return notFoundMetadata("Case study not found");

  const images = item.gallery
    .slice(0, 4)
    .map((img) => assetUrl(img.storagePath))
    .filter((url): url is string => Boolean(url));

  return buildMetadata({
    title: item.seoTitle ?? `${item.title}: Case Study`,
    description:
      item.seoDescription ??
      truncate(toPlainText(item.summary ?? item.description ?? item.title), 158),
    path: `/portfolio/${item.slug}`,
    images,
  });
}

export default async function PortfolioItemPage(
  props: PageProps<"/portfolio/[slug]">,
) {
  const { slug } = await props.params;
  const item = await getPortfolioItem(slug);
  if (!item) {
    const target = await getRedirectTarget(`/portfolio/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Our work", href: "/portfolio" },
    { label: item.title },
  ];

  const cover = assetUrl(item.coverPath);
  const eventDate = item.eventDate
    ? item.eventDate.toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      })
    : null;

  const facts = [
    { label: "Client", value: item.client },
    { label: "Industry", value: item.industry },
    { label: "Type of work", value: item.eventType },
    { label: "Services", value: item.services.join(", ") },
    { label: "Quantity", value: item.quantityNote },
    { label: "Time taken", value: item.leadTimeNote },
    { label: "Delivered", value: eventDate },
  ].filter((f) => f.value);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": absoluteUrl(`/portfolio/${item.slug}#work`),
            headline: item.title,
            description: toPlainText(item.summary ?? item.description ?? item.title),
            ...(cover ? { image: cover } : {}),
            // No Product nodes: without an offer Google reports each as invalid.
            // The page links to the products instead.
            dateModified: item.updatedAt.toISOString(),
            author: { "@id": absoluteUrl("/#organization") },
            publisher: { "@id": absoluteUrl("/#organization") },
            ...(item.client
              ? { about: { "@type": "Organization", name: item.client } }
              : {}),
          },
          breadcrumbSchema(crumbs.map((c) => ({ name: c.label, url: c.href }))),
        ]}
      />

      <Container>
        <Breadcrumb items={crumbs} />
      </Container>

      <Container className="pb-10 md:pb-14">
        <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl md:mt-8 lg:text-5xl">
          {item.title}
        </h1>
        {item.summary ? (
          <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-body">
            {item.summary}
          </p>
        ) : null}
      </Container>

      <Container className="grid gap-12 pb-16 md:pb-24 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <PortfolioGallery images={item.gallery} title={item.title} />
          {item.description ? (
            <div className="cm-prose mt-10 max-w-[42rem] text-base md:mt-14">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {item.description}
              </ReactMarkdown>
            </div>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <dl>
              {facts.map((fact) => (
                <div key={fact.label} className="border-t border-line py-3.5">
                  <dt className="text-sm text-muted">{fact.label}</dt>
                  <dd className="mt-0.5 text-base font-medium text-ink">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            {item.products.length > 0 ? (
              <div className="border-t border-line pt-4">
                <h2 className="text-sm font-normal text-muted">
                  Products used on this job
                </h2>
                <ul className="mt-2 space-y-1.5">
                  {item.products.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={`/products/${product.slug}`}
                        className={textLink}
                      >
                        {product.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-8">
              <WhatsAppLink
                context="portfolio"
                about={`something similar to ${item.title}`}
                className={buttonClasses({ variant: "outline" })}
              >
                <MessageCircle className="size-4 text-[#1da851]" aria-hidden />
                Ask about a similar job
              </WhatsAppLink>
            </p>
          </div>
        </aside>
      </Container>

      <KitBar context="job" />
    </>
  );
}
