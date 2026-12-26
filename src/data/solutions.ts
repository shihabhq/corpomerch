/**
 * Solution pages. Every statement here must match a finished job, a product
 * specification or our published terms. Minimums and production times are never
 * typed: the page reads them from the products named in `items`.
 */

export interface SolutionItem {
  name: string;
  body: string;
  /** Product page to link to, and the source of its minimum and time. */
  product?: string;
}

export interface Solution {
  slug: string;
  name: string;
  /** Code from USE_CASES in brief.ts. */
  useCase: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  photo: { path: string; alt: string; caption: string; href: string };
  itemsTitle: string;
  itemsIntro: string;
  items: SolutionItem[];
  adviceTitle: string;
  advice: { title: string; body: string }[];
  /** Case study slugs. */
  jobs: string[];
  faqs: { question: string; answer: string }[];
}

export const SOLUTIONS: Solution[] = [
  {
    slug: "employee-welcome-kits",
    name: "Employee welcome kits",
    useCase: "welcome-kits",
    title: "Employee Welcome Kits in Bangladesh",
    description:
      "Branded welcome kits for new joiners: notebook, pen, bottle, mug, ID card and lanyard, packed in one box and delivered to your offices in Bangladesh.",
    heading: "Employee welcome kits, packed for each new joiner.",
    intro:
      "One box per person, with everything in your company's branding. For HR and admin teams who want the first day to look organised, without managing a separate vendor for each item.",
    photo: {
      path: "portfolio/stacked-ventures-branded-merchandise/04-stacked5.webp",
      alt: "White ceramic mugs printed with the Stacked Ventures logo",
      caption: "Mugs from a five-item set for Stacked Ventures",
      href: "/portfolio/stacked-ventures-branded-merchandise",
    },
    itemsTitle: "What goes in the box",
    itemsIntro:
      "Choose the ones your people will use, and ask us about anything that is not here.",
    items: [
      {
        name: "Notebook",
        body: "A5, with your cover design. The inside pages can be plain, ruled, dotted or printed with your own layout.",
        product: "notebook-spiral",
      },
      {
        name: "Pen",
        body: "Plastic with a printed logo, or a heavier metal pen with the logo engraved.",
        product: "custom-pen",
      },
      {
        name: "Water bottle",
        body: "Steel, double wall, with your logo laser marked or printed. One version shows the temperature on the lid.",
        product: "thermal-flask",
      },
      {
        name: "Mug",
        body: "White ceramic, printed all the way round in full colour.",
        product: "ceramic-mug",
      },
      {
        name: "ID card",
        body: "PVC with photo, name and employee number. It can also work with your door or attendance system.",
        product: "office-id-card-rfid",
      },
      {
        name: "Lanyard",
        body: "Printed on one or both sides, with a hook that suits your card holder.",
        product: "lanyard-ribbon",
      },
      {
        name: "Printed box",
        body: "A rigid box with a fitted tray, so nothing moves in transit. We put the kit together and pack it.",
        product: "gift-box",
      },
    ],
    adviceTitle: "How to plan a welcome kit",
    advice: [
      {
        title: "Start from a budget per person",
        body: "Give us one figure per person and the number of people. We suggest contents that fit it. A steel bottle and a rigid box take more of the budget than paper items, so decide on those two first.",
      },
      {
        title: "Separate what changes from what does not",
        body: "Notebooks, mugs and bottles carry only your logo. Make enough for several months in one run, because the rate depends on the quantity in a single run. ID cards carry a name and a photo, so order those when each group joins.",
      },
      {
        title: "Send one spreadsheet of names",
        body: "Use one file for the cards and the box labels: full name as it should be printed, designation, employee number and office. Ask one person in HR to check the spelling. Cards are printed exactly as approved.",
      },
      {
        title: "Work back from the joining date",
        body: "A kit is packed when its slowest item is finished. Production time starts when you approve the artwork, not when you first write to us. If the date is close, tell us, and we will suggest contents that can be ready in time.",
      },
      {
        title: "More than one office",
        body: "Send the number of joiners at each address with your brief. Delivery inside Dhaka is arranged by us. Boxes for other districts go by courier, and that cost is shown separately in the quotation.",
      },
    ],
    jobs: ["stacked-ventures-branded-merchandise"],
    faqs: [
      {
        question: "Can we see a kit before you make all of them?",
        answer:
          "Yes. You get a digital mock-up of the full kit first. A physical sample can be made on request before the full run.",
      },
      {
        question: "Can we order the items without a box?",
        answer:
          "Yes. A printed paper bag can carry the same branding. We can also deliver the items separately for your team to hand out.",
      },
      {
        question: "Can managers get a different kit?",
        answer:
          "Yes. Send the two lists in the same brief. Both can share the same notebook and pen, with one or two items changed.",
      },
    ],
  },
  {
    slug: "event-and-conference-kits",
    name: "Event and conference kits",
    useCase: "event-kits",
    title: "Event and Conference Kits in Bangladesh",
    description:
      "Delegate kits, badges, lanyards, certificates, tickets and backdrops for conferences and corporate events in Bangladesh, made to one design and one date.",
    heading: "Event and conference kits, planned around your date.",
    intro:
      "Delegate kits, badges, tickets, certificates and stage backdrops from one team. For event managers and agencies who cannot chase five suppliers in the final week.",
    photo: {
      path: "portfolio/tedxbup-2026-event-merchandise/04-ted5.webp",
      alt: "TEDxBUP 2026 participant badge in a clear holder, printed with the event artwork",
      caption: "Participant badge for TEDxBUP 2026",
      href: "/portfolio/tedxbup-2026-event-merchandise",
    },
    itemsTitle: "What we make for events",
    itemsIntro:
      "Take the whole list or only the part you are missing. Each item has its own minimum and production time.",
    items: [
      {
        name: "Badges",
        body: "Large PVC cards that can be read from a distance, with names, roles and access colours.",
        product: "id-card-3r-pvc",
      },
      {
        name: "Lanyards",
        body: "Printed with the event name or a sponsor, with one hook or two so the badge does not turn.",
        product: "lanyard-ribbon",
      },
      {
        name: "Delegate notebook",
        body: "The agenda can be printed inside and the sponsors on the back cover.",
        product: "notebook-spiral",
      },
      {
        name: "Delegate bag",
        body: "A laminated paper bag with rope handles that holds an A4 folder upright.",
        product: "goody-bag",
      },
      {
        name: "Keyrings and keepsakes",
        body: "Acrylic or wood, cut to the outline of your logo or theme.",
        product: "custom-keyring",
      },
      {
        name: "Speaker gift box",
        body: "A printed rigid box with the contents fitted inside.",
        product: "gift-box",
      },
      {
        name: "Certificates",
        body: "Textured paper, with each name, date and serial number printed from your spreadsheet.",
        product: "certificate",
      },
      {
        name: "Tickets",
        body: "Numbered on the ticket and on the stub, and bound in books.",
        product: "event-tickets",
      },
      {
        name: "Stage and photo backdrop",
        body: "Matte, so a camera flash does not leave a white spot on the logos.",
        product: "backdrop",
      },
      {
        name: "Standing banners",
        body: "For the entrance and registration desk. No tools needed.",
        product: "x-banner",
      },
    ],
    adviceTitle: "What to settle early, and what can wait",
    advice: [
      {
        title: "Give us the date and the venue first",
        body: "We plan backwards from them. Packed boxes take the longest, so they are approved first. Banners are quick, so they can wait until the speaker list is final.",
      },
      {
        title: "Fix the sponsor logos once",
        body: "The same row of logos appears on the backdrop, the bag, the notebook and the badge. A late sponsor means changing all of them. Agree a closing date with your sponsors before the first item goes to print.",
      },
      {
        title: "Let the badge do the work at the gate",
        body: "Print the role in large letters and give each access level its own colour. For One True Sound we made separate badges for sponsors, artists and stalls, so the gate team could tell them apart.",
      },
      {
        title: "Number the tickets",
        body: "For Fan Fest 2.0 each ticket and its stub carried the same serial number. The organiser could compare the stubs with the gate count when the event ended.",
      },
      {
        title: "Use one idea across every item",
        body: "TEDxBUP 2026 had a large X as its artwork. It was printed on the gift box and the badge, and the keyring was cut to the same shape. The set looked designed, not collected.",
      },
    ],
    jobs: [
      "tedxbup-2026-event-merchandise",
      "triple-time-communications-event-print",
    ],
    faqs: [
      {
        question: "Can you deliver to the venue?",
        answer:
          "Yes. Give us the address, the name of the person receiving it and the time the hall opens for setup.",
      },
      {
        question: "What if more people register after we order?",
        answer:
          "A second run is possible if there is time, but it is priced on its own quantity. It usually costs less to order a few spare badges and notebooks in the first run.",
      },
      {
        question: "Can you print a different name on each certificate?",
        answer:
          "Yes. Send a spreadsheet with one row for each person. We show you a proof before printing, and you check the names.",
      },
    ],
  },
  {
    slug: "campaign-materials",
    name: "Campaign materials",
    useCase: "campaign-materials",
    title: "Campaign Materials and Brand Activation Print",
    description:
      "Coupons, campaign cards, branded bags, danglers, stickers, booklets and giveaways for brand teams in Bangladesh, counted and bundled before delivery.",
    heading: "Campaign materials, counted and bundled for your team.",
    intro:
      "Coupons, campaign cards, bags, danglers, stickers, booklets and giveaways for brand and trade marketing teams. They arrive sorted, so your activation team can start handing them out.",
    photo: {
      path: "portfolio/marico-raze-campaign-coupons/00-raze1.webp",
      alt: "Raze discount vouchers and black campaign cards, banded in counted stacks",
      caption: "Counted coupons and cards for a Raze activation",
      href: "/portfolio/marico-raze-campaign-coupons",
    },
    itemsTitle: "What we supply for campaigns",
    itemsIntro:
      "Items without a product page are priced from your brief. Send the size, the quantity and a photo of something similar if you have one.",
    items: [
      {
        name: "Coupons and vouchers",
        body: "Several designs in one order, each with its own offer and validity line. Serial numbers if you need them.",
        product: "event-tickets",
      },
      {
        name: "Campaign cards",
        body: "Printed cards that carry the product line and are handed out with the offer.",
      },
      {
        name: "Bags made for the campaign",
        body: "We find a bag that suits the audience, print it and check it. This is how the RAZE bags were made.",
      },
      {
        name: "Danglers and stickers",
        body: "For shelves and counters. Tell us where they will hang or stick, because that decides the material.",
      },
      {
        name: "Booklets",
        body: "Stapled for a few pages, or bound with a flat spine for more.",
        product: "magazine",
      },
      {
        name: "Pens",
        body: "Low cost for each contact, and light to carry in the field.",
        product: "custom-pen",
      },
      {
        name: "Keyrings",
        body: "Cut to the outline of the pack or the mascot.",
        product: "custom-keyring",
      },
      {
        name: "Banners",
        body: "For the booth and the street. Priced by area, with the edges finished and eyelets added.",
        product: "pvc-banner",
      },
      {
        name: "Umbrellas",
        body: "A trade gift for retailers, printed on one panel or more.",
        product: "umbrella",
      },
    ],
    adviceTitle: "What we have learned from campaign jobs",
    advice: [
      {
        title: "Tell us how it will be handed out",
        body: "For a Raze Signature Deo campus activation we printed two voucher designs and a campaign card. We counted them, put them in equal bundles and delivered them ready for the booth. If your bundles are for each promoter or each outlet, write that number in the brief.",
      },
      {
        title: "Check the offer before the design",
        body: "The discount, the last date and the place to redeem it are the lines that cause trouble later. Have them approved inside your company before you send the artwork. We print what is approved in the proof.",
      },
      {
        title: "Ask when no catalogue item fits",
        body: "RAZE needed a bag for a young, active audience. We sourced a black mesh waist bag with a zip and an adjustable strap, and made about 1,000. The bags were checked for stitching, zip and print before packing.",
      },
      {
        title: "Send a Pantone reference for the brand colour",
        body: "The same red looks different on paper, on fabric and on PVC. If one colour must match, give us the Pantone number. We can proof it on the real material before the full run.",
      },
      {
        title: "Split the delivery on paper first",
        body: "If the materials go to several territories, send a table with the address, the contact person and the quantity of each design. We pack to that table, and each location gets only what it needs.",
      },
    ],
    jobs: ["marico-raze-campaign-coupons", "raze-bangladesh-custom-fanny-packs"],
    faqs: [
      {
        question: "Can our agency send the artwork directly?",
        answer:
          "Yes. We work from their files and send the proof to the person you name. That person approves it in writing before we print.",
      },
      {
        question: "Will we get exactly the quantity we ordered?",
        answer:
          "On a large run the delivered quantity can differ by up to 5%. You pay only for the quantity delivered. If you need a fixed count, say so in the brief.",
      },
      {
        question: "Can you add items to a campaign that is already running?",
        answer:
          "Yes, if there is production time. Mention the earlier order, so the new items use the same artwork and colours.",
      },
    ],
  },
];

export const solutionPath = (slug: string) => `/solutions/${slug}`;

/** The four routes by need. Corporate gifts live on their category page. */
export const SOLUTION_LINKS: { label: string; href: string }[] = [
  { label: SOLUTIONS[0].name, href: solutionPath(SOLUTIONS[0].slug) },
  { label: "Corporate gifts", href: "/categories/corporate-gifts" },
  ...SOLUTIONS.slice(1).map((s) => ({
    label: s.name,
    href: solutionPath(s.slug),
  })),
];

/** Solutions that list this product. */
export const solutionsForProduct = (productSlug: string) =>
  SOLUTIONS.filter((s) => s.items.some((i) => i.product === productSlug));
