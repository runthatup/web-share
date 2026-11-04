"use client"

import { useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve } from "./route"

// Deterministic pseudo-random so layout stays stable across renders
const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

const RADIUS = 40
const CORRIDOR = 7 // street width carved around the route + pack lanes

// A low-rise nocturnal "city" of instanced blocks — sparse lit windows and
// lamp posts along the route give it street-level life for the chase camera.
export function Terrain({ count = 900 }: { count?: number }) {
  const blocks = useRef<THREE.InstancedMesh>(null)
  const windows = useRef<THREE.InstancedMesh>(null)
  const lamps = useRef<THREE.InstancedMesh>(null)
  const poles = useRef<THREE.InstancedMesh>(null)

  // dense route samples for corridor carving — every building tests min
  // distance to the loop, which also clears the pack lanes beside it
  const routePts = useMemo(() => {
    const pts: number[] = []
    for (let i = 0; i < 240; i++) {
      const p = routeCurve.getPointAt(i / 240)
      pts.push(p.x, p.z)
    }
    return pts
  }, [])

  const nearRoute = useMemo(() => {
    return (x: number, z: number) => {
      for (let i = 0; i < routePts.length; i += 2) {
        const dx = x - routePts[i]
        const dz = z - routePts[i + 1]
        if (dx * dx + dz * dz < CORRIDOR * CORRIDOR) return true
      }
      return false
    }
  }, [routePts])

  const layout = useMemo(() => {
    const bm: number[] = []
    const bc: number[] = []
    const wm: number[] = []
    const wc: number[] = []
    const mat = new THREE.Matrix4()
    const pos = new THREE.Vector3()
    const quat = new THREE.Quaternion()
    const scl = new THREE.Vector3()
    const col = new THREE.Color()

    let placed = 0
    let i = 0
    while (placed < count && i < count * 30) {
      i++
      const r = Math.sqrt(rand(i * 3.7)) * RADIUS
      const theta = rand(i * 9.13) * Math.PI * 2
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      if (nearRoute(x, z)) continue

      const h = 0.6 + Math.pow(rand(i * 2.31), 1.9) * 9
      const w = 1.1 + rand(i * 7.77) * 2.2
      const d = 1.1 + rand(i * 4.21) * 2.2
      pos.set(x, h / 2 - 0.05, z)
      scl.set(w, h, d)
      quat.identity()
      mat.compose(pos, quat, scl)
      bm.push(...mat.toArray())

      // deep navy palette
      const l = 0.04 + rand(i * 1.9) * 0.07
      col.setRGB(l * 0.9, l * 1.25, l * 1.9)
      bc.push(col.r, col.g, col.b)
      placed++

      // sparse lit windows on the street-facing side
      const winCount = rand(i * 11.3) > 0.6 ? 1 + Math.floor(rand(i * 13.7) * 3) : 0
      for (let k = 0; k < winCount; k++) {
        const wy = 0.5 + rand(i * 17.1 + k * 3.3) * (h - 1)
        if (wy < 0.6 || wy > h - 0.4) continue
        // face the corridor: push the window toward the route side
        const toRoute = routePts
        let nx = 0
        let nz = 0
        let best = Infinity
        for (let s = 0; s < toRoute.length; s += 2) {
          const dx = x - toRoute[s]
          const dz = z - toRoute[s + 1]
          const d2 = dx * dx + dz * dz
          if (d2 < best) {
            best = d2
            nx = dx / Math.sqrt(d2)
            nz = dz / Math.sqrt(d2)
          }
        }
        const wx = x + nx * (w / 2 + 0.03) * Math.abs(nx) + nz * (d / 2 + 0.03) * Math.abs(nz)
        const wz = z + nz * (d / 2 + 0.03) * Math.abs(nz) + nx * (w / 2 + 0.03) * Math.abs(nx)
        pos.set(wx, wy, wz)
        scl.set(0.28, 0.36, 0.28)
        mat.compose(pos, quat, scl)
        wm.push(...mat.toArray())
        // warm/cool window mix
        if (rand(i * 23.7 + k) > 0.7) col.setRGB(0.9, 0.62, 0.3)
        else col.setRGB(0.45, 0.62, 0.95)
        wc.push(col.r, col.g, col.b)
      }
    }
    return { bm, bc, wm, wc, placed, winCount: wm.length / 16 }
  }, [count, nearRoute, routePts])

  // lamp posts flanking the route — small emissive heads + thin poles
  const lampData = useMemo(() => {
    const lm: number[] = []
    const pm: number[] = []
    const mat = new THREE.Matrix4()
    const pos = new THREE.Vector3()
    const quat = new THREE.Quaternion()
    const scl = new THREE.Vector3()
    const tan = new THREE.Vector3()
    const p = new THREE.Vector3()
    const n = 64
    for (let i = 0; i < n; i++) {
      const t = i / n
      routeCurve.getPointAt(t, p)
      routeCurve.getTangentAt(t, tan)
      const side = i % 2 === 0 ? 1 : -1
      const x = p.x + -tan.z * side * 2.6
      const z = p.z + tan.x * side * 2.6
      pos.set(x, 2.1, z)
      scl.setScalar(0.14)
      quat.identity()
      mat.compose(pos, quat, scl)
      lm.push(...mat.toArray())
      pos.set(x, 1.0, z)
      scl.set(0.05, 2.0, 0.05)
      mat.compose(pos, quat, scl)
      pm.push(...mat.toArray())
    }
    return { lm, pm, count: n }
  }, [])

  useLayoutEffect(() => {
    const apply = (
      mesh: THREE.InstancedMesh | null,
      matrices: number[],
      colors?: number[],
    ) => {
      if (!mesh) return
      const tmp = new THREE.Matrix4()
      const col = new THREE.Color()
      for (let i = 0; i < matrices.length / 16; i++) {
        tmp.fromArray(matrices, i * 16)
        mesh.setMatrixAt(i, tmp)
        if (colors) {
          col.fromArray(colors, i * 3)
          mesh.setColorAt(i, col)
        }
      }
      mesh.count = matrices.length / 16
      mesh.instanceMatrix.needsUpdate = true
      if (colors && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    apply(blocks.current, layout.bm, layout.bc)
    apply(windows.current, layout.wm, layout.wc)
    apply(lamps.current, lampData.lm)
    apply(poles.current, lampData.pm)
  }, [layout, lampData])

  useFrame(({ clock }) => {
    const mesh = blocks.current
    if (mesh) mesh.position.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.05
  })

  return (
    <group>
      <instancedMesh ref={blocks} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.92} metalness={0.05} />
      </instancedMesh>
      <instancedMesh
        ref={windows}
        args={[undefined, undefined, Math.max(layout.winCount, 1)]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 0.05]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[undefined, undefined, lampData.count]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color="#CFE0FF" toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={poles} args={[undefined, undefined, lampData.count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1A2436" roughness={0.9} />
      </instancedMesh>
    </group>
  )
}
