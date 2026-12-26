/**
 * Homepage content. Everything here must stay true: photos under portfolio/ are
 * of our own jobs, pictures under /illustrations show plain or sample-printed items
 * without any client's name, and the answers match the terms we work to.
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
  { label: "Gift boxes", slug: "gift-box", box: [1.6, 8, 14, 24] },
  { label: "Notebooks", slug: "notebook-spiral", box: [18.7, 4.7, 10.7, 28.8] },
  { label: "Mugs", slug: "ceramic-mug", box: [32.8, 10.8, 12, 18.7] },
  { label: "Bottles", slug: "thermal-flask", box: [48.2, 2, 5.8, 34.3] },
  { label: "Pens", slug: "custom-pen", box: [60.3, 5, 5, 31] },
  { label: "ID cards", slug: "office-id-card-rfid", box: [70, 2.2, 11.2, 34] },
  { label: "Folders", slug: "leather-folder-a4-1", box: [84.5, 2.7, 13.8, 32.8] },
  { label: "Umbrellas", slug: "umbrella", box: [4, 38, 6.6, 30] },
  { label: "Paper bags", slug: "goody-bag", box: [14.5, 40, 13.5, 26.7] },
  { label: "Stickers", slug: "stickers", box: [31.5, 43, 10.4, 20.5] },
  { label: "Smart cards", slug: "connect-plus", box: [45.5, 46.2, 10.4, 13.5] },
  { label: "Card holders", slug: "card-holder", box: [59.3, 46, 11.3, 15] },
  { label: "Phone stands", slug: "acrylic-phone-stand", box: [73.5, 41.3, 10.5, 23] },
  { label: "Pins", slug: "metal-coatpin-2", box: [88.4, 44.8, 8.7, 17.2] },
  { label: "Certificates", slug: "certificate", box: [1.8, 74.6, 15, 21.4] },
  { label: "Magazines", slug: "magazine", box: [19.6, 71.6, 8.8, 24.4] },
  { label: "Event tickets", slug: "event-tickets", box: [31.3, 74.4, 12.4, 20.5] },
  { label: "X-banners", slug: "x-banner", box: [47, 68.3, 7.2, 27.7] },
  { label: "PVC banners", slug: "pvc-banner", box: [58.3, 74, 18.5, 21.5] },
  { label: "Keyrings", slug: "custom-keyring", box: [80.6, 69, 4.9, 27] },
  { label: "Lanyard ribbon", slug: "lanyard-ribbon", box: [89.8, 68.2, 7, 27.8] },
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
