import { PortfolioNotFound } from "@/components/shared/not-found-views";
import { notFoundMetadata } from "@/lib/seo";

export const metadata = notFoundMetadata("Case study not found");

export default function NotFound() {
  return <PortfolioNotFound />;
}
