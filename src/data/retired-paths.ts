/**
 * Published addresses that no longer exist, and the closest live page.
 *
 * Only consulted when a page would otherwise be a 404, so putting a product
 * back at its old address simply works. Redirects created by the admin live in
 * the `slug_redirects` table and win over this list.
 */
export const RETIRED_PATHS: Record<string, string> = {
  "/products/id-card-rfid": "/products/office-id-card-rfid",
  "/products/notepad-a5": "/products/notebook-spiral",
  "/products/water-bottle": "/products/thermal-flask",
};
