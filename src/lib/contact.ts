import { CONTACT, type ContactInfo } from "@/data/site";

/** The columns of `site_settings` that this site displays. */
export interface ContactSettings {
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  addressLine: string;
  addressCity: string;
  mapUrl: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;
}

/** "01633-584905" and "+880 1633-584905" both become +8801633584905. */
export function phoneHref(display: string): string {
  const digits = display.replace(/\D/g, "").replace(/^0(?=1)/, "880");
  return `tel:+${digits}`;
}

/** Admin settings first, the constants in site.ts for anything left blank. */
export function toContactInfo(row: ContactSettings | null): ContactInfo {
  if (!row) return CONTACT;
  const phone = row.contactPhone.trim() || CONTACT.phoneDisplay;

  return {
    whatsapp: row.whatsappNumber.replace(/\D/g, "") || CONTACT.whatsapp,
    phoneDisplay: phone,
    phoneHref: phoneHref(phone),
    email: row.contactEmail.trim() || CONTACT.email,
    addressLine: row.addressLine.trim() || CONTACT.addressLine,
    addressCity: row.addressCity.trim() || CONTACT.addressCity,
    mapUrl: row.mapUrl?.trim() || CONTACT.mapUrl,
    hours: CONTACT.hours,
    socials: [
      { label: "Facebook", url: row.facebookUrl },
      { label: "Instagram", url: row.instagramUrl },
      { label: "LinkedIn", url: row.linkedinUrl },
    ].flatMap(({ label, url }) =>
      url && /^https?:\/\//i.test(url.trim())
        ? [{ label, url: url.trim() }]
        : []
    ),
  };
}
