/**
 * Claims about the company. Nothing here may be shown unless `confirmed` is
 * true, and only the founder confirms an entry. Never publish a registration
 * number or a scan.
 */
export interface CompanyClaim {
  label: string;
  confirmed: boolean;
}

export const COMPANY_CLAIMS = {
  businessRegistration: { label: "Business registration", confirmed: false },
  bin: { label: "BIN", confirmed: false },
  tin: { label: "TIN", confirmed: false },
  tradeLicence: { label: "Trade licence", confirmed: false },
} satisfies Record<string, CompanyClaim>;
