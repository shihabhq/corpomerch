import type { Metadata } from "next";

import { LegalPage, LegalSection } from "@/components/shared/LegalPage";
import { SITE } from "@/data/site";
import { getContact } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "What information CorpoMerch collects when you request a quotation or contact us, how we use it, how we protect it and how to ask us to delete it.",
  path: "/privacy-policy",
});

const UPDATED = "26 December 2026";

export default async function PrivacyPolicyPage() {
  const contact = await getContact();

  return (
    <LegalPage
      path="/privacy-policy"
      title="Privacy Policy"
      intro={`How ${SITE.name} handles the information you share with us.`}
      updated={UPDATED}
    >
      <LegalSection heading="The short version">
        <p>
          We do not have user accounts, we do not take payments on this website,
          and we do not sell data to anyone. The only personal information we
          hold is what you choose to send us when you ask for a quotation, and how
          you first reached this website.
        </p>
      </LegalSection>

      <LegalSection heading="What we collect">
        <p>When you send a brief from this site, we record:</p>
        <ul>
          <li>
            What the request is for, and the products, options and quantities
            you chose, with the prices shown at the time.
          </li>
          <li>
            Your name and your company, and anything else you filled in: phone
            number, date needed, budget, delivery, artwork, notes and how you
            heard about us. To share none of this, skip the form and message us
            on WhatsApp instead.
          </li>
          <li>
            Basic technical information about the request: your browser&apos;s
            user-agent string and the page you sent it from, used to spot abuse
            and to understand which pages bring requests.
          </li>
          <li>
            How you first reached us: the first page you opened, the website
            that linked to it (for example Google or ChatGPT), and any campaign
            tags in that link. We use this to learn which channels work.
          </li>
        </ul>
        <p>
          Once the brief opens in WhatsApp, the conversation itself takes place on
          WhatsApp and is subject to their privacy policy, not ours.
        </p>
      </LegalSection>

      <LegalSection heading="What we do not collect">
        <ul>
          <li>
            No payment or card details. There is no checkout on this website.
          </li>
          <li>No passwords or accounts. There is no customer login.</li>
          <li>No location tracking beyond what your browser sends normally.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="Why we hold it">
        <p>
          Solely to quote and fulfil your request, to follow up on an inquiry you
          started, and to keep records of jobs we have produced. We also look at
          which products are asked about most, in aggregate, to decide what to
          stock and price.
        </p>
      </LegalSection>

      <LegalSection heading="Cookies and browser storage">
        <p>
          We do not use advertising cookies or cross-site trackers. Your own
          browser keeps three things, and they stay on your device until you
          send a brief:
        </p>
        <ul>
          <li>Your quote list, until you clear it.</li>
          <li>The brief you are writing, until you close the tab.</li>
          <li>How you first reached us, for up to 90 days.</li>
        </ul>
        <p>
          We count page visits and taps on the WhatsApp links with Vercel Web
          Analytics, which does not use cookies and does not tell us who you are.
        </p>
      </LegalSection>

      <LegalSection heading="Who we share it with">
        <p>
          Nobody, other than the production partners who need the artwork and
          delivery details to make and deliver your order, and our hosting and
          database providers who store the data on our behalf. We do not sell or
          rent contact information.
        </p>
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          Inquiry records are retained for as long as they are commercially
          useful, typically three years, so we can honour repeat orders and
          reprint from previous artwork. You can ask us to delete yours sooner.
        </p>
      </LegalSection>

      <LegalSection heading="Your choices">
        <p>
          Email{" "}
          <a href={`mailto:${contact.email}`}>{contact.email}</a> and we will tell
          you what we hold about you, correct it, or delete it. There is no form
          to fill in.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          {SITE.name}
          <br />
          {contact.addressLine}, {contact.addressCity}
          <br />
          <a href={`mailto:${contact.email}`}>{contact.email}</a> ·{" "}
          {contact.phoneDisplay}
        </p>
      </LegalSection>
    </LegalPage>
  );
}
