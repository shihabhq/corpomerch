"use client";

import { useEffect } from "react";

import { firstVisit } from "@/lib/attribution";

/** Remembers how the visitor first arrived, before they open a second page. */
export function AttributionCapture() {
  useEffect(() => {
    firstVisit();
  }, []);
  return null;
}
