import { getSitemap, NEW_SITE } from "@/lib/seo";

export default function sitemap() {
  return getSitemap(NEW_SITE);
}
