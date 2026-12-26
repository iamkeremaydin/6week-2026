import type { MetadataRoute } from "next";
import { getSitemapUrl, OLD_SITE } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: getSitemapUrl(OLD_SITE) };
}
