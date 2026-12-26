import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Hepta_Slab } from "next/font/google";
import { BOOT_SCRIPT } from "@/lib/preferences";
import { APP_NAME, OLD_SITE } from "@/lib/seo";
import "./globals.css";

/** For the page that says an address does not exist. The others bring their own, see `lib/seo.ts`. */
export const metadata: Metadata = { metadataBase: new URL(OLD_SITE.url), title: APP_NAME };

/** `--sheet` of the default theme; CalendarView keeps it in step with the theme. Phones show the frame up to their edges. */
export const viewport: Viewport = { themeColor: "#17181a", viewportFit: "cover" };

// latin-ext holds ğ, ı, İ and ş
const heptaSlab = Hepta_Slab({ subsets: ["latin", "latin-ext"], variable: "--font-hepta" });
const hankenGrotesk = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-hanken" });

/**
 * Root layout. The language and theme are only known in the browser, so an inline script sets both
 * on `<html>` before the first paint, and React keeps them up to date afterwards.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${heptaSlab.variable} ${hankenGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
