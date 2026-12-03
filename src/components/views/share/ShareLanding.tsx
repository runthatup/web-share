"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { StoreBadges } from "@/src/components/shared/store-badges"
import { StaticMap } from "@/src/components/views/site/scene/static-map"

const SCHEME = "com.runthatup"

// Translate the web path into the app's deep-link scheme.
// share.runthatup.com/event/{id} → com.runthatup://event/detail/{id}
// share.runthatup.com/livestream/{id} → com.runthatup://livestream/{id}
function deepLinkFor(pathname: string): string {
  const event = pathname.match(/\/event\/([^/?]+)/)
  if (event) return `${SCHEME}://event/detail/${event[1]}`
  const stream = pathname.match(/\/livestream\/([^/?]+)/)
  if (stream) return `${SCHEME}://livestream/${stream[1]}`
  return `${SCHEME}://`
}

export function ShareLanding() {
  const reduced = useReducedMotion()
  const [deepLink, setDeepLink] = useState(`${SCHEME}://`)

  useEffect(() => {
    setDeepLink(deepLinkFor(window.location.pathname))
  }, [])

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
          className="flex flex-col items-center"
        >
          <Image
            src="/rtu-outline.png"
            alt="RunThatUp"
            width={68}
            height={72}
            className="object-contain"
            priority
          />

          <h1 className="mt-8 max-w-md font-display text-4xl font-bold leading-[1.02] tracking-[-0.025em] text-white sm:text-5xl [text-wrap:balance]">
            You&apos;ve been invited to move together.
          </h1>

          <p className="mt-5 max-w-sm text-lg leading-relaxed text-[#9AA6B8]">
            Open this link in RunThatUp. The app picks up right where the link
            left off.
          </p>

          <a
            href={deepLink}
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-[#FF2E6E] px-7 py-3.5 text-base font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-95"
          >
            Open in the app
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>

          <div className="mt-12 w-full max-w-xs border-t border-white/10 pt-8">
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
