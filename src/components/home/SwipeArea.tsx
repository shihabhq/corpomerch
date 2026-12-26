"use client";

import { useEffect, useRef, useState } from "react";
import { Pointer } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A sideways-scrolling area. On phones a hand shows the swipe each time the area
 * comes into view, until the visitor has swiped once.
 */
export function SwipeArea({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const [showing, setShowing] = useState(false);
  const [swiped, setSwiped] = useState(false);

  useEffect(() => {
    if (swiped || !area.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowing(entry.isIntersecting),
      { threshold: 0.5 },
    );
    observer.observe(area.current);
    return () => observer.disconnect();
  }, [swiped]);

  const active = showing && !swiped;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={area}
        onTouchStart={() => setShowing(false)}
        onScroll={(e) => {
          if (e.currentTarget.scrollLeft > 8) setSwiped(true);
        }}
        className="scrollbar-none overflow-x-auto overscroll-x-contain"
      >
        <div className={cn(active && "max-md:animate-swipe-nudge")}>
          {children}
        </div>
      </div>
      {active ? (
        <div
          aria-hidden
          onAnimationEnd={() => setShowing(false)}
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 -ml-8 -mt-8 flex size-16 animate-swipe-hand items-center justify-center rounded-full bg-ink/80 text-white shadow-lg md:hidden"
        >
          <Pointer className="size-8" />
        </div>
      ) : null}
    </div>
  );
}
