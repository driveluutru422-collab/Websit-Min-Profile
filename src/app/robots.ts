import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/content";
import { indexingAllowed } from "@/lib/sanity";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // While the site still shows the sample content, keep every crawler out.
  if (!indexingAllowed) return { rules: [{ userAgent: "*", disallow: "/" }] };

  const { siteUrl } = await getSettings();
  const base = (siteUrl || "https://yourdomain.com").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${base}/sitemap.xml`,
  };
}
