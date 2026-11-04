"use client"

import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve, LANE } from "./route"
import { sceneState } from "./sceneState"

const GOLD = new THREE.Color("#FFC542")
const RESPAWN_S = 25
const GRAB_T = 0.006 // along-route window, in curve params
const GRAB_LANE = 0.34 // steer tolerance around the mote's lane

// Curve params + lateral offsets (steer units) — alternating sides so you
// actually weave to collect them. Kept clear of the three boost pads.
const MOTES: [number, number][] = [
  [0.05, -0.5], [0.11, 0.45], [0.22, -0.35], [0.28, 0.5], [0.34, -0.5],
  [0.4, 0.35], [0.45, -0.45], [0.55, 0.5], [0.61, -0.35], [0.67, 0.45],
  [0.72, -0.5], [0.78, 0.4], [0.87, -0.45], [0.94, 0.5],
]

const loopDist = (a: number, b: number) =>
  Math.abs(((a - b) % 1 + 1.5) % 1 - 0.5)

// Light motes — the other pickup. Steer through one to bank it: +1 spark and
// a sip of meter. They bob just above the route and respawn after a while.
export function Sparks() {
  const sparks = useMemo(() => {
    const p = new THREE.Vector3()
    const tan = new THREE.Vector3()
    return MOTES.map(([t, lane]) => {
      routeCurve.getPointAt(t, p)
      routeCurve.getTangentAt(t, tan)
      return {
        t,
        lane,
        pos: new THREE.Vector3(
          p.x - tan.z * lane * LANE,
          0.55,
          p.z + tan.x * lane * LANE,
        ),
        taken: false,
        pop: 0, // collect animation, decays from 1
        respawnAt: 0,
      }
    })
  }, [])

  const groups = useRef<(THREE.Group | null)[]>([])

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()

    sparks.forEach((s, i) => {
      const g = groups.current[i]
      if (!g) return

      if (s.taken) {
        if (time >= s.respawnAt) {
          s.taken = false
          s.pop = 0
        }
      } else {
        const d = loopDist(sceneState.runnerT, s.t)
        if (d < GRAB_T && Math.abs(sceneState.steerCur - s.lane) < GRAB_LANE) {
          s.taken = true
          s.pop = 1
          s.respawnAt = time + RESPAWN_S
          sceneState.sparks += 1
          sceneState.sparkFlash = 1
          sceneState.boostMeter = Math.min(1, sceneState.boostMeter + 0.08)
        }
      }

      s.pop = Math.max(0, s.pop - 0.045)
      const idle = 1 + Math.sin(time * 3 + i * 1.7) * 0.12
      // collected → burst out then vanish; alive → gentle breathing
      const scale = s.taken ? 0.15 + s.pop * 1.7 : idle
      g.scale.setScalar(scale)
      g.visible = !s.taken || s.pop > 0
      g.position.y = s.pos.y + Math.sin(time * 2.2 + i * 2.3) * 0.09
    })
  })

  return (
    <group>
      {sparks.map((s, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el
          }}
          position={[s.pos.x, s.pos.y, s.pos.z]}
        >
          {/* mote core */}
          <mesh>
            <sphereGeometry args={[0.13, 12, 12]} />
            <meshBasicMaterial color={GOLD} toneMapped={false} />
          </mesh>
          {/* tiny halo so bloom picks it up */}
          <mesh>
            <sphereGeometry args={[0.26, 12, 12]} />
            <meshBasicMaterial
              color={GOLD}
              transparent
              opacity={0.16}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
