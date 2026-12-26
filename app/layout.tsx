import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Hepta_Slab } from "next/font/google";
import { LazyMotion, domAnimation } from "motion/react";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { BOOT_SCRIPT } from "@/lib/preferences";
import "./globals.css";

export const metadata: Metadata = {
  title: "6+1 Week Cycle Calendar",
  description: "Six weeks of work, one week of rest. See where you are in the year and when the next rest week starts.",
};

/** `--paper` of the year in the default theme; CalendarView keeps it in step with the level, the theme and the week. */
export const viewport: Viewport = { themeColor: "#1c2724" };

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
      <body suppressHydrationWarning>
        <LanguageProvider>
          <LazyMotion features={domAnimation} strict>
            {children}
          </LazyMotion>
        </LanguageProvider>
      </body>
    </html>
  );
}
