import { ProductNotFound } from "@/components/shared/not-found-views";
import { notFoundMetadata } from "@/lib/seo";

export const metadata = notFoundMetadata("Product not found");

export default function NotFound() {
  return <ProductNotFound />;
}
