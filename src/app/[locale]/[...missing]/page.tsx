import { notFound } from "next/navigation";

/**
 * Any unknown URL under /vi or /en lands here and shows the site's own
 * [locale]/not-found page (with header, footer and the right language)
 * instead of Next's unstyled default 404.
 */
// This route only ever renders the 404, so there is nothing to validate for instant navigation.
export const instant = false;

export default function MissingPage() {
  notFound();
}
