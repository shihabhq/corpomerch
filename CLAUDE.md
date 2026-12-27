@AGENTS.md

# CorpoMerch Website (`corpomerch-client`)

Public website of **CorpoMerch**, a corporate merchandise supplier in Dhaka, Bangladesh.
Live at `https://www.corpomerch.com`.

The admin panel is the sibling app `../corpomerch-admin`. It owns the database schema.
**Never edit the Prisma schema or write a migration from this app.**

> This file is committed to git. Never put client invoice values, lead counts, costs, margins,
> supplier names, bank details or personal data in it.

---

## 1. What this website is for

**CorpoMerch is a company's merchandise vendor, not an online shop.**

A marketing, HR, admin or procurement person should understand three things within five seconds
of landing on any page:

1. This is one team that handles all of a company's branded items.
2. Real companies already use them.
3. I can ask for a quotation right now, without effort.

Visitors usually come in through the products, get interested, and then ask. So the products are on
the homepage, and every photo can be tapped onto one list.

**People look, they do not read.** Lead every section with a picture. Keep visible text to a line or
two, and fold anything longer.

### Who we write for, in order

| Priority | Visitor                                    | What they need from us                                    |
| -------- | ------------------------------------------ | --------------------------------------------------------- |
| 1        | Brand, marketing and trade marketing teams | Campaign materials, giveaways, many items on one deadline |
| 2        | HR and admin teams                         | Welcome kits, employee gifts, ID cards, repeat orders     |
| 3        | Procurement teams                          | Vendor information, documents, PO and payment terms       |
| 4        | Event teams and agencies                   | Delegate kits, badges, backdrops, fixed dates             |
| 5        | Universities and clubs                     | Same as event teams, smaller budgets                      |

Never turn away a small buyer, but never design a page around one.

### Out of scope, permanently

No checkout, no payment, no customer accounts, no stock counter, no order tracking.
**Every inquiry still ends in WhatsApp.** That is how the business runs. What changes is that the
visitor arrives in WhatsApp with a clear brief and a reference number.

---

## 2. Truth rules (these override everything else)

Corporate buyers check claims. One false claim loses the client.

- **Never invent** a client, quote, number, certificate, rating, review, team member, award or
  delivery record. If a fact is missing, leave the block out and list it in your hand-off.
- Claims come only from `src/data/company.ts`, where each has a `confirmed: boolean`.
  Unconfirmed claims do not render. There is no "coming soon" text anywhere on the site.
- Do not write "Ltd.", "registered", "VAT registered", "ISO", "certified", "No. 1", "best" or
  "leading" unless the matching entry in `company.ts` is confirmed.
- Show a client name or logo only if it is approved. An approved logo does not mean an approved
  case study. Do not say a client "partners with" us or "endorses" us.
- Do not say we own machines or a factory. Approved wording: "design in-house, production through
  our own supplier network, checked and packed by our team".
- Numbers must agree with each other and with the database. Compute the product count. Never type it.

---

## 3. Business facts

Read contact details from the `SiteSetting` row, with `src/data/site.ts` as the fallback only.
Every page, the footer, JSON-LD and WhatsApp links use that one source. Never hardcode a phone
number in a component.

```
Name        CorpoMerch
Address     Shop 128, 68-69 Concept Tower, Green Road, Panthapath, Dhaka 1205, Bangladesh
Hours       Saturday to Thursday, 10:00 to 19:00
Currency    BDT, shown with the ৳ symbol
Delivery    Nationwide
```

---

## 4. Site structure

### Main navigation

`Solutions` | `Products` | `Our work` | `For procurement` | `About` | **[Request a quotation]**

- One row on desktop. Search is an icon that opens a field in the same row, not a large bar. Phones show search and the quote list there; the quotation button is in the bottom bar.
- The phone number sits in a small top line or the footer, not next to a bag icon.
- "Cart" is called **Quote list** everywhere, uses a list icon, and appears in the header only when
  it has items. Route: `/quote-list` (permanent redirect from `/cart`).
- Never use these words in the interface: shop, cart, buy, checkout, best seller, popular right now.

### Each page has one job

