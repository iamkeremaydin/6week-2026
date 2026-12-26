import { ImageResponse } from "next/og";
import { buildSixPlusOneBlocks } from "@/lib/calendar/cycle-logic";
import { RHYTHM } from "@/lib/calendar/rhythm";
import { groupByCycle } from "@/lib/calendar/weeks";

export const SHARE_SIZE = { width: 1200, height: 630 };

/** The dark theme, see `tokens.css`. The image renderer does not know oklch. */
const COLOR = { sheet: "#17181a", ink: "#eaebed", mark: "#797a7c", restMark: "#6aa6cd" };

export const getShareAlt = (year: number) =>
  `The year ${year} in 8 rows, one per cycle: squares for weeks of work, a circle for the week of rest. Work ${RHYTHM.workWeeks} weeks, rest ${RHYTHM.restWeeks}, repeat.`;

/** The same families as the page, which `next/font` also gets during the build, but in a format that the renderer reads. */
async function loadFont(family: string, weight: 500 | 600, text: string) {
  const css = await fetch(`https://fonts.googleapis.com/css2?${new URLSearchParams({ family: `${family}:wght@${weight}`, text })}`);
  const url = (await css.text()).match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
  const font = url && (await fetch(url));
  // Better no build than an image in another typeface
  if (!font || !font.ok) throw new Error(`The font ${family} for the share image did not load`);
  return { name: family, weight, style: "normal" as const, data: await font.arrayBuffer() };
}

/** The year and its weeks, drawn like the Year view: squares of 8 by 10, a circle of 11, 2 apart. Made once, during the build. */
export async function createShareImage(year: number) {
  const cycles = groupByCycle(buildSixPlusOneBlocks({ cycleStartDate: new Date(year, 0, 1), ...RHYTHM }, year));
  const sentence = [`Work ${RHYTHM.workWeeks} weeks,`, `rest ${RHYTHM.restWeeks}, repeat.`];
  const unit = 4.4;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "0 100px",
          background: COLOR.sheet,
          color: COLOR.ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Hepta Slab", fontWeight: 600, fontSize: 208, lineHeight: 1, letterSpacing: -4, marginLeft: -9 }}>{String(year)}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 44, fontFamily: "Hanken Grotesk", fontWeight: 500, fontSize: 68, lineHeight: 1.2 }}>
            {sentence.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: unit * 2.4, width: unit * 71 }}>
          {cycles.map(({ cycleNumber, weeks }) => (
            <div key={cycleNumber} style={{ display: "flex", alignItems: "center", gap: unit * 2, height: unit * 11 }}>
              {weeks.map(({ type, weekInCycle }) => (
                <div
                  key={weekInCycle}
                  style={
                    type === "rest"
                      ? { width: unit * 11, height: unit * 11, borderRadius: "50%", background: COLOR.restMark }
                      : { width: unit * 8, height: unit * 10, background: COLOR.mark }
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: await Promise.all([loadFont("Hepta Slab", 600, String(year)), loadFont("Hanken Grotesk", 500, sentence.join(""))]),
    }
  );
}
