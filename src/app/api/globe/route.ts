import config from "@/src/config"

// Server-side proxy for the public live-events feed. Keeps browser traffic
// same-origin (no CORS needed on api-v2) and lets Next cache at the edge —
// upstream only sees ~1 req/min no matter the site traffic.
export async function GET() {
  try {
    const res = await fetch(`${config.apiUrl}/public/events/globe`, {
      next: { revalidate: 60 },
    })
    if (!res.ok) return Response.json({ events: [] }, { status: 200 })
    return Response.json(await res.json())
  } catch {
    return Response.json({ events: [] }, { status: 200 })
  }
}
