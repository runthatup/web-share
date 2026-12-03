"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
  useSpring,
} from "framer-motion"
import { ReactLenis } from "lenis/react"
import {
  Activity,
  Gamepad2,
  MapPin,
  MessagesSquare,
  Trophy,
  Undo2,
} from "lucide-react"
import config from "@/src/config"
import { StoreBadges } from "@/src/components/shared/store-badges"
import { StaticMap } from "./scene/static-map"
import { sceneState } from "./scene/sceneState"
import { Hud } from "./hud"
import { Cursor } from "./cursor"
import { subscribeGlobeEvents } from "./live-feed"
import { LiveLeaderboard } from "./live-leaderboard"
import { LiveStats } from "./live-stats"
import { HappeningNow } from "./happening-now"

const NightMap = dynamic(
  () => import("./scene/night-map").then((m) => m.NightMap),
  { ssr: false },
)

function canWebGL() {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12%" }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function Landing() {
  const reduced = useReducedMotion()
  const [webgl, setWebgl] = useState(false)
  const [coarse, setCoarse] = useState(false)
  const [tilt, setTilt] = useState<"off" | "on" | "needsPerm" | "unavailable">("off")
  const [playing, setPlaying] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const { scrollYProgress } = useScroll()
  const railProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })

  useEffect(() => {
    setWebgl(canWebGL())
    const isCoarse = window.matchMedia("(pointer: coarse)").matches
    setCoarse(isCoarse)

    // tilt-to-steer — the phone is the controller. iOS needs a user-gesture
    // permission prompt (needsPerm → tappable chip in the hero); elsewhere
    // the listener can attach right away.
    if (!isCoarse || typeof DeviceOrientationEvent === "undefined") return
    const doe = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>
    }
    if (typeof doe.requestPermission === "function") {
      setTilt("needsPerm")
      return
    }
    attachTilt()
  }, [])

  // gamma = left/right tilt → steer -1..1, ±28° full lock, ±2.5° dead zone.
  // Guarded so a double-tap can't stack listeners; removed on unmount.
  const tiltHandler = useRef<((e: DeviceOrientationEvent) => void) | null>(null)
  const attachTilt = () => {
    if (tiltHandler.current) return
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || sceneState.scroll >= 0.1) return
      const g = Math.max(-28, Math.min(28, e.gamma))
      sceneState.steer = Math.abs(g) < 2.5 ? 0 : g / 28
    }
    tiltHandler.current = onTilt
    window.addEventListener("deviceorientation", onTilt)
    setTilt("on")
  }
  useEffect(
    () => () => {
      if (tiltHandler.current)
        window.removeEventListener("deviceorientation", tiltHandler.current)
    },
    [],
  )

  const requestTilt = async () => {
    try {
      const doe = DeviceOrientationEvent as unknown as {
        requestPermission: () => Promise<string>
      }
      const res = await doe.requestPermission()
      if (res === "granted") attachTilt()
      else setTilt("unavailable")
    } catch {
      setTilt("unavailable")
    }
  }

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    sceneState.scroll = v
    // once the camera cranes away, hands off — the runner recentres itself
    if (v >= 0.1) {
      sceneState.steer = 0
      setPlaying(false) // scrolled past the hero — restore the overlay
    }
  })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
      // cursor steers you inside the corridor while you're in the hero
      if (sceneState.scroll < 0.1) sceneState.steer = sceneState.pointerX
    }
    const onDown = (e: PointerEvent) => {
      // first touch should steer immediately, not only once you drag
      if (e.pointerType === "touch" && sceneState.scroll < 0.1)
        sceneState.steer = (e.clientX / window.innerWidth) * 2 - 1
    }
    const onUp = (e: PointerEvent) => {
      // lifting a finger recentres; a mouse keeps its pointer position
      if (e.pointerType === "touch") sceneState.steer = 0
    }
    const onKey = (e: KeyboardEvent) => {
      const down = e.type === "keydown"
      if (e.key === "Shift") {
        sceneState.boostKey = down
        return
      }
      if (e.key === "ArrowLeft" || e.key === "a")
        sceneState.steer = down ? -0.85 : sceneState.pointerX
      if (e.key === "ArrowRight" || e.key === "d")
        sceneState.steer = down ? 0.85 : sceneState.pointerX
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", onKey)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", onKey)
    }
  }, [])

  // real live events → packs in the scene + the ticker/HUD
  useEffect(() => subscribeGlobeEvents(() => {}), [])

  const show3D = webgl && !reduced

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: 0.09, wheelMultiplier: 0.95 }}>
      {/* ——— scene layer ——— */}
      <div className="fixed inset-0 z-0">
        <StaticMap />
        {show3D && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: sceneReady ? 1 : 0 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            <NightMap onCreated={() => setSceneReady(true)} />
          </motion.div>
        )}
      </div>

      {/* scroll progress rail */}
      <div className="fixed right-5 top-1/2 z-20 hidden h-44 w-px -translate-y-1/2 bg-white/10 md:block">
        <motion.div
          className="h-full w-px origin-top bg-[#FF2E6E]"
          style={{ scaleY: railProgress }}
        />
      </div>

      {/* your run, as a HUD */}
      {show3D && <Hud />}

      {/* playing fullscreen — the way back */}
      <AnimatePresence>
        {playing && (
          <motion.button
            type="button"
            key="restore-ui"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            onClick={() => setPlaying(false)}
            className="glass fixed right-4 top-4 z-30 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white"
          >
            <Undo2 className="h-3.5 w-3.5 text-[#FF2E6E]" />
            Show intro
          </motion.button>
        )}
      </AnimatePresence>

      {/* reticle cursor — the pointer steers you, so it should look the part */}
      {!reduced && <Cursor />}

      {/* ——— header ——— */}
      <header
        className={`fixed inset-x-0 top-0 z-20 transition-all duration-500 ${
          playing ? "pointer-events-none invisible -translate-y-4 opacity-0" : ""
        }`}
        aria-hidden={playing}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0F17]/90 via-[#0A0F17]/50 to-transparent" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <a href="/" className="flex items-center gap-2.5">
            <Image
              src="/rtu-outline.png"
              alt="RunThatUp"
              width={28}
              height={30}
              className="object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              RunThatUp
            </span>
          </a>
          <a
            href="#download"
            className="rounded-full bg-[#D61755] px-4 py-2 text-sm font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-95"
          >
            Get the app
          </a>
        </div>
      </header>

      <main className="relative z-10">
        {/* ——— hero ——— */}
        <section className="relative flex min-h-[100svh] items-center">
          {/* mobile scrim — keeps CTAs legible while the scene stays forward */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#0A0F17]/95 via-[#0A0F17]/50 to-transparent sm:hidden" />
          <div className="relative mx-auto w-full max-w-6xl px-5 md:px-8">
            <div
              className={`max-w-2xl transition-all duration-500 ${
                playing
                  ? "pointer-events-none invisible -translate-y-4 opacity-0"
                  : ""
              }`}
              aria-hidden={playing}
            >
              <motion.h1
                initial={{ opacity: 0, y: 34 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15, ease: EASE_OUT }}
                className="font-display text-[clamp(3.1rem,9vw,5.9rem)] font-bold leading-[0.95] tracking-[-0.03em] text-white [text-wrap:balance]"
              >
                Run on
                <br />
                <span className="text-[#FF2E6E]">your time.</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.35, ease: EASE_OUT }}
                className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-[#9AA6B8] md:text-xl"
              >
                The social fitness app that turns steps, distance, and calories
                into shared events. Every event is a live leaderboard.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.55, ease: EASE_OUT }}
                className="mt-9"
              >
                <StoreBadges />
                <p className="mt-4 text-sm text-[#8B98A9]">
                  Free on iOS and Android.
                </p>
                {coarse && show3D && (
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    aria-expanded={!playing}
                    className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.12]"
                  >
                    <Gamepad2 className="h-3.5 w-3.5 text-[#FF2E6E]" />
                    Hide text to play
                  </button>
                )}
                {show3D &&
                  (tilt === "needsPerm" ? (
                    <button
                      type="button"
                      onClick={requestTilt}
                      className="mt-3 flex items-center gap-2 rounded-full border border-[#FF2E6E]/40 bg-[#FF2E6E]/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#FF2E6E]/20"
                    >
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF2E6E]" />
                      Enable tilt steering
                    </button>
                  ) : (
                    <p className="mt-3 flex items-center gap-2 text-xs text-[#8B98A9]">
                      <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF2E6E]" />
                      {coarse
                        ? tilt === "on"
                          ? "That's you on the route. Tilt to steer. Swipe for more."
                          : "That's you on the route. Drag to steer. Swipe for more."
                        : "That's you on the route. Move your cursor to steer, hold shift for a boost."}
                    </p>
                  ))}
              </motion.div>
            </div>
          </div>

          {/* scroll cue — desktop only, the mobile hint line carries it */}
          {!coarse && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: playing ? 0 : 1 }}
              transition={
                playing
                  ? { duration: 0.3 }
                  : { delay: 1.6, duration: 1 }
              }
              className="absolute bottom-20 left-1/2 -translate-x-1/2 text-center sm:bottom-8"
              aria-hidden
            >
              <p className="mb-3 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.2em] text-[#8B98A9]">
                Scroll to see who&apos;s moving
              </p>
              <div className="mx-auto flex h-12 w-px flex-col overflow-hidden">
                <motion.span
                  className="h-6 w-px bg-[#FF2E6E]"
                  animate={{ y: [-24, 48] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          )}
        </section>

        {/* ——— how it works ——— */}
        <section className="relative flex min-h-[100svh] items-center py-24">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <div className="ml-auto max-w-xl">
              <Reveal>
                <h2 className="font-display text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-white [text-wrap:balance]">
                  One event. One metric. Everyone moving.
                </h2>
              </Reveal>

              <div className="mt-14 space-y-10">
                {[
                  {
                    title: "Host or join",
                    body: "Anyone can create an event, free or paid. Everyone in it shares one finish line.",
                  },
                  {
                    title: "Move on one metric",
                    body: "Steps, distance, or calories. Each event picks one, and Apple Health or Health Connect does the counting. You just move.",
                  },
                  {
                    title: "Climb the leaderboard",
                    body: "Rankings update live while the event runs. When it ends, the podium is the record.",
                  },
                ].map((step, i) => (
                  <Reveal key={step.title} delay={i * 0.08}>
                    <div className="relative border-l border-white/10 pl-7">
                      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#FF2E6E] shadow-[0_0_14px_rgba(255,46,110,0.8)]" />
                      <h3 className="font-display text-xl font-semibold text-white md:text-2xl">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-md text-pretty text-base leading-relaxed text-[#9AA6B8]">
                        {step.body}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ——— the live product ——— */}
        <section className="relative flex min-h-[100svh] items-center py-24">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <Reveal>
              <h2 className="max-w-2xl font-display text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-white [text-wrap:balance]">
                This map is live. So is everything on it.
              </h2>
            </Reveal>

            <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-5">
              <Reveal className="md:col-span-2" delay={0.05}>
                <LiveLeaderboard />
              </Reveal>
              <Reveal className="md:col-span-3" delay={0.12}>
                <LiveStats />
              </Reveal>
            </div>

            {/* real events — a full-bleed rail under the panels */}
            <Reveal className="mt-4" delay={0.18}>
              <HappeningNow />
            </Reveal>

            {/* feature copy — compact rows, not cards */}
            <div className="mt-16 grid gap-x-14 gap-y-9 md:grid-cols-2">
              {[
                {
                  icon: Activity,
                  title: "Your friends, moving",
                  body: "Pulse is the feed of what your people actually did today: workouts, streaks, results. Send a cheer. No noise, no comments.",
                },
                {
                  icon: MessagesSquare,
                  title: "Chat & live streams",
                  body: "Every event has its own group chat. Hosts can go live for the people in it.",
                },
                {
                  icon: Trophy,
                  title: "Free or paid events",
                  body: "Host casual runs or put a prize on the line. Entry and payouts handled in-app.",
                },
                {
                  icon: MapPin,
                  title: "Events near you",
                  body: "See what's starting around you by distance. Location shows events, never other people.",
                },
              ].map((f, i) => (
                <Reveal key={f.title} delay={i * 0.06}>
                  <div className="relative border-l border-white/10 pl-7">
                    <span className="absolute -left-[5px] top-1.5 flex h-2.5 w-2.5 items-center justify-center">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF2E6E] shadow-[0_0_14px_rgba(255,46,110,0.8)]" />
                    </span>
                    <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-white">
                      <f.icon className="h-[18px] w-[18px] text-[#FF2E6E]" />
                      {f.title}
                    </h3>
                    <p className="mt-2 max-w-md text-pretty leading-relaxed text-[#9AA6B8]">
                      {f.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ——— download ——— */}
        <section
          id="download"
          className="relative flex min-h-[85svh] items-center py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 text-center md:px-8">
            <Reveal>
              <h2 className="mx-auto max-w-3xl font-display text-[clamp(2.4rem,7vw,4.8rem)] font-bold leading-[0.98] tracking-[-0.03em] text-white [text-wrap:balance]">
                Ready when you are.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mx-auto mt-5 max-w-md text-pretty text-lg leading-relaxed text-[#9AA6B8]">
                Join an event tonight. Someone on the leaderboard is already
                ahead of you.
              </p>
            </Reveal>
            <Reveal delay={0.22}>
              <StoreBadges className="mt-10 justify-center" />
            </Reveal>
          </div>
        </section>

        {/* ——— footer ——— */}
        <footer className="relative bg-[#0A0F17]/85 backdrop-blur-md">
          {/* hairline — crimson at center, fading to the edges */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,46,110,0.55) 35%, rgba(255,46,110,0.55) 65%, transparent)",
            }}
          />
          <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 md:px-8">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
              <a href="/" className="flex items-center gap-2.5">
                <Image
                  src="/rtu-outline.png"
                  alt=""
                  width={26}
                  height={28}
                  className="object-contain"
                />
                <div>
                  <div className="font-display text-lg font-bold leading-tight text-white">
                    RunThatUp
                  </div>
                  <div className="text-xs text-[#8B98A9]">
                    Move together on your own time.
                  </div>
                </div>
              </a>

              <nav
                aria-label="Footer"
                className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm"
              >
                <a
                  href="/privacy"
                  className="text-[#9AA6B8] transition-colors hover:text-white"
                >
                  Privacy Policy
                </a>
                <a
                  href="/terms"
                  className="text-[#9AA6B8] transition-colors hover:text-white"
                >
                  Terms of Service
                </a>
                <a
                  href={config.appStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9AA6B8] transition-colors hover:text-white"
                >
                  App Store
                </a>
                <a
                  href={config.playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#9AA6B8] transition-colors hover:text-white"
                >
                  Google Play
                </a>
              </nav>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#8B98A9] sm:flex-row sm:items-center sm:justify-between">
              <span suppressHydrationWarning>
                © {new Date().getFullYear()} RunThatUp
              </span>
              <span>Free on iOS and Android.</span>
            </div>
          </div>
        </footer>
      </main>
      </ReactLenis>
    </MotionConfig>
  )
}
