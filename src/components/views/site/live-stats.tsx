"use client"

import { useEffect, useState } from "react"
import { Activity } from "lucide-react"
import { subscribeGlobeEvents, type GlobeEvent } from "./live-feed"

// Aggregate read on the public feed — every number is derived live, nothing
// fabricated: movers = summed participant counts, countries = distinct codes.
export function LiveStats() {
  const [events, setEvents] = useState<GlobeEvent[]>([])
  useEffect(() => subscribeGlobeEvents(setEvents), [])

  const live = events.filter((e) => e.phase === "live")
  const soon = events.filter((e) => e.phase === "upcoming")
  const moving = live.reduce((n, e) => n + e.participantCount, 0)
  const countries = new Set(events.map((e) => e.location.countryCode).filter(Boolean))

  const stats = [
    { label: "moving now", value: moving },
    { label: "live events", value: live.length },
    { label: "starting soon", value: soon.length },
    { label: "countries", value: countries.size },
  ]

  return (
    <div className="glass-solid flex h-full flex-col rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-2">
        <Activity className="h-4 w-4 shrink-0 text-[#3B8BFF]" />
        <h3 className="font-display text-xl font-semibold text-white">
          Right now, worldwide
        </h3>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-center">
          <p className="max-w-60 text-sm leading-relaxed text-[#9AA6B8]">
            The feed is quiet. Numbers appear here when public events go live.
          </p>
        </div>
      ) : (
        <>
          <div className="grid flex-1 grid-cols-2 content-center gap-x-6 gap-y-8">
            {stats.map((s, i) => (
              <div key={s.label} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-3 top-1.5 h-2 w-2 rounded-full"
                  style={{
                    background: ["#FF2E6E", "#3B8BFF", "#FFA113", "#FFC542"][i],
                    boxShadow: `0 0 12px ${["#FF2E6E", "#3B8BFF", "#FFA113", "#FFC542"][i]}66`,
                  }}
                />
                <div className="font-display text-4xl font-bold tabular-nums text-white">
                  {s.value.toLocaleString()}
                </div>
                <div className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#8B98A9]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-pretty text-[#8B98A9]">
            Counted from public events on the globe feed. Refreshes every
            minute.
          </p>
        </>
      )}
    </div>
  )
}