| Route                                                                 | Job                                                                          |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `/`                                                                   | Explain what we are, prove it, and route the visitor by need                 |
| `/solutions/employee-welcome-kits`                                    | HR: onboarding and joining kits                                              |
| `/solutions/event-and-conference-kits`                                | Event teams: delegate kits, badges, signage                                  |
| `/solutions/campaign-materials`                                       | Brand teams: danglers, stickers, booklets, coupons, giveaways                |
| `/categories/corporate-gifts`                                         | **The** corporate gifts page. Do not create a second one under `/solutions`  |
| `/products`, `/categories/[slug]`                                     | Browse the range                                                             |
| `/products/[slug]`                                                    | Specification, indicative bulk price, quotation                              |
| `/portfolio`, `/portfolio/[slug]`                                     | Case studies, labelled "Our work". Keep these URLs, they are already indexed |
| `/clients`                                                            | Approved client list, companies first (redirect `/partners` here)            |
| `/procurement`                                                        | Everything a vendor enlistment or purchase team asks for                     |
| `/request-quote`                                                      | Tap photos to put a list together and send it on WhatsApp                    |
| `/about`, `/contact`, `/faq`, `/terms`, `/returns`, `/privacy-policy` | As named                                                                     |

Add a solution page only when there is a finished job, real photos and at least 400 useful words
that are not already on another page. Never generate pages per city, per industry or per keyword.
Google treats those as doorway pages.

### Homepage order

1. **Hero.** One column: eyebrow, H1, one sentence, two buttons (`Request a quotation` opens WhatsApp,
   `Choose your items` opens the picker). Under it one wide picture of the whole range, where each
   item opens a search for its name. On phones a moving hand shows that the picture slides.
2. **Client strip.** Approved company logos only, 16 in two rows of 8 on computers, in their own colours. Phones: one line running right to left.
3. **Our products.** Category photos, then 12 product cards from different categories, with prices.
4. **What do you need it for?** Four picture tiles: welcome kits, corporate gifts, event kits, campaign materials.
5. **Recent work.** Three finished jobs, photo first.
6. **How we work.** Five steps, each with a picture.
7. **For procurement teams.** Short strip linking to `/procurement`.
8. **Questions.** Folded.
9. **Closing call to action.**

### Solution pages and `/categories/corporate-gifts`

Hero with a picture of the kit, then the picker (`KitBuilder`) with ready ideas, then real photos of
finished jobs, then the advice, item notes and questions, folded.

### `/procurement`

Built from `company.ts`. Sections render only if confirmed: legal entity, registration documents
(shown as "available on request", never publish the numbers or scans), payment terms, purchase
orders, VAT and AIT handling, sample and proof process, quality checks, multi-location delivery,
reprint policy, single point of contact, company profile PDF.

---

## 5. Lead flow

The lowest friction wins. Nothing may be required before WhatsApp opens.

| Action                                 | Behaviour                                                                         |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| **Request a quotation**, general pages | Opens WhatsApp at once with a short message. Counted, but not saved as an inquiry |
| **Request a quotation**, product page  | Saves the exact item, then opens WhatsApp with it written out                     |
| **+ on any product photo**             | Adds it to the quote list. `KitBar` at the bottom sends the whole list in one tap |

### The picker (`/request-quote`, and on each solution page)

- Photos to tap, grouped by purpose, with ready ideas such as "Desk kit".
- A photo stands for the product. The message names a variant only if the visitor chose one.
- Items without a product page (danglers, campaign cards) go on the list by name.
- Quantity and details are optional. Never require anything, including email, login or a file.

### Rules

1. **The quantity field starts empty**, with tap options based on the product's price tiers. Never
   prefill the MOQ, because it makes every inquiry look like a minimum order.
2. **WhatsApp must open every time.** Browsers block a new window opened after an `await`. Open the
   tab synchronously in the click handler, set its address when the action returns, and if the tab
   is blocked use `window.location.assign(url)`. Then show a success panel with the reference and a
   normal WhatsApp link.
3. **One intent, one row.** Send a `clientKey` with each submission so repeated taps update the same
   inquiry.
4. **Never trust client prices.** Re-resolve each line on the server with `resolvePrice()`.
5. **Logging never blocks the customer.** If the insert fails, log the error and still open WhatsApp.
6. Every WhatsApp link goes through one `<WhatsAppLink context="...">` component. It adds a short
   message and fires an analytics event. No raw `wa.me` links in components.
7. Store the first landing page, first referrer and UTM values with the inquiry. Derive `channel`
   from the referrer: google, bing, chatgpt, perplexity, gemini, copilot, claude, facebook,
   linkedin, direct, other.
8. Below MOQ: show an amber note, never block.

### WhatsApp message format

