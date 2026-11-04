"use client"

import { useEffect, useState } from "react"
import { Flame, Footprints, MapPin } from "lucide-react"
import { subscribeGlobeEvents, type GlobeEvent } from "./live-feed"

const SHARE_BASE = "https://share.runthatup.com"

function TypeIcon({ type }: { type: string }) {
  // every RTU event is scored on one metric — icon stands in when no photo
  if (type === "calories") return <Flame className="h-6 w-6 text-[#FFA113]" />
  return <Footprints className="h-6 w-6 text-[#FF2E6E]" />
}

function EventTile({ e }: { e: GlobeEvent }) {
  const live = e.phase === "live"
  const where = e.location.city || e.location.name || ""
  return (
    <a
      href={`${SHARE_BASE}/event/${e.id}`}
      className="glass group block w-56 shrink-0 snap-start overflow-hidden rounded-2xl transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="relative h-28 w-full bg-[#FF2E6E]/10">
        {e.eventImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={e.eventImageUrl}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <TypeIcon type={e.type} />
          </div>
        )}
        <span
          className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
            live ? "bg-[#FF2E6E] text-white" : "bg-[#111925]/90 text-[#FFA113]"
          }`}
        >
          {live && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          {live ? "Live" : "Soon"}
        </span>
      </div>
      <div className="p-3.5">
        <div className="truncate font-display text-[15px] font-semibold text-white">
          {e.title}
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-[#9AA6B8]">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{where || "Anywhere"}</span>
          </span>
          <span className="shrink-0 tabular-nums">
            {e.participantCount} {live ? "moving" : "joined"}
          </span>
        </div>
      </div>
    </a>
  )
}

// "Happening now" — a snap-scroll rail of real events from the globe feed.
export function HappeningNow() {
  const [events, setEvents] = useState<GlobeEvent[]>([])
  useEffect(() => subscribeGlobeEvents(setEvents), [])

  const live = events.filter((e) => e.phase === "live")
  const soon = events.filter((e) => e.phase === "upcoming")
  const rail = [...live, ...soon].slice(0, 12)

  return (
    <div className="glass-solid flex h-full flex-col rounded-3xl p-6 sm:p-8">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA6B8]">
            <Flame className="h-3.5 w-3.5 text-[#FF2E6E]" />
            Happening now
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold text-white">
            Real events, live on the map
          </h3>
        </div>
        {rail.length > 0 && (
          <span className="hidden text-xs text-[#7D899B] sm:block">drag →</span>
        )}
      </div>

      {rail.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-center">
          <p className="max-w-60 text-sm leading-relaxed text-[#9AA6B8]">
            Nothing live right now. Events appear here as they start
            around the world.
          </p>
        </div>
      ) : (
        <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {rail.map((e) => (
            <EventTile key={e.id} e={e} />
          ))}
        </div>
      )}
    </div>
  )
}
