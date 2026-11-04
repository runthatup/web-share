"use client"

import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve, BOOST_PADS } from "./route"
import { sceneState } from "./sceneState"

const AMBER = new THREE.Color("#FFA113")

// Fractional distance between two curve params on a closed loop.
const loopDist = (a: number, b: number) =>
  Math.abs(((a - b) % 1 + 1.5) % 1 - 0.5)

// NOS pads — glowing amber rings flat on the route. Run over one (stay near
// the corridor's middle) to refill your boost meter and surge forward.
export function BoostPads() {
  const pads = useMemo(() => {
    const p = new THREE.Vector3()
    const tan = new THREE.Vector3()
    return BOOST_PADS.map((t) => {
      routeCurve.getPointAt(t, p)
      routeCurve.getTangentAt(t, tan)
      return { t, pos: p.clone(), yaw: Math.atan2(tan.x, tan.z) }
    })
  }, [])

  const rings = useRef<(THREE.Mesh | null)[]>([])
  const chevrons = useRef<(THREE.Group | null)[]>([])

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()

    pads.forEach((pad, i) => {
      // idle pulse — each pad breathes on its own phase
      const pulse = 0.65 + Math.sin(time * 2.4 + i * 2.1) * 0.35
      const ring = rings.current[i]
      if (ring) {
        const m = ring.material as THREE.MeshBasicMaterial
        m.opacity = 0.28 + pulse * 0.3
        const s = 1 + pulse * 0.08
        ring.scale.setScalar(s)
      }
      const ch = chevrons.current[i]
      if (ch) {
        ch.position.z = Math.sin(time * 2.4 + i * 2.1) * 0.22
      }

      // pickup — runner passes within a short window of the pad, near lane
      // center. Pads re-arm once you've moved ~5% of the loop past them.
      const d = loopDist(sceneState.runnerT, pad.t)
      if (d < 0.008 && Math.abs(sceneState.steerCur) < 0.72) {
        if (sceneState.padHit !== i) {
          sceneState.padHit = i
          sceneState.boostMeter = 1
          sceneState.boost = Math.max(sceneState.boost, 0.9)
          sceneState.sparkFlash = 1
        }
      } else if (d > 0.05 && sceneState.padHit === i) {
        sceneState.padHit = -1
      }
    })
  })

  return (
    <group>
      {pads.map((pad, i) => (
        <group key={i} position={pad.pos} rotation-y={pad.yaw}>
          {/* outer ring */}
          <mesh
            ref={(el) => {
              rings.current[i] = el
            }}
            rotation-x={-Math.PI / 2}
            position-y={0.06}
          >
            <ringGeometry args={[0.62, 0.85, 28]} />
            <meshBasicMaterial
              color={AMBER}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
          {/* faint core disc */}
          <mesh rotation-x={-Math.PI / 2} position-y={0.045}>
            <circleGeometry args={[0.5, 24]} />
            <meshBasicMaterial
              color={AMBER}
              transparent
              opacity={0.12}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          {/* chevrons pointing along the route */}
          <group
            ref={(el) => {
              chevrons.current[i] = el
            }}
          >
            {[-0.32, 0, 0.32].map((z, k) => (
              <mesh key={k} position={[0, 0.09, z]} rotation-x={-Math.PI / 2}>
                <shapeGeometry
                  args={[
                    (() => {
                      const s = new THREE.Shape()
                      s.moveTo(-0.22, 0.14)
                      s.lineTo(0, -0.1)
                      s.lineTo(0.22, 0.14)
                      s.lineTo(0.22, 0)
                      s.lineTo(0, -0.24)
                      s.lineTo(-0.22, 0)
                      s.closePath()
                      return s
                    })(),
                  ]}
                />
                <meshBasicMaterial
                  color={AMBER}
                  transparent
                  opacity={0.75 - k * 0.22}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  )
}
