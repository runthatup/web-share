"use client"

import { useEffect, useRef } from "react"

// The pointer is the steering reticle — a small crimson core with a lagging
// ring. Fine pointers only; native cursor everywhere else. The ring swells
// over anything clickable so affordance is never lost.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    document.body.classList.add("cursor-none-scope")

    let x = -100, y = -100
    let rx = -100, ry = -100
    let hovering = false
    let down = false
    let visible = false
    let raf = 0

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      visible = true
      const t = e.target as HTMLElement | null
      hovering = !!t?.closest(
        "a, button, [role='button'], input, select, textarea, [data-hover]",
      )
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
        dot.current.style.opacity = "1"
      }
      if (ring.current) ring.current.style.opacity = "1"
    }
    const onDown = () => (down = true)
    const onUp = () => (down = false)
    const onLeave = () => {
      visible = false
      if (dot.current) dot.current.style.opacity = "0"
      if (ring.current) ring.current.style.opacity = "0"
    }

    const frame = () => {
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      const scale = (hovering ? 1.45 : 1) * (down ? 0.82 : 1)
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale})`
        ring.current.style.borderColor = hovering
          ? "rgba(255,46,110,0.9)"
          : "rgba(255,255,255,0.35)"
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    document.documentElement.addEventListener("mouseleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      document.body.classList.remove("cursor-none-scope")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.documentElement.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <>
      {/* core — sits exactly on the pointer */}
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 opacity-0 transition-opacity duration-200"
        style={{
          width: 7,
          height: 7,
          marginLeft: -3.5,
          marginTop: -3.5,
          borderRadius: "50%",
          background: "#FF2E6E",
          boxShadow: "0 0 12px rgba(255,46,110,0.9), 0 0 4px rgba(255,46,110,1)",
        }}
      />
      {/* trailing ring — the lag makes it feel alive */}
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 opacity-0 transition-opacity duration-200"
        style={{
          width: 34,
          height: 34,
          marginLeft: -17,
          marginTop: -17,
          borderRadius: "50%",
          border: "1.5px solid rgba(255,255,255,0.35)",
          transition: "border-color 0.2s, opacity 0.2s",
        }}
      />
    </>
  )
}
