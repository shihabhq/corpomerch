import type { ReactNode } from "react";

/**
 * Fixed to the bottom of the screen on phones. globals.css adds the same height
 * under the page while this is shown, so it never covers the footer.
 */
export function MobileActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="mobile-action-bar fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      {children}
    </div>
  );
}
