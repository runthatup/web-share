"use client"

// Static night-map fallback — same world as the 3D scene, zero WebGL.
// Always mounted under the canvas so first paint is instant; the canvas
// fades in over it. Also the reduced-motion / no-WebGL destination.
export function StaticMap() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* ground wash + vignette */}
      <div className="absolute inset-0 bg-[#0A0F17]" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 110%, rgba(58,86,135,0.28), transparent 60%), radial-gradient(90% 70% at 80% -10%, rgba(58,86,135,0.16), transparent 55%)",
        }}
      />

      {/* faint city grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(122,150,204,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(122,150,204,0.28) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(85% 75% at 50% 55%, black, transparent)",
          WebkitMaskImage: "radial-gradient(85% 75% at 50% 55%, black, transparent)",
        }}
      />

      {/* the route */}
      <svg
        className="absolute left-1/2 top-0 h-full w-[900px] -translate-x-1/2"
        viewBox="0 0 900 1600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <filter id="route-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="10" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* the loop — same closed course the 3D runner laps */}
        <path
          d="M 450 1560 C 200 1470, 150 1180, 240 960 S 180 560, 360 380 S 720 180, 760 460 S 820 900, 700 1160 S 620 1500, 450 1560 Z"
          stroke="#FF2E6E"
          strokeWidth="3"
          strokeLinecap="round"
          filter="url(#route-glow)"
          opacity="0.95"
        />
        {/* people along the loop */}
        {[
          [320, 1480], [210, 1280], [215, 1020], [290, 830], [300, 560],
          [390, 400], [560, 330], [720, 380], [790, 580], [780, 840],
          [740, 1100], [640, 1360],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="14" fill="none" stroke={i % 5 === 4 ? "#3B8BFF" : "#FF2E6E"} strokeOpacity="0.35" />
            <circle cx={x} cy={y} r="5" fill={i % 5 === 4 ? "#3B8BFF" : "#FF2E6E"} />
          </g>
        ))}
        {/* you — the brighter node on the loop */}
        <circle cx="450" cy="1560" r="11" fill="#FF2E6E" />
      </svg>

      {/* vignette to seat the edges */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(115% 85% at 50% 45%, transparent 55%, #0A0F17 100%)" }}
      />
    </div>
  )
}
