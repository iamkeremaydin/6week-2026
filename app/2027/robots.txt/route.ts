import { getSitemapUrl, NEW_SITE } from "@/lib/seo";

export const dynamic = "force-static";

/** Next.js knows the `robots.ts` file only at the top, so the new address has this. */
export function GET() {
  return new Response(`User-Agent: *\nAllow: /\n\nSitemap: ${getSitemapUrl(NEW_SITE)}\n`, { headers: { "Content-Type": "text/plain" } });
}
