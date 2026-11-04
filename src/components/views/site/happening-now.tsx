"use client"

import { useEffect, useState } from "react"
import { Flame, Footprints, MapPin } from "lucide-react"
import { subscribeGlobeEvents, type GlobeEvent } from "./live-feed"

const SHARE_BASE = "https://share.runthatup.com"

function TypeIcon({ type }: { type: string }) {
  // every RTU event is scored on one metric — icon stands in when no photo
  if (type === "calories") return <Flame className="h-7 w-7 text-[#FFA113]" />
  return <Footprints className="h-7 w-7 text-[#FF2E6E]" />
}

function priceLabel(e: GlobeEvent) {
  if (!e.isPaid || !e.price) return "Free"
  try {
    // event_price.amount is cents (see event_price migration)
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: e.price.currency,
      maximumFractionDigits: e.price.amount % 100 === 0 ? 0 : 2,
    }).format(e.price.amount / 100)
  } catch {
    return "Paid"
  }
}

function EventTile({ e, featured }: { e: GlobeEvent; featured: boolean }) {
  const live = e.phase === "live"
  const where =
    [e.location.city || e.location.name, e.location.countryCode]
      .filter(Boolean)
      .join(", ") || "Anywhere"
  return (
    <a
      href={`${SHARE_BASE}/event/detail/${e.id}`}
      className={`group block shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-all duration-300 hover:-translate-y-1 hover:border-white/25 ${
        featured ? "w-full sm:w-[420px]" : "w-[300px] sm:w-[340px]"
      }`}
    >
      <div
        className={`relative w-full overflow-hidden ${
          featured ? "h-48" : "h-40"
        } ${e.type === "calories" ? "bg-[#FFA113]/10" : "bg-[#FF2E6E]/10"}`}
      >
        {e.eventImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={e.eventImageUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <TypeIcon type={e.type} />
          </div>
        )}
        {/* readability + chips */}
        <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/50 to-transparent" />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
            live ? "bg-[#D61755] text-white" : "bg-[#111925]/90 text-[#FFA113]"
          }`}
        >
          {live && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          {live ? "Live" : "Soon"}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
          {priceLabel(e)}
        </span>
      </div>

      <div className="p-4">
        <div className="truncate font-display text-base font-semibold text-white">
          {e.title}
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-[#9AA6B8]">
          {e.organizer.profileImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={e.organizer.profileImageUrl}
              alt=""
              className="h-4 w-4 rounded-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-[8px] font-bold text-[#9AA6B8]">
              {(e.organizer.username || "?")[0].toUpperCase()}
            </span>
          )}
          <span className="truncate">@{e.organizer.username}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-[#9AA6B8]">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{where}</span>
          </span>
          <span className="shrink-0 font-semibold text-white tabular-nums">
            {e.participantCount}
            <span className="ml-1 font-medium text-[#8B98A9]">
              {live ? "moving" : "joined"}
            </span>
          </span>
        </div>
      </div>
    </a>
  )
}

// "Happening now" — a full-bleed snap rail of real events from the globe feed.
export function HappeningNow() {
  const [events, setEvents] = useState<GlobeEvent[]>([])
  const [coarse, setCoarse] = useState(false)
  useEffect(() => subscribeGlobeEvents(setEvents), [])
  useEffect(() => {
    setCoarse(window.matchMedia("(pointer: coarse)").matches)
  }, [])

  const live = events.filter((e) => e.phase === "live")
  const soon = events.filter((e) => e.phase === "upcoming")
  const rail = [...live, ...soon].slice(0, 12)
  const featured = rail.length > 0 && rail.length <= 2

  return (
    <div>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-white">
            <Flame className="h-4 w-4 shrink-0 text-[#FF2E6E]" />
            Happening now
          </h3>
          <p className="mt-1 text-sm text-[#9AA6B8]">
            Real events, live on the map.
          </p>
        </div>
        {rail.length >= 3 && (
          <span className="text-xs text-[#8B98A9]">
            {coarse ? "swipe →" : "drag →"}
          </span>
        )}
      </div>

      {rail.length === 0 ? (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-white/10 py-12 text-center">
          <p className="max-w-60 text-sm leading-relaxed text-[#9AA6B8]">
            Nothing live right now. Events appear here as they start around the
            world.
          </p>
        </div>
      ) : (
        <div
          className="-mx-5 overflow-x-auto px-5 pb-2 pt-1 sm:-mx-8 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent, black 5%, black 95%, transparent)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent, black 5%, black 95%, transparent)",
          }}
        >
          <div className="flex snap-x snap-mandatory gap-4">
            {rail.map((e) => (
              <EventTile key={e.id} e={e} featured={featured} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
