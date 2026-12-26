"use client";

import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, Loader2, MessageCircle } from "lucide-react";

import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { SentNote } from "@/components/quote/SentNote";
import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { Button, buttonClasses } from "@/components/ui";
import { useSendList } from "@/lib/use-send-brief";
import { PLACEHOLDER_IMAGE } from "@/lib/storage";
import { cn, CONTAINER } from "@/lib/utils";
import { useQuoteList } from "@/store/quote-list";

/**
 * The bar at the bottom of the screen. With items on the list it shows them and
 * sends them all in one tap. Without, phones get the direct WhatsApp button.
 */
export function KitBar({
  context,
  about,
  onRequestPage = false,
}: {
  context: string;
  about?: string;
  onRequestPage?: boolean;
}) {
  const hydrated = useQuoteList((s) => s.hydrated);
  const { lines, hasAnswers, sent, send, startAgain, pending } =
    useSendList();

  if (!hydrated || (lines.length === 0 && !(onRequestPage && hasAnswers))) {
    return (
      <MobileActionBar>
        <WhatsAppLink
          quotation
          context={context}
          about={about}
          className={buttonClasses({ size: "lg", className: "flex-1 px-3" })}
        >
          <MessageCircle className="size-5" aria-hidden />
          Request a quotation
        </WhatsAppLink>
        {onRequestPage ? null : (
          <Link
            href="/request-quote"
            aria-label="Choose your items"
            className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-line-strong text-ink active:scale-[0.98]"
          >
            <LayoutGrid className="size-6" aria-hidden />
          </Link>
        )}
      </MobileActionBar>
    );
  }

  return (
    <section
      aria-label="Your quote list"
      className="kit-bar animate-rise fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgb(0_0_0/0.08)]"
    >
      <div
        className={cn(
          CONTAINER,
          "flex min-h-[4.5rem] items-center justify-between gap-3 py-3"
        )}
      >
        {sent ? (
          <>
            <SentNote sent={sent} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={startAgain}
              className="shrink-0"
            >
              New list
            </Button>
          </>
        ) : (
          <>
            <Link
              href="/quote-list"
              aria-label={`See your quote list, ${lines.length} item${lines.length === 1 ? "" : "s"}`}
              className="group flex min-h-11 items-center gap-2 sm:gap-3"
            >
              <span className="flex sm:-space-x-3">
                {lines.slice(-4).reverse().map((line, i) => (
                  <span
                    key={line.key}
                    className={cn(
                      "relative size-11 shrink-0 overflow-hidden rounded-full border border-line-strong bg-white",
                      i > 0 && "hidden sm:block"
                    )}
                  >
                    <Image
                      src={line.imageUrl ?? PLACEHOLDER_IMAGE}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </span>
              <span className="whitespace-nowrap text-sm font-semibold text-ink underline decoration-line-strong underline-offset-4 group-hover:decoration-ink">
                {lines.length} item{lines.length === 1 ? "" : "s"}
              </span>
            </Link>
            <Button
              type="button"
              size="lg"
              disabled={pending}
              onClick={send}
              className="px-3 sm:px-6"
            >
              {pending ? (
                <Loader2 className="size-5 animate-spin" aria-hidden />
              ) : (
                <MessageCircle className="size-5 max-[359px]:hidden" aria-hidden />
              )}
              {pending ? "Opening…" : "Send on WhatsApp"}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
