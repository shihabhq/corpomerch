import { CheckCircle2 } from "lucide-react";

/**
 * Shown after sending. WhatsApp may not have come to the front, so the link is
 * here again with the same message.
 */
export function SentNote({ sent }: { sent: { ref: string; url: string } }) {
  return (
    <p role="status" className="flex items-start gap-2 text-sm text-body">
      <CheckCircle2
        className="mt-0.5 size-4 shrink-0 text-success"
        aria-hidden
      />
      <span>
        <strong className="font-semibold text-ink">
          Now press send in WhatsApp.
        </strong>{" "}
        Your reference is #{sent.ref}.{" "}
        {/* The full message, not the short one, so not a WhatsAppLink. */}
        <a
          href={sent.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-ink underline underline-offset-4 hover:text-brand"
        >
          Open WhatsApp again
        </a>
      </span>
    </p>
  );
}
