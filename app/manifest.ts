import type { MetadataRoute } from "next";
import en from "@/i18n/locales/en.json";
import { APP_NAME } from "@/lib/seo";

/**
 * One for both addresses, so it names no year.
 * "browser": an app window of its own can have its own storage, where the names would seem to be gone.
 */
export default function manifest(): MetadataRoute.Manifest {
  const icon = { src: "/icon-512.png", sizes: "512x512", type: "image/png" };
  return {
    id: "/",
    name: APP_NAME,
    short_name: en.app.name,
    description: "Divide the year into 8 cycles: work 6 weeks, rest 1, and give each cycle a name.",
    lang: "en",
    start_url: "/",
    display: "browser",
    background_color: "#17181a",
    theme_color: "#17181a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { ...icon, purpose: "any" },
      { ...icon, purpose: "maskable" },
    ],
  };
}
