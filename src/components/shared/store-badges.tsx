"use client"

import React from "react"
import config from "@/src/config"

function AppleGlyph() {
  return (
    <svg viewBox="0 0 384 512" className="h-7 w-7 shrink-0" fill="currentColor" aria-hidden>
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  )
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden>
      <path fill="#34A853" d="M3.6 1.8 13.7 12 3.6 22.2c-.4-.3-.6-.9-.6-1.5V3.3c0-.6.2-1.2.6-1.5z" />
      <path fill="#FBBC04" d="m17.4 8.3-3.7 3.7L3.6 1.8c.5-.3 1.2-.4 1.8-.1l12 6.6z" />
      <path fill="#EA4335" d="M3.6 22.2c.5.4 1.3.4 1.8.2l12-6.6-3.7-3.8L3.6 22.2z" />
      <path fill="#4285F4" d="m21.6 10.3-4.2-2.4-4.1 4.1 4.1 4.1 4.2-2.4c1.2-.7 1.2-2.7 0-3.4z" />
    </svg>
  )
}

interface StoreBadgeProps {
  store: "ios" | "android"
  className?: string
}

export function StoreBadge({ store, className = "" }: StoreBadgeProps) {
  const isIOS = store === "ios"
  const url = isIOS ? config.appStoreUrl : config.playStoreUrl

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isIOS ? "Download on the App Store" : "Get it on Google Play"}
      className={`group inline-flex items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3 text-white transition-colors duration-300 hover:border-white/30 hover:bg-white/[0.12] sm:justify-start ${className}`}
    >
      {isIOS ? <AppleGlyph /> : <PlayGlyph />}
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[11px] font-medium tracking-wide text-white/60">
          {isIOS ? "Download on the" : "Get it on"}
        </span>
        <span className="text-[15px] font-semibold">
          {isIOS ? "App Store" : "Google Play"}
        </span>
      </span>
    </a>
  )
}

export function StoreBadges({ className = "" }: { className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center ${className}`}>
      <StoreBadge store="ios" />
      <StoreBadge store="android" />
    </div>
  )
}
