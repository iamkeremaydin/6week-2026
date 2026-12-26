import { CalendarApp } from "@/components/CalendarApp";
import { StructuredData } from "@/components/StructuredData";
import { getMetadata, getStructuredData, OLD_SITE } from "@/lib/seo";

export const metadata = getMetadata(OLD_SITE);

export default function Page() {
  return (
    <>
      <StructuredData data={getStructuredData(OLD_SITE)} />
      <CalendarApp />
    </>
  );
}
