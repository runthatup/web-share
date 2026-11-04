import type { Metadata } from "next"
import config from "@/src/config"
import { ShareLanding } from "@/src/components/views/share/ShareLanding"
import { ShareEvent, type EventPreview } from "@/src/components/views/share/ShareEvent"

// Shared links: share.runthatup.com/event/{id} renders the real event when
// it's public; anything else gets the generic open-in-app landing.
function eventIdFrom(path?: string[]): string | null {
  if (!path || path[0] !== "event") return null
  // canonical /event/detail/{id} (matches the app's universal-link route) plus
  // legacy /event/{id} links already out in the wild
  const id =
    path.length === 2 ? path[1]
    : path.length === 3 && path[1] === "detail" ? path[2]
    : null
  return id && /^[a-zA-Z0-9-]+$/.test(id) ? id : null
}

async function fetchPreview(id: string): Promise<EventPreview | null> {
  try {
    const res = await fetch(`${config.apiUrl}/public/events/${id}`, {
      next: { revalidate: 60 },
    })
    if (!res.ok) return null
    return (await res.json()) as EventPreview
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path?: string[] }>
}): Promise<Metadata> {
  const { path } = await params
  const id = eventIdFrom(path)
  if (!id) return { title: "Open in the RunThatUp app" }

  const event = await fetchPreview(id)
  if (!event) return { title: "Open in the RunThatUp app" }

  const where = event.location.city || event.location.name
  const description = where
    ? `${event.title}, a RunThatUp event in ${where}. ${event.participantCount} ${event.phase === "live" ? "moving now" : "joined"}.`
    : `${event.title}, a RunThatUp event. ${event.participantCount} joined.`

  return {
    title: `${event.title} on RunThatUp`,
    description,
    openGraph: {
      title: `${event.title} on RunThatUp`,
      description,
      images: [`https://share.runthatup.com/og/${id}`],
    },
  }
}

export default async function ShareCatchAll({
  params,
}: {
  params: Promise<{ path?: string[] }>
}) {
  const { path } = await params
  const id = eventIdFrom(path)
  if (id) {
    const event = await fetchPreview(id)
    if (event) return <ShareEvent event={event} />
  }
  return <ShareLanding />
}
