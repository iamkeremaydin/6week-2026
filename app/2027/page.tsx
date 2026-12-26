import { CalendarApp } from "@/components/CalendarApp";
import { StructuredData } from "@/components/StructuredData";
import { getMetadata, getStructuredData, NEW_SITE } from "@/lib/seo";

/** Search engines and share previews read this without running the page, so the new address needs a page of its own. */
export const metadata = getMetadata(NEW_SITE);

export default function Page() {
  return (
    <>
      <StructuredData data={getStructuredData(NEW_SITE)} />
      <CalendarApp />
    </>
  );
}
