"use client"

import React, { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import { Crown, Trophy } from "lucide-react"
import { motion } from "framer-motion"
import {
  leaderboardService,
  type EventLeaderboard,
} from "@/src/service/leaderboard.service"
import { StoreBadges } from "@/src/components/shared/store-badges"

const METAL = ["#FFC542", "#C9D1DC", "#D08A4E"] as const
const METAL_NAME = ["gold", "silver", "bronze"] as const

export function Leaderboard() {
  return (
    <Suspense fallback={<Shell><LoadingRows /></Shell>}>
      <LeaderboardInner />
    </Suspense>
  )
}

function LeaderboardInner() {
  const params = useSearchParams()
  const eventId = params.get("event") ?? params.get("eventId") ?? params.get("id")
  const unit = params.get("unit") === "km" ? "km" : "mi"

  const [state, setState] = useState<
    | { status: "idle" }
    | { status: "loading" }
    | { status: "error" }
    | { status: "ready"; data: EventLeaderboard }
  >({ status: "idle" })

  useEffect(() => {
    if (!eventId) return
    let cancelled = false
    setState({ status: "loading" })
    leaderboardService
      .leaderboard(eventId, unit)
      .then((data) => !cancelled && setState({ status: "ready", data }))
      .catch(() => !cancelled && setState({ status: "error" }))
    return () => {
      cancelled = true
    }
  }, [eventId, unit])

  if (!eventId) {
    return (
      <Shell>
        <EmptyState
          title="No event selected"
          body="Open an event leaderboard from inside the RunThatUp app. The link brings you straight to the standings."
        />
      </Shell>
    )
  }

  if (state.status === "loading" || state.status === "idle") {
    return (
      <Shell>
        <LoadingRows />
      </Shell>
    )
  }

  if (state.status === "error") {
    return (
      <Shell>
        <EmptyState
          title="Couldn't load this leaderboard"
          body="The event may have ended or the link is incomplete. Open the event in the app to see the final standings."
        />
      </Shell>
    )
  }

  const { users, event } = state.data
  const podium = users.slice(0, 3)
  const rest = users.slice(3)

  return (
    <Shell>
      <header className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#9AA6B8]">
          <Trophy className="h-3.5 w-3.5 text-[#FF2E6E]" />
          EVENT LEADERBOARD · {event.type.toUpperCase()}
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.02em] text-white sm:text-5xl [text-wrap:balance]">
          {event.title ?? "Final standings"}
        </h1>
      </header>

      {users.length === 0 ? (
        <EmptyState
          title="No results yet"
          body="This event hasn't recorded any results. Once people start moving, they'll show up here."
        />
      ) : (
        <>
          {/* podium */}
          <div className="mb-10 grid grid-cols-3 items-end gap-3 sm:gap-5">
            {[podium[1], podium[0], podium[2]].map(
              (entry, i) =>
                entry && (
                  <PodiumCard
                    key={entry.user.id}
                    entry={entry}
                    place={i === 1 ? 0 : i === 0 ? 1 : 2}
                  />
                ),
            )}
          </div>

          {/* rest of the field */}
          {rest.length > 0 && (
            <div className="space-y-2">
              {rest.map((entry) => (
                <div
                  key={entry.user.id}
                  className="glass-solid flex items-center justify-between rounded-2xl px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 text-center font-display text-sm font-semibold text-[#8B98A9] tabular-nums">
                      {entry.rank}
                    </span>
                    <Avatar entry={entry} small />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {entry.user.name || entry.user.username}
                      </div>
                      <div className="truncate text-xs text-[#8B98A9]">
                        @{entry.user.username}
                      </div>
                    </div>
                  </div>
                  <span className="font-display text-lg font-bold text-white tabular-nums">
                    {formatValue(entry.result.value)}
                    <span className="ml-1 text-xs font-medium text-[#8B98A9]">
                      {entry.result.unit}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Shell>
  )
}

function PodiumCard({
  entry,
  place,
}: {
  entry: EventLeaderboard["users"][number]
  place: 0 | 1 | 2
}) {
  const metal = METAL[place]
  const isFirst = place === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: place * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`glass-solid flex flex-col items-center rounded-3xl px-3 text-center ${
        isFirst ? "py-8 ring-1 ring-[#FFC542]/40 sm:py-10" : "py-6 sm:py-7"
      }`}
    >
      <div className="relative">
        {isFirst && (
          <Crown className="absolute -top-6 left-1/2 h-5 w-5 -translate-x-1/2 text-[#FFC542]" />
        )}
        <div
          className={`rounded-full border-[3px] p-[3px] ${
            isFirst ? "h-20 w-20 sm:h-24 sm:w-24" : "h-14 w-14 sm:h-16 sm:w-16"
          }`}
          style={{ borderColor: metal }}
        >
          <Avatar entry={entry} />
        </div>
        <span
          className="absolute -bottom-2 left-1/2 flex h-6 min-w-6 -translate-x-1/2 items-center justify-center rounded-full px-1.5 font-display text-xs font-extrabold text-[#0B1220]"
          style={{ background: metal }}
          title={METAL_NAME[place]}
        >
          {entry.rank}
        </span>
      </div>

      <div className="mt-5 w-full min-w-0">
        <div className="truncate text-sm font-semibold text-white">
          {entry.user.name || entry.user.username}
        </div>
        <div className="truncate text-xs text-[#8B98A9]">
          @{entry.user.username}
        </div>
      </div>

      <div className={`mt-2 font-display font-bold tabular-nums ${isFirst ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"} text-white`}>
        {formatValue(entry.result.value)}
        <span className="ml-1 text-xs font-medium text-[#8B98A9]">
          {entry.result.unit}
        </span>
      </div>
    </motion.div>
  )
}

function Avatar({
  entry,
  small = false,
}: {
  entry: EventLeaderboard["users"][number]
  small?: boolean
}) {
  const size = small ? "h-9 w-9" : "h-full w-full"
  const initial = (entry.user.name || entry.user.username || "?")[0].toUpperCase()

  if (entry.user.profileImageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={entry.user.profileImageUrl}
        alt=""
        className={`${size} rounded-full object-cover`}
      />
    )
  }
  return (
    <span
      className={`${size} flex items-center justify-center rounded-full bg-[#FF2E6E]/15 font-display font-bold text-[#FF2E6E] ${
        small ? "text-sm" : "text-2xl"
      }`}
    >
      {initial}
    </span>
  )
}

function formatValue(v: number) {
  return v >= 1000 ? v.toLocaleString(undefined, { maximumFractionDigits: 1 }) : Number(v.toFixed(1)).toString()
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#0A0F17]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 60% at 50% -10%, rgba(255,46,110,0.12), transparent 60%), radial-gradient(80% 60% at 50% 110%, rgba(58,86,135,0.18), transparent 60%)",
        }}
      />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-2xl flex-col px-4 py-10 sm:px-6">
        <a href="/" className="mb-8 flex items-center gap-2.5">
          <Image
            src="/rtu-outline.png"
            alt="RunThatUp"
            width={24}
            height={26}
            className="object-contain"
          />
          <span className="font-display text-lg font-bold text-white">
            RunThatUp
          </span>
        </a>
        <main className="flex-1">{children}</main>
        <footer className="mt-14 border-t border-white/10 pt-8 text-center">
          <p className="text-sm text-[#8B98A9]">
            Compete in events like this one. Free on iOS and Android.
          </p>
          <StoreBadges className="mt-5 justify-center" />
        </footer>
      </div>
    </div>
  )
}

function LoadingRows() {
  return (
    <div className="space-y-3" aria-label="Loading leaderboard">
      <div className="mx-auto mb-10 h-10 w-56 animate-pulse rounded-full bg-white/5" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-16 animate-pulse rounded-2xl bg-white/5"
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
    </div>
  )
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5">
        <Trophy className="h-6 w-6 text-[#8B98A9]" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-bold text-white">{title}</h1>
      <p className="mt-3 max-w-sm leading-relaxed text-[#9AA6B8]">{body}</p>
    </div>
  )
}
