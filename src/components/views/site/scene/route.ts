import * as THREE from "three"

// The shared route — a closed winding loop through the night city so the
// runner never "finishes". The ribbon, the player, and the event packs all
// hang off this one curve.
export const routeCurve = (() => {
  const pts: THREE.Vector3[] = []
  const n = 20
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    // elongated, gently deformed loop — reads as a real running route
    const r = 21 + Math.sin(a * 3 + 1.2) * 4.5 + Math.sin(a * 5) * 1.6
    const x = Math.cos(a) * r * 1.28
    const z = Math.sin(a) * r
    pts.push(new THREE.Vector3(x, 0.14, z))
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.6)
})()

// Boost pads on the loop — steer through one to refill NOS and surge.
// Curve params, spread so a lap offers three chances.
export const BOOST_PADS = [0.16, 0.48, 0.81]

// Corridor half-width — how far the runner may stray off the route line.
export const LANE = 2.1

export const loopLength = routeCurve.getLength()

// Deterministic hash — event ids seed lanes/offsets/speeds stably.
export function hashSeed(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

// A parallel lane beside the main route — each live event pack runs its own.
// side: -1 inner, +1 outer. width: how far from the corridor.
export function laneCurve(side: 1 | -1, width: number, samples = 48): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = []
  const p = new THREE.Vector3()
  const tan = new THREE.Vector3()
  for (let i = 0; i < samples; i++) {
    const t = i / samples
    routeCurve.getPointAt(t, p)
    routeCurve.getTangentAt(t, tan)
    // perpendicular in the XZ plane
    const nx = -tan.z
    const nz = tan.x
    pts.push(new THREE.Vector3(p.x + nx * side * width, 0.14, p.z + nz * side * width))
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.6)
}
