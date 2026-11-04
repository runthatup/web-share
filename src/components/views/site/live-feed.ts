import { sceneState } from "./scene/sceneState"

// Real live/upcoming events from the public globe feed, proxied through
// /api/globe (server-cached 60s). Drives the packs in the 3D scene and the
// DOM ticker / rails — one fetcher feeding everything.
export interface GlobeEvent {
  id: string
  title: string
  type: string
  phase: "live" | "upcoming"
  schedule: { start: string; end: string }
  eventImageUrl: string | null
  location: {
    name: string | null
    city: string
    countryCode: string
    latitude: number | null
    longitude: number | null
  }
  participantCount: number
  organizer: { username: string; profileImageUrl: string | null }
  price: { amount: number; currency: string } | null
  isPaid: boolean
}

type Listener = (events: GlobeEvent[]) => void

let events: GlobeEvent[] = []
const listeners = new Set<Listener>()
let timer: ReturnType<typeof setInterval> | null = null

async function refresh() {
  try {
    const res = await fetch("/api/globe")
    if (!res.ok) return
    const data = (await res.json()) as { events?: GlobeEvent[] }
    events = data.events ?? []
    sceneState.events = events
    listeners.forEach((fn) => fn(events))
  } catch {
    // keep last-known events; the scene degrades to ambient runners
  }
}

// Subscribe DOM/scene consumers. Starts polling on first subscriber, stops on
// last unsubscribe. Interval: 60s (matches server cache).
export function subscribeGlobeEvents(fn: Listener): () => void {
  listeners.add(fn)
  fn(events)
  if (!timer) {
    void refresh()
    timer = setInterval(refresh, 60_000)
  }
  return () => {
    listeners.delete(fn)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = null
    }
  }
}

export function getGlobeEvents() {
  return events
}
