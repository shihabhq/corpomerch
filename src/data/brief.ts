/**
 * The tap-to-choose answers in the brief.
 *
 * The codes are saved with the inquiry, so never change or reuse one. The admin
 * keeps a copy of this list in `src/lib/inquiry-labels.ts`.
 */

export interface BriefOption {
  value: string;
  label: string;
}

/** A code that is also a category slug is preselected from that category. */
export const USE_CASES: BriefOption[] = [
  { value: "welcome-kits", label: "Employee welcome kits" },
  { value: "corporate-gifts", label: "Corporate gifts" },
  { value: "event-kits", label: "Event or conference kits" },
  { value: "campaign-materials", label: "Campaign materials" },
  { value: "id-cards", label: "ID cards and office use" },
  { value: "other", label: "Something else" },
];

/** `min` is the smallest quantity in the band. */
export const QUANTITY_BANDS: (BriefOption & { min?: number })[] = [
  { value: "under-50", label: "Under 50", min: 1 },
  { value: "50-99", label: "50 to 99", min: 50 },
  { value: "100-499", label: "100 to 499", min: 100 },
  { value: "500-999", label: "500 to 999", min: 500 },
  { value: "1000-plus", label: "1,000 or more", min: 1000 },
  { value: "not-sure", label: "Not sure yet" },
];

export const DELIVERY_SCOPES: BriefOption[] = [
  { value: "one", label: "One location" },
  { value: "several", label: "Several locations" },
];

export const ARTWORK_STATES: BriefOption[] = [
  { value: "ready", label: "Artwork is ready" },
  { value: "not-ready", label: "Not ready yet" },
];

export const HEARD_FROM: BriefOption[] = [
  { value: "google", label: "Google" },
  { value: "ai-tool", label: "ChatGPT or another AI tool" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "recommendation", label: "Someone recommended you" },
  { value: "repeat", label: "We have ordered before" },
  { value: "other", label: "Other" },
];
