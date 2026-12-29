"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import SideCar from "./SideCar";
import { NIGHT_ROAD, typeById } from "@/lib/carTypes";
import { useTheme } from "@/lib/theme";

const canRender3D = () => {
  if (navigator.connection?.saveData) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

/*
  The 3D road, with a drawn version underneath. The drawing is what the server
  sends, what shows while three.js loads (after the page is idle), and what
  stays if the device can't do WebGL.
*/
export default function RoadStage({
  type = "Sedan",
  driving = true,
  intro = false,
  focus,
  className = "",
  ref,
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const night = useTheme() === "dark";
  const wantRef = useRef({ type, night });
  const focusRef = useRef(focus);
  const [live, setLive] = useState(false);
  const place = typeById(type);
  const after = typeById(type, true);

  useImperativeHandle(ref, () => ({
    turn: (dx) => apiRef.current?.turn(dx),
    leave: (p) => apiRef.current?.leave(p),
  }));

  useEffect(() => {
    if (!canRender3D()) return;
    const host = hostRef.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite =
      matchMedia("(max-width: 820px), (pointer: coarse)").matches ||
      (navigator.hardwareConcurrency || 8) <= 4;

    let api;
    let gone = false;
    let onScreen = false;
    const sync = () => {
      if (onScreen && !document.hidden) api?.start();
      else api?.stop();
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !api) boot();
      sync();
    });
    const ro = new ResizeObserver(() => api?.resize());

    let booting = false;
    async function boot() {
      if (booting) return;
      booting = true;
      // let the text paint and the page become usable first
      await new Promise((r) =>
        "requestIdleCallback" in window
          ? requestIdleCallback(r, { timeout: 900 })
          : setTimeout(r, 200),
      );
      const { createRoadScene } = await import("./scene");
      if (gone) return;
      try {
        api = createRoadScene(canvasRef.current, {
          ...wantRef.current,
          intro,
          lite,
          still,
          focus: (w, h) => focusRef.current?.(w, h),
          onLost: () => setLive(false),
        });
      } catch {
        return; // keep the drawing
      }
      apiRef.current = api;
      ro.observe(host);
      setLive(true);
      sync();
    }

    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      api?.nudge(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1,
      );
    };

    io.observe(host);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      gone = true;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      api?.dispose();
      apiRef.current = null;
    };
  }, [intro]);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const had = wantRef.current;
    if (had.type === type && had.night === night) return;
    wantRef.current = { type, night };
    apiRef.current?.setType(type, night);
  }, [type, night]);

  useEffect(() => {
    apiRef.current?.drive(driving);
  }, [driving, live]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`stage ${live ? "is-live" : ""} ${className}`}
      style={{
        "--sky-a": place.sky[0],
        "--sky-b": place.sky[1],
        "--night-a": after.sky[0],
        "--night-b": after.sky[1],
        "--night-road": NIGHT_ROAD,
        "--stage-road": place.road,
        "--stage-paint": place.paint,
      }}
    >
      <div className="stage-poster">
        <SideCar type={type} className="stage-poster-car" />
      </div>
      <canvas ref={canvasRef} className="stage-canvas" />
    </div>
  );
}
