"use client"

import { useRef } from "react"
import * as THREE from "three"
import { useFrame } from "@react-three/fiber"
import { routeCurve } from "./route"
import { sceneState } from "./sceneState"

// Camera in two acts: at scroll 0 it's a street-level chase cam running
// behind you; the first bit of scroll cranes it up into a slow aerial orbit
// while your runner keeps moving below.
export function ChaseCam() {
  const runnerPos = useRef(new THREE.Vector3())
  const tan = useRef(new THREE.Vector3())
  const chasePos = useRef(new THREE.Vector3())
  const chaseLook = useRef(new THREE.Vector3())
  const aerialPos = useRef(new THREE.Vector3())
  const aerialLook = useRef(new THREE.Vector3())
  const desiredPos = useRef(new THREE.Vector3())
  const desiredLook = useRef(new THREE.Vector3())
  const lookTarget = useRef(new THREE.Vector3(0, 1.4, 0))
  const booted = useRef(false)

  useFrame(({ camera, clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = sceneState.runnerT
    routeCurve.getPointAt(t, runnerPos.current)
    routeCurve.getTangentAt(t, tan.current)

    // — chase pose: behind and above, looking down-route —
    // narrow viewports push the cam back so the runner doesn't fill the frame
    const aspect =
      camera instanceof THREE.PerspectiveCamera ? camera.aspect : 1
    const narrow = Math.max(0, 0.9 - aspect)
    const steerX = sceneState.steerCur * 2.1
    const nx = -tan.current.z
    const nz = tan.current.x
    // deeper pullback on phones — the runner sits in the lower third and
    // reads small instead of blobbing over the copy
    const lead = 7 + narrow * 4
    chasePos.current.set(
      runnerPos.current.x - tan.current.x * (4.6 + narrow * 4.2) + nx * steerX * 0.6,
      runnerPos.current.y + 2.4 + narrow * 3.4,
      runnerPos.current.z - tan.current.z * (4.6 + narrow * 4.2) + nz * steerX * 0.6,
    )
    chaseLook.current.set(
      runnerPos.current.x + tan.current.x * lead + nx * steerX * 0.4,
      1.0,
      runnerPos.current.z + tan.current.z * lead + nz * steerX * 0.4,
    )

    // — aerial pose: slow orbit over the map, run continues below —
    const ang = clock.getElapsedTime() * 0.045 + sceneState.scroll * 1.4
    aerialPos.current.set(Math.cos(ang) * 44, 33 + Math.sin(ang * 0.7) * 4, Math.sin(ang) * 44)

    // blend: first 14% of scroll is the crane
    const mode = THREE.MathUtils.smoothstep(sceneState.scroll, 0, 0.14)
    desiredPos.current.lerpVectors(chasePos.current, aerialPos.current, mode)
    // aerial looks at the map middle, biased toward where your run is
    aerialLook.current.set(runnerPos.current.x * 0.3, 1.4, runnerPos.current.z * 0.3)
    desiredLook.current.lerpVectors(chaseLook.current, aerialLook.current, mode)

    // pointer parallax — gentler in chase, wider when aerial
    desiredPos.current.x += sceneState.pointerX * (1 + mode * 1.4)
    desiredPos.current.y += sceneState.pointerY * -0.6

    // snap on first frame so we don't lerp in from origin
    if (!booted.current) {
      camera.position.copy(desiredPos.current)
      lookTarget.current.copy(desiredLook.current)
      booted.current = true
    }

    const damp = 1 - Math.exp(-4.2 * dt)
    camera.position.lerp(desiredPos.current, damp)
    lookTarget.current.lerp(desiredLook.current, damp)
    camera.lookAt(lookTarget.current)

    // NOS punch — the lens widens a touch while the surge is on
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 55 + sceneState.boost * 9
      if (Math.abs(camera.fov - targetFov) > 0.01) {
        camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-5 * dt))
        camera.updateProjectionMatrix()
      }
    }
  })

  return null
}
