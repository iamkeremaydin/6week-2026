import { getSitemap, OLD_SITE } from "@/lib/seo";

export default function sitemap() {
  return getSitemap(OLD_SITE);
}
