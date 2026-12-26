/**
 * What search engines and link previews read about each address, without running the page.
 * In English, because a preview cannot know the language of its reader. The titles are those of the browser tab.
 */

import type { Metadata, MetadataRoute } from "next";
import en from "@/i18n/locales/en.json";
import { NEW_HOST, OLD_HOST } from "@/lib/address";

export const APP_NAME = "6+1 Week Cycle Calendar";

interface Site {
  url: string;
  /** What the app is called, without the message of the title. */
  name: string;
  title: string;
  description: string;
}

export const NEW_SITE: Site = {
  url: `https://${NEW_HOST}/`,
  name: `${APP_NAME} 2027`,
  title: en.app.title2027,
  description:
    "Divide 2027 into 8 cycles: work 6 weeks, rest 1, and give each cycle a name. A free calendar in English and Turkish, no account needed.",
};

export const OLD_SITE: Site = {
  url: `https://${OLD_HOST}/`,
  name: APP_NAME,
  title: en.app.title,
  description:
    "Divide 2026 and 2027 into 8 cycles each: work 6 weeks, rest 1, and give each cycle a name. A free calendar in English and Turkish.",
};

/** The images come from the `opengraph-image` file next to the page. */
export function getMetadata({ url, title, description }: Omit<Site, "name">): Metadata {
  return {
    metadataBase: new URL(url),
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: APP_NAME, title, description, url, locale: "en_US" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function getStructuredData({ url, name, description }: Site) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url,
    description,
    inLanguage: ["en", "tr"],
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  };
}

/** Each address speaks only for itself. */
export const getSitemap = ({ url }: Site): MetadataRoute.Sitemap => [{ url }];
export const getSitemapUrl = ({ url }: Site) => `${url}sitemap.xml`;
