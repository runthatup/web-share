import type { GlobeEvent } from "../live-feed"

// Shared mutable scene state — written by the page (scroll/pointer/keys/feed),
// read by the render loop each frame. Kept outside React so the canvas never
// re-renders.
export const sceneState = {
  scroll: 0, // 0..1 across the whole landing scroll
  pointerX: 0, // -1..1 — pointer parallax + steering intent
  pointerY: 0, // -1..1
  steer: 0, // -1..1 target lane offset (pointer/keys/touch)
  steerCur: 0, // lerped steer actually applied this frame
  runnerT: 0.05, // runner's position on the route loop, 0..1
  events: [] as GlobeEvent[], // real live/upcoming events → packs
  speedMul: 1, // pace multiplier (boost applies on top of base pace)
  boost: 0, // current surge level 0..1, eased in runner.tsx
  boostMeter: 1, // NOS charge 0..1 — drains while held, pads refill
  boostKey: false, // shift held (Landing sets this)
  padHit: -1, // last boost pad index triggered this lap
  sparks: 0, // light motes collected so far
  laps: 0, // completed loops — each one refunds a chunk of meter
  ghostT: 0.09, // pace ghost's position on the loop, 0..1
  sparkFlash: 0, // 1→0 decay on pickups — the runner flares briefly
}
