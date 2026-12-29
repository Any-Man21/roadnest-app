import { useSyncExternalStore } from "react";

/* The theme lives on <html data-theme>. Navy is the default; the choice is
   remembered in this browser. An inline script in the layout applies it before
   the first paint, so nothing flashes. */
export const THEME_KEY = "rn_theme";
const EVENT = "rn-theme";
const BAR = { dark: "#05080f", light: "#e8eeed" };

const subscribe = (cb) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const read = () => document.documentElement.dataset.theme || "dark";

export const useTheme = () => useSyncExternalStore(subscribe, read, () => "dark");

export function paintBrowserBar(theme) {
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", BAR[theme]));
}

function apply(theme) {
  const el = document.documentElement;
  el.classList.remove("dark", "light");
  el.classList.add(theme);
  el.dataset.theme = theme;
  paintBrowserBar(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // private window: the choice lasts until the tab closes
  }
  window.dispatchEvent(new Event(EVENT));
}

/* The new theme spreads out from the switch, like a headlight coming on. */
export function switchTheme(theme, from) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || calm || !from) return apply(theme);
  const r = from.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const el = document.documentElement;
  el.style.setProperty("--tx", `${x}px`);
  el.style.setProperty("--ty", `${y}px`);
  el.style.setProperty("--tr", `${far}px`);
  el.classList.add("theme-shift");
  document
    .startViewTransition(() => apply(theme))
    .finished.finally(() => el.classList.remove("theme-shift"));
}
