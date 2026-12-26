import type { Metadata } from "next";
import { CalendarApp } from "@/components/CalendarApp";
import en from "@/i18n/locales/en.json";
import { ARCHIVE_URL } from "@/lib/address";
import { getMetadata, OLD_SITE } from "@/lib/seo";

const { alternates: _, ...shared } = getMetadata({
  url: OLD_SITE.url,
  title: en.app.title2026,
  description: "The year 2026 in 8 cycles: work 6 weeks, rest 1, and give each cycle a name.",
});

/** `?archive=1` leads here. It stays out of search, and names no canonical address, which would say the opposite. */
export const metadata: Metadata = { ...shared, openGraph: { ...shared.openGraph, url: ARCHIVE_URL }, robots: { index: false } };

export default function Page() {
  return <CalendarApp />;
}
