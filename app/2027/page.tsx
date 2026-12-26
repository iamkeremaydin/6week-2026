import type { Metadata } from "next";
import { CalendarApp } from "@/components/CalendarApp";
import { StructuredData } from "@/components/StructuredData";
import { getMetadata, getStructuredData, NEW_SITE } from "@/lib/seo";

/** Search engines and share previews read this without running the page, so the new address needs a page of its own. */
export const metadata: Metadata = {
  ...getMetadata(NEW_SITE),
  // Proves to Google Search Console who owns this address. Keep it: Google checks it again later, and without it the proof is lost.
  verification: { google: "xEqM-RXjwN-Z_Kvgd3LuluokVAZ6Pohsffdzqsk-McQ" },
};

export default function Page() {
  return (
    <>
      <StructuredData data={getStructuredData(NEW_SITE)} />
      <CalendarApp />
    </>
  );
}
