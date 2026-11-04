"use client"

import { useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { laneCurve, hashSeed } from "./route"
import { sceneState } from "./sceneState"

const MAX_LABELS = 5
const MAX_MEMBERS = 10
const LIVE = "#3B8BFF" // data blue — "others moving" (crimson is reserved for you)
const SOON = "#FFA113" // calorie amber — upcoming events
const AMBIENT = "#9AA6B8"

interface Pack {
  id: string
  title: string
  city: string
  phase: "live" | "upcoming"
  memberCount: number // entities rendered (capped)
  realCount: number // actual participantCount — shown in labels
  lane: THREE.CatmullRomCurve3
  t0: number
  speedT: number // curve-parameter units / sec
  color: string
  labelT: number
}

// Real live events rendered as runner packs on parallel lanes through the
// city — each pack's size is its real participant count. When the feed is
// empty the scene falls back to anonymous ambient runners (never fake names).
export function Packs() {
  const inst = useRef<THREE.InstancedMesh>(null)
  const events = sceneState.events

  const packs = useMemo<Pack[]>(() => {
    const live = events.filter((e) => e.phase === "live")
    const soon = events.filter((e) => e.phase === "upcoming")
    const picked = [...live, ...soon].slice(0, 14)

    if (picked.length === 0) {
      // ambient crowd — anonymous, unlabeled
      return Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? 1 : -1
        return {
          id: `ambient-${i}`,
          title: "",
          city: "",
          phase: "live" as const,
          memberCount: 3 + (i % 4),
          realCount: 0,
          lane: laneCurve(side as 1 | -1, 4.4 + (i % 3) * 1.1),
          t0: hashSeed(`a${i}`) * 0.9,
          speedT: 0.016 + hashSeed(`s${i}`) * 0.008,
          color: i % 3 === 0 ? AMBIENT : LIVE,
          labelT: -1,
        }
      })
    }

    return picked.map((e, i) => {
      const h = hashSeed(e.id)
      const side = h > 0.5 ? 1 : -1
      const width = 4.4 + h * 2.1
      const lane = laneCurve(side as 1 | -1, width)
      const len = lane.getLength()
      return {
        id: e.id,
        title: e.title,
        city: e.location.city,
        phase: e.phase,
        memberCount: Math.max(2, Math.min(e.participantCount, MAX_MEMBERS)),
        realCount: e.participantCount,
        lane,
        t0: h,
        speedT: (5.4 + h * 2.6) / len, // ~5.4–8 u/s regardless of lane length
        color: e.phase === "live" ? LIVE : SOON,
        labelT: i < MAX_LABELS ? (h + 0.03) % 1 : -1,
      }
    })
  }, [events])

  const members = useMemo(() => {
    const list: { pack: number; dt: number; jitter: number }[] = []
    packs.forEach((p, pi) => {
      for (let i = 0; i < p.memberCount; i++) {
        list.push({
          pack: pi,
          dt: (i * 0.004 + hashSeed(`${p.id}-${i}`) * 0.01) % 0.035,
          jitter: hashSeed(`${p.id}-j${i}`) * 2,
        })
      }
    })
    return list
  }, [packs])

  const labelRefs = useRef<(THREE.Group | null)[]>([])

  useLayoutEffect(() => {
    const mesh = inst.current
    if (!mesh) return
    const col = new THREE.Color()
    members.forEach((m, i) => {
      col.set(packs[m.pack].color)
      mesh.setColorAt(i, col)
    })
    mesh.count = members.length
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [members, packs])

  const tmp = useRef(new THREE.Matrix4())
  const p = useRef(new THREE.Vector3())
  const s = useRef(new THREE.Vector3())
  const q = useRef(new THREE.Quaternion())

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const mesh = inst.current
    if (!mesh) return

    packs.forEach((pack) => {
      pack.t0 = (pack.t0 + pack.speedT * dt) % 1
    })

    members.forEach((m, i) => {
      const pack = packs[m.pack]
      const t = (pack.t0 + m.dt) % 1
      pack.lane.getPointAt(t, p.current)
      // stride bob per member
      const bob = Math.abs(Math.sin(clock.getElapsedTime() * 8 + m.jitter * 10)) * 0.07
      p.current.y = 0.42 + bob
      s.current.setScalar(0.22)
      tmp.current.compose(p.current, q.current, s.current)
      mesh.setMatrixAt(i, tmp.current)
    })
    mesh.instanceMatrix.needsUpdate = true

    // label anchors ride the pack's lead position
    packs.slice(0, MAX_LABELS).forEach((pack, li) => {
      const g = labelRefs.current[li]
      if (!g || pack.labelT < 0) return
      pack.lane.getPointAt((pack.t0 + 0.015) % 1, p.current)
      g.position.set(p.current.x, 3.1, p.current.z)
    })
  })

  return (
    <group>
      <instancedMesh
        ref={inst}
        args={[undefined, undefined, Math.max(members.length, 1)]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {packs.slice(0, MAX_LABELS).map((pack, i) =>
        pack.labelT >= 0 ? (
          <group
            key={pack.id}
            ref={(el) => {
              labelRefs.current[i] = el
            }}
          >
            <Html
              center
              distanceFactor={26}
              style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 10px",
                  borderRadius: "999px",
                  background: "rgba(14,21,32,0.72)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  backdropFilter: "blur(8px)",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: 600,
                  fontFamily: "inherit",
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 999,
                    background: pack.phase === "live" ? "#FF2E6E" : "#FFA113",
                    flexShrink: 0,
                  }}
                />
                <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {pack.title}
                </span>
                <span style={{ color: "#9AA6B8", fontWeight: 500 }}>
                  {pack.city}
                  {pack.city && " · "}
                  {pack.phase === "live" ? `${pack.realCount} moving` : "starting soon"}
                </span>
              </div>
            </Html>
          </group>
        ) : null,
      )}
    </group>
  )
}
