import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "RunThatUp, move together on your own time"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#0A0F17",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* route glow */}
        <div
          style={{
            position: "absolute",
            left: "-10%",
            right: "-10%",
            bottom: "-30%",
            height: "60%",
            background:
              "radial-gradient(50% 80% at 50% 100%, rgba(255,46,110,0.35), transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "18%",
            right: "12%",
            width: 14,
            height: 14,
            borderRadius: 999,
            background: "#FF2E6E",
            boxShadow: "0 0 40px 12px rgba(255,46,110,0.6)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "42%",
            right: "22%",
            width: 10,
            height: 10,
            borderRadius: 999,
            background: "#3B8BFF",
            boxShadow: "0 0 30px 8px rgba(59,139,255,0.5)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "60%",
            right: "8%",
            width: 10,
            height: 10,
            borderRadius: 999,
            background: "#FFA113",
            boxShadow: "0 0 30px 8px rgba(255,161,19,0.5)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: "#FF2E6E",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            R
          </div>
          <span style={{ color: "white", fontSize: 30, fontWeight: 700 }}>
            RunThatUp
          </span>
        </div>

        <div>
          <div
            style={{
              color: "white",
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Run on</span>
            <span style={{ color: "#FF2E6E" }}>your time.</span>
          </div>
          <div
            style={{
              marginTop: 28,
              color: "#9AA6B8",
              fontSize: 32,
              maxWidth: 760,
              lineHeight: 1.35,
            }}
          >
            Shared fitness events with live leaderboards. Free on iOS and Android.
          </div>
        </div>
      </div>
    ),
    size,
  )
}
