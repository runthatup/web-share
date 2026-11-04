"use client"

import { useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve, loopLength } from "./route"
import { sceneState } from "./sceneState"

const SPEED = 7.2 // same base pace as the runner
const CYAN = new THREE.Color("#8FD3FF")

const loopDist = (a: number, b: number) =>
  Math.abs(((a - b) % 1 + 1.5) % 1 - 0.5)

// The pace ghost — a pale light running the loop a touch faster than your
// base pace. It reads as another runner until you notice it's always just
// ahead. Catch it (you'll need a pad or held NOS) and it pulses, pays out a
// sip of meter, and pulls a little faster next time.
export function Ghost() {
  const group = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const speed = useRef((SPEED / loopLength) * 1.12) // t per second
  const pulse = useRef(0)
  const armed = useRef(true)
  const pos = useRef(new THREE.Vector3())

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    sceneState.ghostT = (sceneState.ghostT + speed.current * dt) % 1

    // caught it — pulse, pay the player, get harder to catch. Re-arms only
    // once you've fallen a clear stretch behind so it can't multi-trigger.
    const d = loopDist(sceneState.runnerT, sceneState.ghostT)
    if (armed.current && d < 0.005) {
      armed.current = false
      pulse.current = 1
      sceneState.sparkFlash = 1
      sceneState.boostMeter = Math.min(1, sceneState.boostMeter + 0.25)
      speed.current = Math.min(speed.current * 1.07, (SPEED / loopLength) * 1.9)
    } else if (d > 0.03) {
      armed.current = true
    }
    pulse.current = Math.max(0, pulse.current - dt * 2.2)

    routeCurve.getPointAt(sceneState.ghostT, pos.current)
    const g = group.current
    if (g) {
      g.position.set(pos.current.x, 0.5 + Math.abs(Math.sin(clock.getElapsedTime() * 8)) * 0.06, pos.current.z)
      g.scale.setScalar(1 + pulse.current * 0.9)
    }
    if (light.current) {
      light.current.intensity = 3.5 + Math.sin(clock.getElapsedTime() * 5) * 0.7 + pulse.current * 10
    }
  })

  return (
    <group ref={group}>
      {/* dimmer than you — it's a ghost, not a rival */}
      <mesh>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial
          color={CYAN}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} color={CYAN} intensity={3.5} distance={6} decay={2} />
    </group>
  )
}
