import config from "@/src/config"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await params
  const { search } = new URL(request.url)
  try {
    const res = await fetch(
      `${config.apiUrl}/public/leaderboard/${encodeURIComponent(eventId)}${search}`,
      { next: { revalidate: 8 } },
    )
    if (!res.ok) {
      return Response.json(
        { error: "Leaderboard unavailable" },
        { status: res.status === 404 ? 404 : 502 },
      )
    }
    return Response.json(await res.json())
  } catch {
    return Response.json({ error: "Leaderboard unavailable" }, { status: 502 })
  }
}
