"use client";

import { useEffect, useRef } from "react";

/*
  Makes the wheel feel like a real one. The turning itself is plain CSS, so it
  runs off the main thread; this only changes how fast those animations play.
  - pointing at it, or tabbing into it, lets it roll to a stop
  - dragging sideways turns it, letting go flicks it
  - scrolling the page gives it a push
*/
const LAP = 80000; // ms for one lap, same as the CSS

export default function WheelSpin({ children, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const spins = [el.querySelector(".web-spin"), ...el.querySelectorAll(".web-node-inner")]
      .flatMap((n) => n.getAnimations())
      .filter((a) => a.animationName?.startsWith("web-rot"));
    if (!spins.length) return;
    // start many laps in, so it can also be turned backwards
    spins.forEach((a) => {
      a.currentTime = LAP * 1000;
    });

    let rate = 1;
    let raf = 0;
    let hover = false;
    let focus = false;
    let drag = null;
    let moved = false;

    const tick = () => {
      const rest = hover || focus ? 0 : 1;
      rate += (rest - rate) * 0.045;
      const settled = Math.abs(rate - rest) < 0.01;
      if (settled) rate = rest;
      spins.forEach((a) => a.updatePlaybackRate(drag ? 0 : rate));
      raf = settled && !drag ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      raf ||= requestAnimationFrame(tick);
    };

    const angleAt = (e) => {
      const r = el.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
    };
    const down = (e) => {
      if (e.button) return;
      drag = { a: angleAt(e), t: e.timeStamp, v: 0, x: e.clientX, y: e.clientY };
      moved = false;
    };
    const move = (e) => {
      if (!drag) return;
      if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      if (!moved) {
        moved = true;
        el.setPointerCapture?.(e.pointerId);
        el.classList.add("is-held");
        wake();
      }
      const a = angleAt(e);
      let turn = a - drag.a;
      if (turn > Math.PI) turn -= Math.PI * 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      const ms = (turn / (Math.PI * 2)) * LAP;
      spins.forEach((s) => {
        s.currentTime += ms;
      });
      drag.v = drag.v * 0.6 + (ms / Math.max(4, e.timeStamp - drag.t)) * 0.4;
      drag.a = a;
      drag.t = e.timeStamp;
    };
    const up = () => {
      if (!drag) return;
      if (moved) rate = Math.max(-90, Math.min(90, drag.v));
      drag = null;
      el.classList.remove("is-held");
      wake();
    };
    // a drag that ends on a photo should not open that car
    const click = (e) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };

    let lastY = window.scrollY;
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      el.classList.toggle("is-off", !seen);
      lastY = window.scrollY;
    });
    io.observe(el);
    const scroll = () => {
      if (!seen || drag) return;
      const push = (window.scrollY - lastY) * 0.05;
      lastY = window.scrollY;
      rate = Math.max(-24, Math.min(24, rate + push));
      wake();
    };

    const enter = (e) => {
      if (e.pointerType !== "mouse") return;
      hover = true;
      wake();
    };
    const leave = () => {
      hover = false;
      wake();
    };
    const focusIn = (e) => {
      focus = e.target.matches(":focus-visible");
      wake();
    };
    const focusOut = () => {
      focus = false;
      wake();
    };

    const on = [
      [el, "pointerdown", down],
      [el, "pointermove", move],
      [el, "pointerup", up],
      [el, "pointercancel", up],
      [el, "pointerenter", enter],
      [el, "pointerleave", leave],
      [el, "focusin", focusIn],
      [el, "focusout", focusOut],
      [window, "scroll", scroll, { passive: true }],
    ];
    on.forEach(([t, n, f, o]) => t.addEventListener(n, f, o));
    el.addEventListener("click", click, true);
    return () => {
      on.forEach(([t, n, f]) => t.removeEventListener(n, f));
      el.removeEventListener("click", click, true);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={className} onDragStart={(e) => e.preventDefault()}>
      {children}
    </div>
  );
}
