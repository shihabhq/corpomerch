"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";

import { Button, buttonClasses } from "@/components/ui";

/**
 * Replaces the form after sending. WhatsApp may not have come to the front, so
 * the link is here again with the same message.
 */
export function BriefSent({
  sent,
  onEdit,
  onStartAgain,
}: {
  sent: { ref: string; url: string };
  onEdit: () => void;
  onStartAgain: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <CheckCircle2 className="size-9 text-success" aria-hidden />
      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-4 text-xl font-semibold tracking-tight text-ink outline-none"
      >
        One step left: press send in WhatsApp
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-body">
        Your brief is written out in a WhatsApp message. We see it when you send
        that message. Your reference is{" "}
        <strong className="font-semibold text-ink">#{sent.ref}</strong>.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* The full message, not the short one, so not a WhatsAppLink. */}
        <a
          href={sent.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ size: "lg" })}
        >
          <MessageCircle className="size-5" aria-hidden />
          Open WhatsApp again
        </a>
        <Button type="button" variant="outline" size="lg" onClick={onEdit}>
          Change my brief
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onStartAgain}>
          Start a new request
        </Button>
      </div>
    </div>
  );
}
