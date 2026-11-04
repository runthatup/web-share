"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Footprints, Radio, Sparkle, Zap } from "lucide-react"
import { subscribeGlobeEvents, type GlobeEvent } from "./live-feed"
import { sceneState } from "./scene/sceneState"

// Session "distance" is honest derived math: seconds on this page × a
// stated 5:12/km pace.
const KM_PER_SEC = 0.00312 // 5:12/km pace

function EventLine({ e }: { e: GlobeEvent }) {
  const where = e.location.city || e.location.name || ""
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          e.phase === "live" ? "bg-[#FF2E6E]" : "bg-[#FFA113]"
        }`}
      />
      <span className="max-w-28 truncate font-semibold text-white sm:max-w-44">{e.title}</span>
      <span className="min-w-0 truncate text-[#9AA6B8]">
        {where}
        {where && " · "}
        {e.phase === "live" ? `${e.participantCount} moving` : "starting soon"}
      </span>
    </span>
  )
}

// Street-level HUD — your session stats on the left, the live event ticker
// cycling real events on the right. Fades out as the camera cranes up.
export function Hud() {
  const [events, setEvents] = useState<GlobeEvent[]>([])
  const [tick, setTick] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [boost, setBoost] = useState(0)
  const [meter, setMeter] = useState(1)
  const [sparks, setSparks] = useState(0)
  const [laps, setLaps] = useState(0)

  useEffect(() => subscribeGlobeEvents(setEvents), [])

  // session clock
  useEffect(() => {
    const t0 = Date.now()
    const id = setInterval(() => setElapsed((Date.now() - t0) / 1000), 1000)
    return () => clearInterval(id)
  }, [])

  // ticker rotation
  const shown = events.filter((e) => e.phase === "live").concat(events.filter((e) => e.phase === "upcoming"))
  useEffect(() => {
    if (shown.length < 2) return
    const id = setInterval(() => setTick((t) => t + 1), 4500)
    return () => clearInterval(id)
  }, [shown.length])

  // fade once the camera cranes up; poll NOS state in the same tick
  useEffect(() => {
    const id = setInterval(() => {
      setHidden(sceneState.scroll > 0.1)
      setBoost(sceneState.boost)
      setMeter(sceneState.boostMeter)
      setSparks(sceneState.sparks)
      setLaps(sceneState.laps)
    }, 200)
    return () => clearInterval(id)
  }, [])

  const km = elapsed * KM_PER_SEC
  const steps = Math.round(elapsed * 2.9) // ~2.9 steps/sec running cadence
  const e = shown.length ? shown[tick % shown.length] : null

  return (
    <motion.div
      animate={{ opacity: hidden ? 0 : 1, y: hidden ? 10 : 0 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center px-4"
      aria-hidden={hidden}
    >
      <div className="glass flex max-w-full items-center gap-4 overflow-hidden rounded-full py-2 pl-4 pr-5 text-xs sm:gap-6 sm:text-sm">
        {/* you */}
        <span className="inline-flex shrink-0 items-center gap-2">
          <Footprints className="h-3.5 w-3.5 text-[#FF2E6E]" />
          <span className="font-display font-bold text-white tabular-nums">
            {km.toFixed(2)} <span className="text-[11px] font-medium text-[#8B98A9]">km</span>
          </span>
          <span className="hidden text-[#8B98A9] sm:inline">
            {steps.toLocaleString()} steps{laps > 0 && ` · Lap ${laps}`}
          </span>
          {/* sparks banked — appears once you've grabbed one */}
          {sparks > 0 && (
            <span className="inline-flex items-center gap-1" title="Sparks collected">
              <Sparkle className="h-3 w-3 text-[#FFC542]" />
              <span className="font-semibold text-[#FFC542] tabular-nums">{sparks}</span>
            </span>
          )}
          {/* NOS meter — amber when charged, flares while burning */}
          <span className="hidden items-center gap-1.5 sm:inline-flex" title="Hold shift to boost">
            <Zap
              className={`h-3.5 w-3.5 transition-colors duration-200 ${
                boost > 0.05 ? "text-[#FFA113]" : "text-[#8B98A9]"
              }`}
            />
            <span className="h-1 w-8 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-[#FFA113] transition-[width] duration-300 ease-out"
                style={{ width: `${Math.round(meter * 100)}%` }}
              />
            </span>
          </span>
        </span>

        <span className="h-4 w-px bg-white/10" />

        {/* live ticker */}
        <span className="inline-flex min-w-0 items-center gap-2">
          <Radio className="h-3.5 w-3.5 shrink-0 text-[#FF2E6E]" />
          <AnimatePresence mode="wait">
            {e ? (
              <motion.span
                key={e.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="min-w-0"
              >
                <EventLine e={e} />
              </motion.span>
            ) : (
              <motion.span
                key="quiet"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[#9AA6B8]"
              >
                Quiet right now. Live events appear here.
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
    </motion.div>
  )
}
