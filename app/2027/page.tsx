import type { Metadata } from "next";
import { NEW_HOST } from "@/lib/address";
import Home from "../page";

const title = "6+1 Week Cycle Calendar 2027";
const description = "2027 in eight cycles: six weeks of work, one week of rest. See where you are in the year and when the next rest week starts.";

/** Search engines and share previews read this without running the page, so the new address needs a page of its own. */
export const metadata: Metadata = {
  metadataBase: new URL(`https://${NEW_HOST}`),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: title, type: "website" },
};

export default function Page() {
  return <Home />;
}
