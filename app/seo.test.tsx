import type { Metadata } from "next";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as newPage from "@/app/2027/page";
import { GET as getNewRobots } from "@/app/2027/robots.txt/route";
import newSitemap from "@/app/2027/sitemap";
import * as archivePage from "@/app/archive/page";
import manifest from "@/app/manifest";
import * as oldPage from "@/app/page";
import oldRobots from "@/app/robots";
import oldSitemap from "@/app/sitemap";
import { StructuredData } from "@/components/StructuredData";
import nextConfig from "@/next.config";
import { BOOT_SCRIPT, localePreference } from "@/lib/preferences";
import { getStructuredData, NEW_SITE, OLD_SITE } from "@/lib/seo";
import { getShareAlt } from "@/lib/share-image";
import { renderApp, setUpApp } from "@/test/app";

const OLD = "https://6week-2026.vercel.app/";
const NEW = "https://6week-2027.vercel.app/";
const { jsdom } = globalThis as unknown as { jsdom: { reconfigure: (options: { url: string }) => void } };

setUpApp(new Date(2026, 11, 26, 12));
afterEach(() => jsdom.reconfigure({ url: "http://localhost:3000/" }));

describe("the tags of each address", () => {
  it.each<[string, Metadata, RegExp]>([
    [OLD, oldPage.metadata, /2026 and 2027/],
    [NEW, newPage.metadata, /2027/],
  ])("%s", (url, metadata, years) => {
    const { title, description } = metadata as { title: string; description: string };
    expect(title).toMatch(years);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description).toMatch(years);
    expect(description).toMatch(/8 cycles.*work 6 weeks, rest 1.*name/);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates).toEqual({ canonical: url });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toMatchObject({ type: "website", siteName: "6+1 Week Cycle Calendar", title, description, url, locale: "en_US" });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title, description });
  });

  it("proves the ownership to Google at the new address only", () => {
    expect(newPage.metadata.verification).toEqual({ google: "xEqM-RXjwN-Z_Kvgd3LuluokVAZ6Pohsffdzqsk-McQ" });
    for (const { metadata } of [oldPage, archivePage]) expect(metadata).not.toHaveProperty("verification");
  });

  it("tells the addresses apart", () => {
    expect(NEW_SITE.title).not.toBe(OLD_SITE.title);
    expect(NEW_SITE.description).not.toBe(OLD_SITE.description);
  });

  it("keeps the archive out of search", () => {
    const { robots, alternates, title } = archivePage.metadata;
    expect(robots).toEqual({ index: false });
    expect(alternates).toBeUndefined();
    expect(title).toBe("6+1 Week Cycle Calendar 2026");
  });

  it.each([OLD_SITE, NEW_SITE])("describes the app of $url for machines", (site) => {
    const data = getStructuredData(site);
    const { container } = render(<StructuredData data={data} />);
    expect(JSON.parse(container.querySelector('script[type="application/ld+json"]')!.innerHTML)).toEqual(data);
    expect(data).toMatchObject({ "@type": "WebApplication", name: site.name, url: site.url, inLanguage: ["en", "tr"], isAccessibleForFree: true });
    // Nothing that nobody has counted or said
    expect(Object.keys(data).join()).not.toMatch(/rating|review|author|count/i);
  });

  it("lists only its own address for crawlers", async () => {
    expect(oldSitemap()).toEqual([{ url: OLD }]);
    expect(newSitemap()).toEqual([{ url: NEW }]);
    expect(oldRobots()).toEqual({ rules: { userAgent: "*", allow: "/" }, sitemap: `${OLD}sitemap.xml` });
    expect(await getNewRobots().text()).toBe(`User-Agent: *\nAllow: /\n\nSitemap: ${NEW}sitemap.xml\n`);
  });

  it("asks search engines to leave out every other host", async () => {
    const [rule] = await nextConfig.headers!();
    expect(rule.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex" }]);
    const isLive = (host: string) => rule.missing!.some(({ value }) => new RegExp(`^${value}$`).test(host));
    expect([OLD, NEW].map((url) => isLive(new URL(url).hostname))).toEqual([true, true]);
    expect(isLive("6week-2026-git-main.vercel.app")).toBe(false);
  });

  it("opens in the browser from a home screen, where the names are", () => {
    expect(manifest()).toMatchObject({ start_url: "/", display: "browser" });
  });

  it("describes the share image in words", () => {
    expect(getShareAlt(2027)).toContain("The year 2027 in 8 rows");
  });
});

describe("the language", () => {
  const TITLES = { en: "6+1 Week Cycle Calendar 2027: Plan the Year in 8 Cycles", tr: "6+1 Haftalık Döngü Takvimi 2027" };

  it.each<[string, string | null, "en" | "tr"]>([
    ["tr-TR", null, "tr"],
    ["tr", null, "tr"],
    ["en-US", null, "en"],
    ["de-DE", null, "en"],
    ["tr-TR", "en", "en"],
    ["en-US", "tr", "tr"],
  ])("browser %s, choice %s: %s", async (browser, choice, expected) => {
    jsdom.reconfigure({ url: NEW });
    localStorage.clear();
    if (choice) localStorage.setItem(localePreference.key, choice);
    vi.spyOn(navigator, "language", "get").mockReturnValue(browser);
    document.documentElement.lang = "en";

    // Before the first paint, then in the app
    new Function(BOOT_SCRIPT)();
    expect(document.documentElement.lang).toBe(expected);
    renderApp();
    await screen.findByRole("heading", { level: 1 });
    expect(document.documentElement.lang).toBe(expected);
    await waitFor(() => expect(document.title).toBe(TITLES[expected]));
  });
});
