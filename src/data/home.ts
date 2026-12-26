/**
 * Homepage content. Everything here must stay true: photos are of our own jobs,
 * and the answers match the terms we work to.
 */

export const HERO = {
  photo: "portfolio/stacked-ventures-branded-merchandise/03-stacked4.webp",
  alt: "Stack of navy wire-bound notebooks printed with the Stacked Ventures logo",
  caption: "Notebooks from a five-item set for Stacked Ventures",
  href: "/portfolio/stacked-ventures-branded-merchandise",
};

/** Names from CLIENTS whose logos still read in one colour. Companies only. */
export const HOME_CLIENTS = [
  "Unilever",
  "Marico Bangladesh",
  "RAK Ceramics",
  "API Engineering",
  "Stacked Ventures",
  "LV Topsun",
  "Renaissance Decor",
  "Viewsense",
];

export const NEEDS: { title: string; body: string; href: string }[] = [
  {
    title: "Employee welcome kits",
    body: "Notebook, pen, bottle, mug, ID card and lanyard, packed in one box for each new joiner.",
    href: "/solutions/employee-welcome-kits",
  },
  {
    title: "Corporate gifts",
    body: "Gift boxes and single items with your branding, for clients, partners and staff.",
    href: "/categories/corporate-gifts",
  },
  {
    title: "Event and conference kits",
    body: "Delegate kits, badges, certificates, tickets and backdrops, ready before the date.",
    href: "/solutions/event-and-conference-kits",
  },
  {
    title: "Campaign materials",
    body: "Coupons, campaign cards, bags and giveaways, counted and bundled for your activation team.",
    href: "/solutions/campaign-materials",
  },
];

export const STEPS: { title: string; body: string; receive: string }[] = [
  {
    title: "Brief",
    body: "Tell us what it is for, how many you need and when.",
    receive: "A reply on WhatsApp from the team that will handle the job",
  },
  {
    title: "Quotation",
    body: "We price every item in the brief together.",
    receive: "One quotation for the whole list",
  },
  {
    title: "Proof or sample",
    body: "Nothing goes into production until you approve it.",
    receive: "A digital proof, and a physical sample if you ask for one",
  },
  {
    title: "Production and checking",
    body: "We produce through our own supplier network, then check and pack the order ourselves.",
    receive: "Items checked against the proof you approved",
  },
  {
    title: "Delivery",
    body: "To your office, your venue or several addresses, anywhere in Bangladesh.",
    receive: "Your order, counted and packed",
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
      "Yes. Send one brief for everything and you get one quotation, one team to talk to and one delivery plan.",
  },
  {
    question: "What is the minimum quantity?",
    answer:
      "It depends on the item, and each product page shows it. If you need fewer, tell us in the brief and we will say what is possible.",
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
