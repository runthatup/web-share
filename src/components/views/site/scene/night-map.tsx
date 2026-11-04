"use client"

import { useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Sparkles } from "@react-three/drei"
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing"
import { Terrain } from "./terrain"
import { RouteRibbon } from "./route-ribbon"
import { Runner } from "./runner"
import { Packs } from "./packs"
import { BoostPads } from "./boost-pads"
import { Sparks } from "./sparks"
import { Ghost } from "./ghost"
import { ChaseCam } from "./chase-cam"

// The "Live Night Map" — a nocturnal city you run through. Scroll cranes the
// chase cam up into an aerial orbit; real live events run as packs beside you.
export function NightMap({ onCreated }: { onCreated?: () => void }) {
  const [visible, setVisible] = useState(true)
  const [coarse, setCoarse] = useState(false)

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden)
    document.addEventListener("visibilitychange", onVis)
    // phone GPUs are fill-rate bound — cheaper pixels, same look
    setCoarse(window.matchMedia("(pointer: coarse)").matches)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  return (
    <Canvas
      onCreated={onCreated}
      frameloop={visible ? "always" : "never"}
      dpr={coarse ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 3, -8], fov: 55, near: 0.1, far: 260 }}
      gl={{ antialias: !coarse, alpha: false, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#0A0F17"]} />
      <fog attach="fog" args={["#0A0F17", 30, 110]} />

      <ambientLight intensity={0.4} color="#5E7BC0" />
      <directionalLight position={[18, 30, -12]} intensity={0.7} color="#8FA7E8" />
      <directionalLight position={[-14, 22, 18]} intensity={0.25} color="#31405E" />

      <Terrain />
      <RouteRibbon />
      <BoostPads />
      <Sparks />
      <Ghost />
      <Packs />
      <Runner />

      <Sparkles
        count={coarse ? 60 : 120}
        scale={[52, 12, 52]}
        position={[0, 6, 0]}
        size={2.2}
        speed={0.25}
        opacity={0.5}
        color="#9AA6B8"
      />

      <ChaseCam />

      <EffectComposer>
        <Bloom
          intensity={0.9}
          luminanceThreshold={0.42}
          luminanceSmoothing={0.35}
          mipmapBlur
        />
        <Vignette darkness={0.62} offset={0.32} />
      </EffectComposer>
    </Canvas>
  )
}
