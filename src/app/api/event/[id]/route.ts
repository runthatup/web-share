import config from "@/src/config"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  try {
    const res = await fetch(
      `${config.apiUrl}/public/events/${encodeURIComponent(id)}`,
      { next: { revalidate: 60 } },
    )
    if (!res.ok) {
      return Response.json(
        { error: "Event not found" },
        { status: res.status === 404 ? 404 : 502 },
      )
    }
    return Response.json(await res.json())
  } catch {
    return Response.json({ error: "Event unavailable" }, { status: 502 })
  }
}
