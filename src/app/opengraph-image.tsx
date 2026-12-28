import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

// The preview card shown when the site is shared on LinkedIn, WhatsApp, Slack, X and so on.
export const alt = `${profile.name}, ${profile.title}: AI products, a mobile app and websites`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#f5efe2";
const BG = "#16140f";
const TILES = ["#b9e0f7", "#f6c445", "#c8f0d4", "#f8d3e4"];

export default async function Image() {
  const display = await readFile(join(process.cwd(), "src/assets/fonts/ArchivoBlack-Regular.ttf"));
  const featured = projects.slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: BG,
          backgroundImage: "radial-gradient(circle, #2e2a22 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          color: INK,
          fontSize: 28,
        }}
      >
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              border: `3px solid ${INK}`,
              background: "#3a3220",
              color: "#f6c445",
              fontFamily: "Archivo Black",
              fontSize: 22,
              letterSpacing: 2,
              textTransform: "uppercase",
              transform: "rotate(-2deg)",
            }}
          >
            {profile.title}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Archivo Black", fontSize: 96, lineHeight: 1.05 }}>
            <span>Hi, I&rsquo;m&nbsp;</span>
            <span style={{ borderBottom: "10px solid #e8508f" }}>{profile.firstName}</span>
            <span>.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "#d8cfbd", maxWidth: 900 }}>
            I build and evaluate LLM-powered applications, and the production software around them.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 18 }}>
            {featured.map((p, i) => (
              <div
                key={p.slug}
                style={{
                  display: "flex",
                  padding: "12px 20px",
                  border: `3px solid ${INK}`,
                  background: TILES[i % TILES.length],
                  color: "#141414",
                  fontFamily: "Archivo Black",
                  fontSize: 24,
                  boxShadow: `6px 6px 0 ${INK}`,
                }}
              >
                {p.name}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#a89f8c" }}>+{projects.length - featured.length} more</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo Black", data: display, style: "normal", weight: 400 }] },
  );
}
