import { sideView } from "@/lib/carTypes";

/* A flat side view of one rental type. Colours follow `color` / `--glass`. */
export default function SideCar({ type = "Sedan", className = "", rolling }) {
  const v = sideView(type);
  return (
    <svg
      viewBox="0 0 560 210"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={v.body} fill="currentColor" />
      <path d={v.glass} fill="var(--glass, #dfe9ea)" />
      {v.wheels.map((w) => (
        <g key={w.cx} transform={`translate(${w.cx} ${w.cy})`}>
          <g className={rolling ? "wheel-roll" : undefined}>
            <circle r={w.r} fill="#1a2422" />
            <circle r={w.r * 0.62} fill="#c9d2d1" />
            <path
              d={`M0 ${-w.r * 0.62}V${w.r * 0.62}M${-w.r * 0.62} 0H${w.r * 0.62}`}
              stroke="#1a2422"
              strokeWidth="5"
            />
            <circle r={w.r * 0.16} fill="#1a2422" />
          </g>
        </g>
      ))}
    </svg>
  );
}
