"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Crown, Trophy } from "lucide-react"
import { subscribeGlobeEvents, type GlobeEvent } from "./live-feed"

const METAL = ["#FFC542", "#C9D1DC", "#D08A4E"]

interface Row {
  rank: number
  user: { id: string; username: string; name: string; profileImageUrl: string | null }
  result: { value: number; unit: string }
}

interface Board {
  event: { id: string; title?: string; type: string }
  users: Row[]
}

// The leaderboard of the busiest live event right now — real standings,
// re-polled every 8s, rows re-rank with layout animation.
export function LiveLeaderboard() {
  const [events, setEvents] = useState<GlobeEvent[]>([])
  const [board, setBoard] = useState<Board | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => subscribeGlobeEvents(setEvents), [])

  const topLive = events
    .filter((e) => e.phase === "live")
    .sort((a, b) => b.participantCount - a.participantCount)[0]

  useEffect(() => {
    if (!topLive) return
    let cancelled = false
    const load = () =>
      fetch(`/api/leaderboard/${topLive.id}?limit=6`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => !cancelled && (setBoard(d), setFailed(false)))
        .catch(() => !cancelled && setFailed(true))
    load()
    const id = setInterval(load, 8000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topLive?.id])

  return (
    <div className="glass-solid flex h-full flex-col rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA6B8]">
            <span className="relative flex h-2 w-2">
              <span className="absolute h-full w-full animate-ping rounded-full bg-[#FF2E6E] opacity-60" />
              <span className="h-2 w-2 rounded-full bg-[#FF2E6E]" />
            </span>
            Live leaderboard
          </div>
          <h3 className="mt-2 truncate font-display text-xl font-semibold text-white">
            {topLive?.title ?? "No event live right now"}
          </h3>
        </div>
        <Trophy className="h-5 w-5 shrink-0 text-[#FFC542]" />
      </div>

      {!topLive || failed || (board && board.users.length === 0) ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <p className="max-w-56 text-sm leading-relaxed text-[#9AA6B8]">
            {topLive
              ? "Standings appear here the moment results start coming in."
              : "The next event lights this board up. Check back when one starts."}
          </p>
        </div>
      ) : !board ? (
        <div className="flex-1 space-y-2" aria-label="Loading leaderboard">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-11 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="flex-1 space-y-2">
          <AnimatePresence initial={false}>
            {board.users.map((u) => (
              <motion.div
                layout
                key={u.user.id || u.user.username}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5"
                style={{
                  background:
                    u.rank <= 3 ? "rgba(255,255,255,0.05)" : "transparent",
                }}
              >
                <span
                  className="w-6 shrink-0 text-center font-display text-sm font-bold tabular-nums"
                  style={{ color: u.rank <= 3 ? METAL[u.rank - 1] : "#7D899B" }}
                >
                  {u.rank}
                </span>
                {u.rank === 1 && <Crown className="-ml-1 h-3.5 w-3.5 shrink-0 text-[#FFC542]" />}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                  {u.user.name || u.user.username}
                </span>
                <span className="shrink-0 font-display text-base font-bold text-white tabular-nums">
                  {u.result.value >= 100
                    ? Math.round(u.result.value).toLocaleString()
                    : u.result.value.toFixed(1)}
                  <span className="ml-1 text-[10px] font-medium text-[#7D899B]">
                    {u.result.unit}
                  </span>
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
