import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Shiromeda Tibeb FC — Developing Talent. Building Futures. Inspiring Football.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const crest = await readFile(path.join(process.cwd(), "public/images/crest.png"));
  const src = `data:image/png;base64,${crest.toString("base64")}`;
  const diamonds = Array.from({ length: 14 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#080B09", color: "#F4F2EA", position: "relative", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 18, display: "flex" }}>
          <div style={{ flex: 1, background: "#1CB6DE" }} />
          <div style={{ flex: 1, background: "#FCEE2E" }} />
          <div style={{ flex: 1, background: "#86C23A" }} />
        </div>
        <div style={{ position: "absolute", right: -40, top: 60, display: "flex", flexWrap: "wrap", width: 560, gap: 18, opacity: 0.16 }}>
          {diamonds.map((i) => (
            <div key={i} style={{ width: 110, height: 110, border: "6px solid #FCEE2E", transform: "rotate(45deg)" }} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={140} height={140} alt="" />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 900, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: -2 }}>
            <span>Shiromeda</span>
            <span style={{ color: "#FCEE2E" }}>Tibeb FC</span>
          </div>
          <div style={{ fontSize: 30, opacity: 0.8 }}>Developing Talent. Building Futures. Inspiring Football.</div>
          <div style={{ fontSize: 22, opacity: 0.55, letterSpacing: 4, textTransform: "uppercase" }}>Addis Ababa · Est. 2004 E.C.</div>
        </div>
      </div>
    ),
    size,
  );
}
