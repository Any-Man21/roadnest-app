"use client";

import { useEffect } from "react";
import { paintBrowserBar, switchTheme, useTheme } from "@/lib/theme";

export default function ThemeSwitch() {
  const theme = useTheme();
  const dark = theme === "dark";

  useEffect(() => paintBrowserBar(theme), [theme]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="rn-theme"
      onClick={(e) => switchTheme(dark ? "light" : "dark", e.currentTarget)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="rn-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="rn-bite" cx="17" cy="7" r="7" fill="#000" />
        </mask>
        <circle className="rn-orb" cx="12" cy="12" r="8" fill="currentColor" mask="url(#rn-moon)" />
        <g className="rn-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M12 1.6v2.2" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
