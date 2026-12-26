/**
 * The calendar has two addresses, served by one project.
 * localStorage belongs to one address, so moving from the old one to the new one takes the names along, see `transfer.ts`.
 */

export const OLD_HOST = "6week-2026.vercel.app";
export const NEW_HOST = "6week-2027.vercel.app";

/** Where the names of 2026 stay readable after the move. */
export const ARCHIVE_URL = `https://${OLD_HOST}/?archive=1`;

export const SOURCE_URL = "https://github.com/iamkeremaydin/6week-2026";

/** The page of the new address. Its host leads there, see `next.config.ts`. Elsewhere it shows what the new address looks like. */
export const NEW_PATH = "/2027";

/** The page of the archive. `?archive=1` leads there, so that it can ask search engines to leave it out. */
export const ARCHIVE_PATH = "/archive";

/**
 * "2027": the new address. "archive": only 2026, asked for with `?archive=1`.
 * "both": the old address until it moves, and every preview.
 */
type Edition = "2027" | "archive" | "both";

export function getEdition(): Edition {
  if (typeof window === "undefined") return "both";
  const { hostname, pathname, search } = window.location;
  if (hostname === NEW_HOST || pathname === NEW_PATH) return "2027";
  return pathname === ARCHIVE_PATH || new URLSearchParams(search).get("archive") === "1" ? "archive" : "both";
}

export const isNewAddress = () => window.location.hostname === NEW_HOST;

/** From the visitor's own 1 January 2027, the old address sends people to the new one. No other address ever does. */
export function isMoveDue(today: Date): boolean {
  return window.location.hostname === OLD_HOST && getEdition() !== "archive" && today.getFullYear() >= 2027;
}
