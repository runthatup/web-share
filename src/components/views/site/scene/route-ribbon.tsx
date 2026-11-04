"use client"

import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve } from "./route"

const CRIMSON = new THREE.Color("#FF2E6E")

// Your route — a closed glowing loop through the city. The runner entity
// (runner.tsx) is what moves on it; this is just the corridor it lights.
export function RouteRibbon() {
  const tubeGeo = useMemo(() => {
    return new THREE.TubeGeometry(routeCurve, 260, 0.11, 8, true)
  }, [])

  const glowGeo = useMemo(() => {
    return new THREE.TubeGeometry(routeCurve, 200, 0.5, 8, true)
  }, [])

  const matRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(({ clock }) => {
    // the route breathes — a slow emissive pulse down the line
    if (matRef.current) {
      matRef.current.opacity = 0.8 + Math.sin(clock.getElapsedTime() * 1.1) * 0.18
    }
  })

  return (
    <group>
      {/* ground-level soft halo under the line */}
      <mesh geometry={glowGeo}>
        <meshBasicMaterial
          color={CRIMSON}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* the route itself */}
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial ref={matRef} color={CRIMSON} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
