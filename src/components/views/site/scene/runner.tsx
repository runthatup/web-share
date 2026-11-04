"use client"

import { useMemo, useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve, loopLength, LANE } from "./route"
import { sceneState } from "./sceneState"

const SPEED = 7.2 // route units per second
const TRAIL = 42 // trail history points
const BOOST_POWER = 1.5 // +150% pace at full boost
const BOOST_BURN = 1 / 1.4 // full meter lasts ~1.4s held
const BOOST_REGEN = 0.05 // slow trickle back between pads
const CRIMSON = new THREE.Color("#FF2E6E")
const HOT = new THREE.Color("#FFD9E4") // trail runs hot-white under NOS

// You — the crimson light-runner. Auto-runs the loop; pointer/keys steer you
// within the corridor, shift feeds the NOS. Writes runnerT so the chase cam
// and packs can follow.
export function Runner() {
  const group = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const halo = useRef<THREE.MeshBasicMaterial>(null)

  const pos = useRef(new THREE.Vector3())
  const tan = useRef(new THREE.Vector3())
  const smoothed = useRef(new THREE.Vector3())

  // trail ribbon — a tapering strip of recent positions, rebuilt each frame
  const trail = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(TRAIL * 2 * 3)
    const idx: number[] = []
    for (let i = 0; i < TRAIL - 1; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    geo.setIndex(idx)
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    const history: THREE.Vector3[] = []
    return { geo, positions, history }
  }, [])

  const trailMesh = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({
      color: "#FF2E6E",
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    const mesh = new THREE.Mesh(trail.geo, mat)
    mesh.frustumCulled = false
    return mesh
  }, [trail])

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)

    // NOS — shift held drains the meter into a surge; pads top it up and
    // kick the level directly (boost-pads.tsx sets padHit/boost).
    const burning = sceneState.boostKey && sceneState.boostMeter > 0
    if (burning) sceneState.boostMeter = Math.max(0, sceneState.boostMeter - BOOST_BURN * dt)
    else sceneState.boostMeter = Math.min(1, sceneState.boostMeter + BOOST_REGEN * dt)
    const boostTarget = burning ? 1 : 0
    sceneState.boost += (boostTarget - sceneState.boost) * (1 - Math.exp(-4.5 * dt))
    if (sceneState.boost < 0.001) sceneState.boost = 0
    sceneState.speedMul = 1 + sceneState.boost * BOOST_POWER

    // advance along the loop — a wrap is a lap, and laps refund the meter
    const prevT = sceneState.runnerT
    sceneState.runnerT = (prevT + (SPEED * sceneState.speedMul * dt) / loopLength) % 1
    if (sceneState.runnerT < prevT) {
      sceneState.laps += 1
      sceneState.boostMeter = Math.min(1, sceneState.boostMeter + 0.3)
    }

    // steering — lerp toward intent so it glides, never snaps
    sceneState.steerCur +=
      (sceneState.steer - sceneState.steerCur) * (1 - Math.exp(-6 * dt))

    routeCurve.getPointAt(sceneState.runnerT, pos.current)
    routeCurve.getTangentAt(sceneState.runnerT, tan.current)
    const nx = -tan.current.z
    const nz = tan.current.x
    pos.current.x += nx * sceneState.steerCur * LANE
    pos.current.z += nz * sceneState.steerCur * LANE

    // smooth-follow so the runner doesn't jitter on curve noise
    if (smoothed.current.lengthSq() === 0) smoothed.current.copy(pos.current)
    smoothed.current.lerp(pos.current, 1 - Math.exp(-14 * dt))

    const g = group.current
    if (g) {
      g.position.copy(smoothed.current)
      // lean into the steer + face travel direction
      g.rotation.y = Math.atan2(tan.current.x, tan.current.z)
      g.rotation.z = -sceneState.steerCur * 0.18
      g.rotation.x = -sceneState.boost * 0.1 // leans into the surge
      // gentle stride bob — cadence quickens under NOS
      g.position.y =
        0.5 + Math.abs(Math.sin(clock.getElapsedTime() * 9 * (1 + sceneState.boost * 0.8))) * 0.08
    }

    // pickup flare — decays fast; pickups set it to 1 (sparks, ghost, pads)
    sceneState.sparkFlash = Math.max(0, sceneState.sparkFlash - dt * 3.2)
    const flash = sceneState.sparkFlash

    const boost = sceneState.boost
    if (light.current) {
      light.current.intensity =
        (10 + Math.sin(clock.getElapsedTime() * 6) * 1.5) *
        (1 + boost * 1.4 + flash * 1.2)
      light.current.distance = 9 + boost * 4
    }
    if (halo.current) halo.current.opacity = 0.18 + flash * 0.3

    // trail — record history, rebuild strip. Pooled so steady-state allocates
    // nothing; boost widens the wake and runs it hot.
    const v =
      trail.history.length >= TRAIL ? trail.history.pop()! : new THREE.Vector3()
    v.copy(smoothed.current)
    trail.history.unshift(v)
    ;(trailMesh.material as THREE.MeshBasicMaterial).color.lerpColors(
      CRIMSON,
      HOT,
      boost * 0.55,
    )
    const p = trail.positions
    const side = new THREE.Vector3()
    const widthMul = 1 + boost * 0.9
    for (let i = 0; i < TRAIL; i++) {
      const h = trail.history[Math.min(i, trail.history.length - 1)]
      const next = trail.history[Math.min(i + 1, trail.history.length - 1)]
      side.set(-(h.z - next.z), 0, h.x - next.x).normalize()
      const w = 0.22 * (1 - i / TRAIL) * widthMul
      p[i * 6 + 0] = h.x + side.x * w
      p[i * 6 + 1] = h.y * 0.4
      p[i * 6 + 2] = h.z + side.z * w
      p[i * 6 + 3] = h.x - side.x * w
      p[i * 6 + 4] = h.y * 0.4
      p[i * 6 + 5] = h.z - side.z * w
    }
    trail.geo.attributes.position.needsUpdate = true
  })

  return (
    <group>
      <primitive object={trailMesh} />
      <group ref={group}>
        {/* glow core */}
        <mesh>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshBasicMaterial color="#FF2E6E" toneMapped={false} />
        </mesh>
        {/* soft halo shell */}
        <mesh>
          <sphereGeometry args={[0.44, 20, 20]} />
          <meshBasicMaterial
            ref={halo}
            color="#FF2E6E"
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* ground glow */}
        <mesh rotation-x={-Math.PI / 2} position-y={-0.42}>
          <circleGeometry args={[0.85, 24]} />
          <meshBasicMaterial
            color="#FF2E6E"
            transparent
            opacity={0.1}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <pointLight ref={light} color="#FF2E6E" intensity={10} distance={9} decay={2} />
      </group>
    </group>
  )
}
