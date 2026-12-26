import { MessageCircle } from "lucide-react";

import { WhatsAppLink } from "@/components/quote/WhatsAppLink";
import { ButtonLink } from "@/components/ui";

/**
 * Fixed to the bottom of the screen on phones. globals.css adds the same height
 * under the page while this is shown, so it never covers the footer.
 */
export function MobileActionBar({
  href = "/request-quote",
  onRequest,
  context,
  about,
  path,
}: {
  href?: string;
  onRequest?: () => void;
  context: string;
  about?: string;
  path?: string;
}) {
  return (
    <div className="mobile-action-bar fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <ButtonLink href={href} onClick={onRequest} size="lg" className="flex-1">
        Request a quotation
      </ButtonLink>
      <WhatsAppLink
        context={context}
        about={about}
        path={path}
        aria-label="WhatsApp us"
        className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white text-[#1da851] active:scale-[0.98]"
      >
        <MessageCircle className="size-6" aria-hidden />
      </WhatsAppLink>
    </div>
  );
}
