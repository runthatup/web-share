"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react"
import { StoreBadges } from "@/src/components/shared/store-badges"
import { StaticMap } from "@/src/components/views/site/scene/static-map"
import type { GlobeEvent } from "@/src/components/views/site/live-feed"

export interface EventPreview extends Omit<GlobeEvent, "phase"> {
  phase: "live" | "upcoming" | "ended"
  description?: string | null
}

const PHASE_LABEL = {
  live: "Live now",
  upcoming: "Upcoming",
  ended: "Ended",
} as const

function when(e: EventPreview): string {
  const start = new Date(e.schedule.start)
  if (e.phase === "live") return "Happening now"
  if (e.phase === "ended")
    return `Ended ${start.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
  return start.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

// The real event behind a share link — title, place, status, headcount,
// straight from the public preview endpoint.
export function ShareEvent({ event }: { event: EventPreview }) {
  const reduced = useReducedMotion()
  const where = event.location.city || event.location.name || "Anywhere"

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0A0F17]">
      <div className="opacity-50">
        <StaticMap />
      </div>
      <div className="absolute inset-0 bg-[#0A0F17]/60" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full max-w-md flex-col items-center"
        >
          {/* the event card */}
          <div className="glass-solid w-full overflow-hidden rounded-3xl text-left">
            <div className="relative h-40 w-full bg-[#FF2E6E]/10">
              {event.eventImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.eventImageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Image
                    src="/rtu-outline.png"
                    alt=""
                    width={53}
                    height={56}
                    className="opacity-60"
                  />
                </div>
              )}
              <span
                className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                  event.phase === "live"
                    ? "bg-[#D61755] text-white"
                    : event.phase === "upcoming"
                      ? "bg-[#111925]/90 text-[#FFA113]"
                      : "bg-[#111925]/90 text-[#9AA6B8]"
                }`}
              >
                {event.phase === "live" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
                {PHASE_LABEL[event.phase]}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <h1 className="font-display text-2xl font-bold leading-tight tracking-[-0.015em] text-white [text-wrap:balance]">
                {event.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#9AA6B8]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#FF2E6E]" />
                  {where}
                </span>
                <span className="inline-flex items-center gap-1.5" suppressHydrationWarning>
                  <CalendarDays className="h-3.5 w-3.5 text-[#FF2E6E]" />
                  {when(event)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#FF2E6E]" />
                  {event.participantCount}{" "}
                  {event.phase === "live" ? "moving" : "joined"}
                </span>
              </div>
              {event.organizer.username && (
                <p className="mt-3 text-xs text-[#8B98A9]">
                  Hosted by @{event.organizer.username}
                </p>
              )}
            </div>
          </div>

          <a
            href={`com.runthatup://event/detail/${event.id}`}
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-[#FF2E6E] px-7 py-3.5 text-base font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-95"
          >
            Open in the app
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>

          <div className="mt-10 w-full max-w-xs border-t border-white/10 pt-8">
            <p className="text-sm text-[#8B98A9]">Don&apos;t have it yet?</p>
            <StoreBadges className="mt-4 justify-center" />
          </div>
        </motion.div>

        <div className="absolute bottom-6 flex items-center gap-5 text-xs text-[#8B98A9]">
          <a href="/privacy" className="transition-colors hover:text-white">
            Privacy Policy
          </a>
          <a href="/terms" className="transition-colors hover:text-white">
            Terms of Service
          </a>
        </div>
      </div>
    </main>
  )
}