```
Hello CorpoMerch, I need a quotation.

Company: ...
For: Employee welcome kits
Quantity: 100 to 499
Needed by: 12 Jan 2027

1. Spiral Notebook (Wire-O / Matte), 150 pcs
   https://www.corpomerch.com/products/notebook-spiral?...

Ref: #CM-7Q2K
```

Plain text, `encodeURIComponent`. Leave out empty lines. Include the exact variant link, because the
sales team uses it.

---

## 6. Voice

Plain, honest English that a busy manager can scan.

- **Never use em dashes or en dashes** in any text a visitor can see, including titles, alt text and
  meta descriptions. Use a full stop, comma, colon or "to".
- Short sentences. Say what we do, how many, how long, what it costs.
- No hype: elevate, unlock, seamless, premium solutions, drive results, look no further, one-stop shop.
- Never start with "In today's world" or similar. No filler introductions.
- Prefer a detail only we know (a problem we solved on a job, a print limit, a paper choice) over
  general advice.
- British spelling. Say "quotation" in headings and buttons; "quote" is fine in sentences.

Good: "We made about 1,000 bags for RAZE. Every bag was checked for stitching, zip and print before packing."
Bad: "We deliver premium branded solutions that elevate your brand."

---

## 7. Design

The site should look like a supplier's company website, not a store template. Hand-built.
**No shadcn, Radix, MUI or any component library in this app.** Light mode only.

### Direction

- **Pictures lead every section.** Use real job photos wherever we have one.
- Pictures in `public/illustrations` were generated. They show plain items, or items with our own sample pattern. Never add a client
  name, a logo, people or a workplace to a generated picture, and never call one our work.
- **Black and white structure, red as punctuation.** Red is for the primary button, active states and
  small accents. The footer and large bands are ink or white, never red.
- Generous space, strong left-aligned headings, few boxes. Use rules and spacing before borders and
  shadows. Avoid rows of identical icon cards.
- WhatsApp green appears only on WhatsApp actions.
- Client logos in their own colours, never recoloured, at equal visual weight.

### Tokens (Tailwind v4, `@theme` in `src/app/globals.css`, no `tailwind.config.*`)

```css
--color-brand: #d12429;
--color-brand-dark: #a81319;
--color-brand-light: #f5343a;
--color-brand-tint: #fef2f2;
--color-ink: #0a0a0a;
--color-body: #3f3f46;
--color-muted: #71717a;
--color-line: #e4e4e7;
--color-surface: #fafafa;
--breakpoint-xs: 30rem;
--breakpoint-ml: 56rem;
```

```
Container   max-w-[1280px] mx-auto px-4 sm:px-6 (CONTAINER in src/lib/utils)
Section     py-16 md:py-24
Hero h1     text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight
Section h2  text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight
Body        text-base text-body leading-relaxed, max 65 characters per line
Radius      buttons and inputs rounded-lg, images rounded-xl
Focus       focus-visible:ring-2 ring-brand/30 ring-offset-2, never removed
Numbers     tabular-nums on prices, quantities and tiers
```

### Images

- Product photos: square, `object-contain`, white background, light padding. Never crop merchandise.
- Job photos: 4:3 or 16:10, `object-cover`, checked so the product is not cut off.
- Always `next/image` with `sizes`, meaningful `alt` and the stored `blurDataUrl`. `priority` on the
  one largest image only.

### Mobile

Most visitors are on phones. Test at 360px first. Product, category and solution pages have a fixed
bottom bar with `Request a quotation` and a WhatsApp icon. Add bottom padding so it covers nothing.

---

## 8. Stack and hard constraints

Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4, Prisma, Supabase (public image
storage only), zustand (quote list), lucide-react, sonner, Vercel Analytics, Google Tag Manager
(live site only). Count actions with `track()` from `lib/track.ts`, and never send it personal details.
Cloudflare sits in front of Vercel.

1. Server components by default. `"use client"` only for real interaction.
2. Prisma never reaches a client component. Convert `Decimal` and dates in `src/lib/queries.ts`.
3. No API routes for reading catalogue data. `src/app/api/` is only for `revalidate`.
4. Never use `SUPABASE_SECRET_KEY` in this app.
5. Public queries always filter `status: PUBLISHED` and `deletedAt: null`, **including counts**.
6. Next.js 16 differs from older versions. Read `node_modules/next/dist/docs/` before using an API.

### Speed is a feature

