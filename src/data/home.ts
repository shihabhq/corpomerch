/**
 * Homepage content. Everything here must stay true: photos under portfolio/ are
 * of our own jobs, pictures under /illustrations show plain items without any
 * client's name, and the answers match the terms we work to.
 */

/**
 * The items in the hero picture, each a link to its product. Boxes are in
 * percent of the picture: left, top, width, height.
 */
export const HERO_ITEMS: {
  label: string;
  slug: string;
  box: [number, number, number, number];
}[] = [
  { label: "Gift boxes", slug: "gift-box", box: [3, 6, 29, 41] },
  { label: "Notebooks", slug: "notebook-spiral", box: [34, 6, 15, 41] },
  { label: "Mugs", slug: "ceramic-mug", box: [51, 12, 14, 26] },
  { label: "Bottles", slug: "thermal-flask", box: [66, 4, 8, 50] },
  { label: "Pens", slug: "custom-pen", box: [76, 11, 8, 41] },
  { label: "ID cards and lanyards", slug: "office-id-card-rfid", box: [85, 6, 11, 57] },
  { label: "Umbrellas", slug: "umbrella", box: [3, 59, 28, 30] },
  { label: "Paper bags", slug: "goody-bag", box: [32, 48, 19, 45] },
  { label: "Pins", slug: "metal-coatpin-2", box: [53, 65, 7, 15] },
  { label: "Keyrings", slug: "custom-keyring", box: [61, 58, 8, 31] },
  { label: "Event tickets", slug: "event-tickets", box: [72, 65, 22, 25] },
];

/**
 * Names from CLIENTS whose logos still read in one colour. Companies only.
 * Keep the count a multiple of 8, so the rows stay full on wider screens.
 */
export const HOME_CLIENTS = [
  "Unilever",
  "Marico Bangladesh",
  "RAK Ceramics",
  "API Engineering",
  "Stacked Ventures",
  "LV Topsun",
  "Renaissance Decor",
  "Viewsense",
  "Livon",
  "ReachSavvy",
  "April ITES",
  "Jamsons Trading Agency",
  "Raze Bangladesh",
  "Tripple Time Communication",
  "Grinscreen Digital",
  "Red Mark",
];

/** Shown over the solution pictures. Keys are the labels in SOLUTION_LINKS. */
export const NEED_LINES: Record<string, string> = {
  "Employee welcome kits": "One box for each new joiner",
  "Corporate gifts": "For clients, partners and staff",
  "Event and conference kits": "Badges, bags, tickets and backdrops",
  "Campaign materials": "Counted and bundled for your team",
};

export const STEPS: {
  title: string;
  body: string;
  /** The first two steps are drawn in Steps.tsx. */
  photo?: { path: string; alt: string };
}[] = [
  { title: "You send the list", body: "Tap the items or write to us on WhatsApp." },
  { title: "We quote", body: "One quotation for every item together." },
  {
    title: "You approve",
    body: "A digital proof first, and a sample if you ask for one.",
    photo: {
      path: "portfolio/tedxbup-2026-event-merchandise/03-ted4.webp",
      alt: "White mug printed with the TEDxBUP logo",
    },
  },
  {
    title: "We make and check",
    body: "Our supplier network produces. Our team checks and packs.",
    photo: {
      path: "portfolio/raze-bangladesh-custom-fanny-packs/00-fanny1.webp",
      alt: "RAZE waist bag being checked before packing",
    },
  },
  {
    title: "We deliver",
    body: "To one address or several, anywhere in Bangladesh.",
    photo: {
      path: "portfolio/tedxbup-2026-event-merchandise/06-ted7.webp",
      alt: "Finished TEDxBUP gift box with the lid closed",
    },
  },
];

export const PROCUREMENT_FACTS: { label: string; value: string }[] = [
  { label: "Payment", value: "50% advance, balance before delivery" },
  {
    label: "Approval",
    value: "Written approval of the proof before production",
  },
  { label: "Contact", value: "One team for every item in the order" },
  { label: "Delivery", value: "One or several addresses, nationwide" },
];

export const HOME_FAQS: { question: string; answer: string }[] = [
  {
    question: "Can one order cover several different items?",
    answer:
      "Yes. Send one list for everything and you get one quotation, one team to talk to and one delivery plan.",
  },
  {
    question: "What is the minimum quantity?",
    answer:
      "It depends on the item, and each product page shows it. If you need fewer, tell us and we will say what is possible.",
  },
  {
    question: "Can we see a sample first?",
    answer:
      "Yes. For most items we can make one branded sample before the full run, charged at the single-piece rate. For print, the digital proof is free.",
  },
  {
    question: "What if our artwork is not ready?",
    answer:
      "Send us your logo and brand colours. Our in-house design team prepares the artwork and shows it to you before anything is produced.",
  },
  {
    question: "How do we pay?",
    answer:
      "50% in advance to start production, and the balance before delivery.",
  },
];
