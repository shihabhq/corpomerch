/** Shown after sending, in case WhatsApp did not come to the front. */
export function InquirySent({
  sent,
}: {
  sent: { ref: string; url: string } | null;
}) {
  return (
    <p
      role="status"
      className={sent ? "mt-2 text-center text-xs text-muted" : "sr-only"}
    >
      {sent ? (
        <>
          Your reference is #{sent.ref}. If WhatsApp did not open,{" "}
          <a
            href={sent.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand underline"
          >
            open it here
          </a>
          .
        </>
      ) : null}
    </p>
  );
}
