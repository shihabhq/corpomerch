"use client";

import { useSyncExternalStore } from "react";

/**
 * The query string, read in the browser only.
 *
 * Product and listing pages are cached, so the server renders the default view
 * and the browser applies ?material=wood or ?moq=50 after load. This is used in
 * place of useSearchParams because that hook would drop everything up to the
 * nearest Suspense boundary from the cached HTML.
 */
const listeners = new Set<() => void>();

/** Also called by NavigationLoader, which sees every router navigation. */
export function notifyUrlQuery() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

export function useUrlQuery(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ""
  );
}

/** Set or remove (null) query keys without asking the server for a new page. */
export function writeUrlQuery(
  updates: Record<string, string | null>,
  mode: "push" | "replace"
) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const qs = params.toString();
  const url = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  notifyUrlQuery();
}
