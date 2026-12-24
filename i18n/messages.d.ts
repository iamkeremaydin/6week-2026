import type en from "./locales/en.json";
import type { Locale } from "@/lib/i18n/dateFormats";

/** Makes a text key that does not exist a type error. */
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof en;
  }
}