- `/`, solutions, categories, products, case studies and information pages must be **served from cache**.
  Target: first byte under 300 ms on a warm cache.
- **Do not read `searchParams` in `products/[slug]`, `categories/[slug]` or `products`.** It makes the
  whole route render on every request. Render the default variant and the full list on the server,
  then apply the URL variant or filters in the browser after load. The catalogue is small enough to
  filter on the client.
- Full page text must be in the first HTML inside `<main>`. **No `loading.tsx` on static pages**, and
  none above a route that can return 404 (it turns the 404 into a 200).
- No full-screen loading overlay.
- Target LCP under 2.5 s and CLS under 0.1 on a mid-range Android phone on 4G.

---

## 9. Products and pricing

```
Category ─< ProductCategory >─ Product ─< ProductImage (optionValueId null = shared)
                                  ├─< ProductOption (position 1 to 3) ─< ProductOptionValue
                                  └─< Sku ─< SkuOptionValue
                                       └─< PriceTier (minQty, unitPrice)
```

1. Price lives on the SKU, never on the product.
2. A product with no options still has exactly one default SKU. One code path, no "has variants" branch.
3. Only option position 1 changes images.
4. Tiers are open-ended minimums. Build range labels with `buildTierRanges()`, never by hand.
5. `pricingMode: ON_REQUEST` or `priceOnRequest` means there is no price. Never invent one.
6. `resolvePrice()` in `src/lib/pricing.ts` is the only place a price is calculated. It has unit tests
   and a mirror in the admin app. Change both together.
7. Listing cards use the stored `minUnitPrice`, `maxUnitPrice` and `effectiveMoq`.
8. Quantities are `Decimal`. Banners and backdrops sell per sq.ft., with a width x height calculator.
9. `Product.specs` is an ordered array `[{group?, key, value}]`, not an object.

### How prices are shown

Prices stay public on product pages. Buyers look for them, and those pages already earn search and AI
visibility. They are supporting information, so:

- Label the table **Indicative bulk price** and state what is excluded, as set in `company.ts`.
- The page order is: photo, name, who it suits, key facts (MOQ, lead time, branding methods),
  quotation action, then price table, specifications, jobs that used it, related items.
- Link each product to a case study where one exists.

---

## 10. Search and AI visibility

### One address

- The only public origin is `https://www.corpomerch.com`. Build every absolute URL with one helper that
  forces https, `www` and no trailing or double slash, whatever the environment variable contains.
- Canonical, `og:url`, sitemap, robots, JSON-LD and WhatsApp links must all use it.
- Internal links never point at a URL that redirects.

### What may be indexed

- **`/search` is always `noindex, follow`**, with or without a query. Do not block it in robots.txt,
  because Google must see the noindex. Do not link product tags to search pages.
- Filter, sort and page URLs are canonical to the clean URL. `/quote-list` is noindex.
- **A published slug never dies.** When a slug changes or a product is archived, add a permanent
  redirect to the closest live page.
- 404 pages have their own title and are noindex.

### Which page targets what

| Page                                   | Main search intent                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `/`                                    | corporate merchandise supplier in Bangladesh, promotional products supplier in Dhaka |
| `/categories/corporate-gifts`          | corporate gift items in Bangladesh, corporate gift supplier                          |
| `/products/gift-box`                   | corporate gift box price in Bangladesh                                               |
| `/solutions/employee-welcome-kits`     | employee welcome kit, onboarding kit                                                 |
| `/solutions/event-and-conference-kits` | delegate kit, conference kit, event merchandise                                      |
| `/solutions/campaign-materials`        | dangler, sticker, booklet and brand activation materials                             |
| `/categories/id-cards-lanyards`        | office ID card, custom lanyard                                                       |
| Product pages                          | "[product] price in Bangladesh" and specification searches                           |

Where the text lives:

- Products, categories, case studies and questions: the database, edited in the admin.
- Solutions and `/categories/corporate-gifts`: `src/data/solutions.ts`. The admin's Google title and
  description still win for corporate gifts.
- The minimum, time and delivery sentence on category pages is written by `describeOrdering()` from the
  products. Do not type it into the description.

One intent, one page. Check this table before creating or retitling a page, and update it after.

### Every indexable page

- [ ] Unique title under 60 characters, without the brand typed twice (the template adds it)
- [ ] Unique description of 120 to 155 characters
- [ ] **No typed prices in titles or descriptions.** Use a `{price}` token filled from the database
- [ ] One H1, correct heading order, breadcrumb
- [ ] A 2 to 3 sentence opening that states what it is, who it is for, where we supply, minimum and time
- [ ] Links to a related solution, product and case study
- [ ] In the sitemap with a real `lastmod` from the database, never the build time

