/**
 * Static site configuration — data, never JSX.
 *
 * Contact details come from the `site_settings` row, which the admin edits.
 * CONTACT is only the fallback for a blank field or a failed query: read the
 * live values with `getContact()` on the server or `useContact()` in a client
 * component.
 */

import { SOLUTION_LINKS } from "@/data/solutions";

export interface ContactInfo {
  /** Digits with country code, as wa.me needs. */
  whatsapp: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  addressLine: string;
  /** City, postcode and country on one line. */
  addressCity: string;
  mapUrl: string;
  hours: string;
  socials: { label: string; url: string }[];
}

export const SITE = {
  name: "CorpoMerch",
  tagline: "Custom corporate merchandise & print",
  description:
    "CorpoMerch supplies customised corporate merchandise and print across Bangladesh: ID cards, lanyards, drinkware, pens, bags, certificates, banners and complete event kits. Bulk pricing, low MOQs, quotes on WhatsApp.",
  locale: "en_BD",
} as const;

export const CONTACT: ContactInfo = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801633584905",
  phoneDisplay: "+880 1633-584905",
  phoneHref: "tel:+8801633584905",
  email: "corpomerchbd@gmail.com",
  addressLine: "Shop 128, 68-69 Concept Tower, Greenroad, Panthapath",
  addressCity: "Dhaka 1205, Bangladesh",
  mapUrl:
    "https://maps.google.com/?q=Concept+Tower+Green+Road+Panthapath+Dhaka",
  hours: "Saturday to Thursday, 10:00 to 19:00",
  socials: [],
};

/** Main menu, after "Solutions" (see SOLUTION_LINKS in solutions.ts). */
export const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/products", label: "Products" },
  { href: "/portfolio", label: "Our work" },
  { href: "/procurement", label: "For procurement" },
  { href: "/about", label: "About" },
];

export const FOOTER_SECTIONS: {
  title: string;
  links: { href: string; label: string }[];
}[] = [
  { title: "Solutions", links: SOLUTION_LINKS },
  {
    title: "Products",
    links: [
      { href: "/products", label: "All products" },
      { href: "/categories/id-cards", label: "ID cards" },
      { href: "/categories/lanyards", label: "Lanyards" },
      { href: "/categories/drinkware", label: "Drinkware" },
      { href: "/categories/large-format", label: "Banners and signage" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/portfolio", label: "Our work" },
      { href: "/clients", label: "Clients" },
      { href: "/procurement", label: "For procurement" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "Questions" },
      { href: "/faq#artwork", label: "Artwork" },
      { href: "/returns", label: "Returns and reprints" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy-policy", label: "Privacy policy" },
    ],
  },
];

export type ClientGroup = "company" | "organisation" | "university";

/**
 * Client logos for the homepage, and /clients. Static files in
 * `public/clients/`.
 *
 * Every file in `public/clients/` must be cropped tight to its ink (no
 * padding), and `width`/`height` below are its real pixel size, so a fixed
 * display height times this ratio never distorts the mark.
 */
export const CLIENTS: {
  name: string;
  logo: string;
  width: number;
  height: number;
  group: ClientGroup;
  /** Optional richer variant (e.g. with tagline) shown on the large /clients page. */
  largeLogo?: { src: string; width: number; height: number };
}[] = [
  {
    name: "Unilever",
    group: "company",
    logo: "/clients/unilever.png",
    width: 400,
    height: 443,
  },
  {
    name: "Marico Bangladesh",
    group: "company",
    logo: "/clients/marico-bangladesh-ltd.png",
    width: 700,
    height: 605,
  },
  {
    name: "Parachute Bangladesh",
    group: "company",
    logo: "/clients/parachute-bangladesh.png",
    width: 87,
    height: 78,
  },
  {
    name: "Bangladesh Red Crescent Society",
    group: "organisation",
    logo: "/clients/bangladesh-red-crescent-society.png",
    width: 946,
    height: 946,
  },
  { name: "RAK Ceramics", group: "company", logo: "/clients/rak-ceramics.png", width: 339, height: 195 },
  { name: "TEDx", group: "organisation", logo: "/clients/tedx.png", width: 940, height: 279 },
  { name: "Livon", group: "company", logo: "/clients/livon.png", width: 829, height: 628 },
  { name: "API Engineering", group: "company", logo: "/clients/api-engineering.png", width: 980, height: 307 },
  {
    name: "Stacked Ventures",
    group: "company",
    logo: "/clients/stacked-ventures.png",
    width: 897,
    height: 327,
  },
  { name: "ReachSavvy", group: "company", logo: "/clients/reachsavvy.png", width: 1816, height: 311 },
  { name: "LV Topsun", group: "company", logo: "/clients/lvtopsun.png", width: 979, height: 647 },
  { name: "Renaissance Decor", group: "company", logo: "/clients/renaissance-decor.png", width: 904, height: 462 },
  { name: "April ITES", group: "company", logo: "/clients/april-ites.png", width: 918, height: 850 },
  { name: "Viewsense", group: "company", logo: "/clients/viewsense.png", width: 710, height: 392 },
  {
    name: "Jamsons Trading Agency",
    group: "company",
    logo: "/clients/jamsons-trading-agency.png",
    width: 994,
    height: 235,
    largeLogo: {
      src: "/clients/jamsons-trading-agency-with-tagline.png",
      width: 994,
      height: 273,
    },
  },
  {
    name: "Raze Bangladesh",
    group: "company",
    logo: "/clients/raze-bangladesh.png",
    width: 101,
    height: 47,
  },
  {
    name: "BRAC University IABC",
    group: "university",
    logo: "/clients/iabc.png",
    width: 400,
    height: 400,
  },
  {
    name: "BUP Accounting Forum",
    group: "university",
    logo: "/clients/bup-accounting-fourm.png",
    width: 552,
    height: 609,
  },
  {
    name: "BUP Career Club",
    group: "university",
    logo: "/clients/bup-career-club.png",
    width: 1318,
    height: 1527,
  },
  { name: "BUP Computer Programming Club", group: "university", logo: "/clients/bup-computer-programming-club.png", width: 821, height: 820 },
  {
    name: "DBOX Sports Complex",
    group: "company",
    logo: "/clients/dbox-sports-complex.png",
    width: 1053,
    height: 578,
  },
  { name: "Bini", group: "company", logo: "/clients/bini.png", width: 93, height: 40 },
  {
    name: "Tripple Time Communication",
    group: "company",
    logo: "/clients/tripple-time-communication.png",
    width: 657,
    height: 501,
  },
  {
    name: "Grinscreen Digital",
    group: "company",
    logo: "/clients/grinscreen-digital.png",
    width: 83,
    height: 89,
  },
  { name: "Red Mark", group: "company", logo: "/clients/client-red-mark.png", width: 685, height: 800 },
];
