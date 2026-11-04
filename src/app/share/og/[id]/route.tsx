import { ImageResponse } from "next/og"
import config from "@/src/config"

// Per-event OG card: share.runthatup.com/og/{id} — referenced from the
// catch-all's generateMetadata (catch-all folders can't hold opengraph-image).
export const runtime = "edge"

interface Preview {
  title: string
  phase: "live" | "upcoming" | "ended"
  participantCount: number
  location: { city: string; name: string | null }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  let event: Preview | null = null
  if (/^[a-zA-Z0-9-]+$/.test(id)) {
    try {
      const res = await fetch(`${config.apiUrl}/public/events/${id}`, {
        next: { revalidate: 300 },
      })
      if (res.ok) event = (await res.json()) as Preview
    } catch {
      event = null
    }
  }

  const title = event?.title ?? "You've been invited"
  const where = event?.location.city || event?.location.name || ""
  const live = event?.phase === "live"
  const meta = event
    ? `${where ? `${where} · ` : ""}${event.participantCount} ${live ? "moving now" : "joined"}`
    : "Move together, on your own time."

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
          {live && (
            <span
              style={{
                marginLeft: 12,
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderRadius: 999,
                background: "#FF2E6E",
                color: "white",
                fontSize: 20,
                fontWeight: 800,
                padding: "8px 18px",
                letterSpacing: "0.08em",
              }}
            >
              LIVE
            </span>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "white",
              fontSize: title.length > 40 ? 62 : 78,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              maxWidth: 1000,
              display: "flex",
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 26,
              color: "#9AA6B8",
              fontSize: 32,
              display: "flex",
            }}
          >
            {meta}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
