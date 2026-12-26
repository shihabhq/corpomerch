import { CategoryNotFound } from "@/components/shared/not-found-views";
import { notFoundMetadata } from "@/lib/seo";

export const metadata = notFoundMetadata("Category not found");

export default function NotFound() {
  return <CategoryNotFound />;
}
