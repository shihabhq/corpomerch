/**
 * Claims about the company. Nothing here may be shown unless `confirmed` is
 * true, and only the founder confirms an entry. Never publish a registration
 * number or a scan.
 */
export interface CompanyClaim {
  label: string;
  /** Shown on /procurement once confirmed. */
  body: string;
  confirmed: boolean;
}

/** In the order a vendor enlistment team reads them. */
export const COMPANY_CLAIMS: CompanyClaim[] = [
  {
    label: "Business registration",
    body: "Available on request.",
    confirmed: false,
  },
  { label: "Trade licence", body: "Available on request.", confirmed: false },
  { label: "TIN", body: "Available on request.", confirmed: false },
  { label: "BIN", body: "Available on request.", confirmed: false },
  { label: "VAT and AIT", body: "", confirmed: false },
  { label: "Purchase orders", body: "", confirmed: false },
  { label: "Company profile", body: "", confirmed: false },
  {
    label: "Payment",
    body: "50% in advance to start production, and the balance before delivery.",
    confirmed: true,
  },
  {
    label: "Quotation",
    body: "One written quotation for every item in the brief. It is valid for 14 days unless it says otherwise.",
    confirmed: true,
  },
  {
    label: "Proof and sample",
    body: "You receive a digital proof for every job. For most items we can also make one branded sample, charged at the single-piece rate. Production starts only after you approve in writing.",
    confirmed: true,
  },
  {
    label: "Who makes it",
    body: "Design is done in-house. Production runs through our own supplier network. Our team checks and packs the order.",
    confirmed: true,
  },
  {
    label: "Quality check",
    body: "We check the goods against the proof you approved before they are packed.",
    confirmed: true,
  },
  {
    label: "Delivery",
    body: "To one address or several, anywhere in Bangladesh. We arrange delivery inside Dhaka. Outside Dhaka we use couriers, and the cost is a separate line in the quotation.",
    confirmed: true,
  },
  {
    label: "Reprints",
    body: "If the goods differ from the approved proof, have a manufacturing defect or are damaged in a delivery we arranged, we reprint them free of charge. Report shortages and visible damage within 48 hours, and defects within 7 days.",
    confirmed: true,
  },
  {
    label: "Point of contact",
    body: "One team handles every item in the order, from the first message to delivery.",
    confirmed: true,
  },
];

/** What the published bulk prices leave out. VAT and AIT are not confirmed. */
export const PRICE_NOTE =
  "For one production run. Delivery outside Dhaka is not included. Your quotation gives the final price.";
