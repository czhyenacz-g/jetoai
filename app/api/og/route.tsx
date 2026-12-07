import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

const THEMES: Record<string, { from: string; to: string; accent: string }> = {
  "neon-purple": { from: "#2a0b4a", to: "#070510", accent: "#d946ef" },
  "cyber-green": { from: "#04313b", to: "#030d12", accent: "#84cc16" },
  "neon-fire": { from: "#3b1207", to: "#0f0604", accent: "#f97316" },
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") || "Vytvářej. Ukazuj. Sdílej.";
  const sub = searchParams.get("sub") || "Katalog AI aplikací a her";
  const theme = THEMES[searchParams.get("theme") ?? "neon-purple"] ?? THEMES["neon-purple"];

  return new ImageResponse(
    (
      <div
        style={{
          background: `radial-gradient(900px 500px at 15% -10%, ${theme.from} 0%, ${theme.to} 65%)`,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#ffffff",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: `linear-gradient(135deg, ${theme.accent}, #a855f7)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
            }}
          >
            🤖
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>
            JeTo<span style={{ color: theme.accent }}>AI</span>.cz
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2 }}>
            {title}
          </div>
          {sub && (
            <div style={{ display: "flex", fontSize: 30, color: "#d7cbea", marginTop: 22 }}>
              {sub}
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 24, color: "#a99bbf" }}>
            Aplikace a hry vytvořené s umělou inteligencí
          </div>
          <div
            style={{
              display: "flex",
              border: `2px solid ${theme.accent}`,
              color: theme.accent,
              borderRadius: 999,
              padding: "10px 20px",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            JE TO AI!
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
