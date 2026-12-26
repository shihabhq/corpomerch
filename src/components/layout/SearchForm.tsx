"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

import { startNavigation } from "@/store/navigation";

export function SearchForm({
  autoFocus,
  onSubmitted,
}: {
  autoFocus?: boolean;
  onSubmitted: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const href = `/search?q=${encodeURIComponent(q)}`;
    startNavigation(href);
    router.push(href);
    onSubmitted();
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex items-center rounded-lg border border-line-strong bg-white focus-within:border-ink"
    >
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus={autoFocus}
        placeholder="ID cards, mugs"
        aria-label="Search products"
        className="h-11 w-full min-w-0 bg-transparent px-3.5 text-base text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-ink hover:text-brand"
      >
        <Search className="size-5" aria-hidden />
      </button>
    </form>
  );
}