### Structured data

| Page                 | Schema                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Site-wide            | One `Organization` + `LocalBusiness` node with a fixed `@id`, `sameAs`, contact point, address, hours; plus `WebSite` |
| Product with a price | `Product` + `AggregateOffer` + `BreadcrumbList`                                                                       |
| Product on request   | `BreadcrumbList` only. A `Product` without an offer is invalid in Search Console                                      |
| Category             | `CollectionPage` + `ItemList` + `BreadcrumbList`                                                                      |
| Solution             | `Service` + `BreadcrumbList`                                                                                          |
| Case study           | `Article` + `BreadcrumbList`. Link to products in the text, do not nest `Product` nodes without an offer              |
| FAQ                  | `FAQPage`, only when the same questions are visible on that page                                                      |

Markup must match visible text. No ratings or reviews unless they are real and shown.

### AI tools (ChatGPT, Gemini, Claude, Perplexity, Copilot)

The same work serves them: crawlable pages, clear facts in HTML text, consistent business details and
real proof. Therefore:

- Keep all crawlers allowed in `robots.txt`, including `OAI-SearchBot`, `GPTBot`, `ClaudeBot`,
  `PerplexityBot`, `Google-Extended` and `Bingbot`.
- Put facts in text, never only inside an image.
- **Do not** add `llms.txt`, hidden text for bots, or mass-written articles. Google says it does not use
  llms.txt, and mass-produced pages break its spam rules.

---

## 11. Data shared with the admin app

- Schema changes happen in `../corpomerch-admin` first. Then run `npm run sync:schema` and
  `npx prisma generate` here.
- **Assume the database in `.env` is production.** Never run `prisma migrate dev`, `migrate reset`,
  `db push` or the seed against it. Write additive SQL, show it, and wait for approval before
  `prisma migrate deploy`.
- New columns are nullable or have a default. New tables need row level security enabled in the same migration.
- The admin refreshes this site through `POST /api/revalidate`. It must call the `www` address, since a
  redirect can drop the authorisation header. It must check the response and show an error if it fails.
- Saving a product refreshes its page, its categories, `/products`, `/` and `/sitemap.xml`.

---

## 12. Folders

```
src/
├─ app/            routes, actions/, api/revalidate, sitemap.ts, robots.ts
├─ components/
│  ├─ ui/          Button, Choice; index.tsx has Container, Breadcrumb, Section, SectionHeader, H2
│  ├─ layout/      Header, MobileNav, SearchForm, Footer, MobileActionBar
│  ├─ home/        Hero, ClientLogos
│  ├─ solutions/   page sections shared by the solution pages and /categories/corporate-gifts
│  ├─ portfolio/   JobList, PortfolioGallery
│  ├─ product/     gallery, variants, tiers, quantity, listing and filters
│  ├─ quote/       KitBuilder, KitBar, AddToList, BriefDetails, QuoteListView, SentNote, WhatsAppLink
│  └─ shared/      ProductCard, PageIntro, Steps, Faq, LegalPage, JsonLd
├─ data/           site.ts (contact fallback, menus, clients), company.ts (claims), solutions.ts
│                  (solution pages and corporate gifts), home.ts, brief.ts (answers in the brief)
├─ lib/            prisma, queries, pricing, whatsapp, attribution, url, seo, utils
└─ store/          brief.ts, quote-list.ts
```

Check `ui/` and `shared/` before writing a component. One `ProductCard`, one `WhatsAppLink`, one FAQ
block. Delete replaced components and unused exports in the same change.

---

## 13. Commands and definition of done

```
npm run dev | npm run lint | npm test | npm run build
npm run sync:schema && npx prisma generate      after an admin schema change
```

A change is done when:

- [ ] lint, tests and build pass
- [ ] product, category and solution routes show as static or ISR in the build output
- [ ] checked at 360px, 768px and 1280px, with keyboard only
- [ ] `curl` shows the page text inside `<main>`, the right canonical, and 404 for an unknown slug
- [ ] no raw `wa.me` link, no em or en dash in visible text, no unconfirmed claim
- [ ] the inquiry flow was tested on a phone-sized screen, including a blocked pop-up
- [ ] old URLs redirect in one step
