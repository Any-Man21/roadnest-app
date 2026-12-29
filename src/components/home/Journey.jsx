"use client";

import { useEffect, useRef } from "react";

const STEPS = [
  {
    title: "Pick your days",
    text: "Open a car and choose up to 7 days on its calendar. Pick-up can be as early as tomorrow.",
  },
  {
    title: "Change your mind, free",
    text: "Cancel within 24 hours of booking at no cost, as long as the car hasn’t been delivered.",
  },
  {
    title: "Meet the car",
    text: "The owner marks it delivered and you confirm you have it. Both sides see the same record.",
  },
  {
    title: "Drive, then rate it",
    text: "When the trip ends, give it 1 to 5 stars so the next renter knows what to expect.",
  },
];

/* A road through one point per step, as smooth S-bends. */
function roadPath(points, height) {
  const [first] = points;
  const lead = Math.max(52, first.y - 30);
  let d = `M${first.x} 48 L${first.x} ${lead} `;
  let prev = { x: first.x, y: lead };
  for (const p of [...points.slice(1), { x: points.at(-1).x, y: height - 48 }]) {
    const mid = (prev.y + p.y) / 2;
    d += `C${prev.x} ${mid} ${p.x} ${mid} ${p.x} ${p.y} `;
    prev = p;
  }
  return d;
}

export default function Journey() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const svg = root.querySelector("svg");
    const paths = svg.querySelectorAll("path[data-road]");
    const done = svg.querySelector("[data-done]");
    const car = svg.querySelector("[data-car]");
    const steps = [...root.querySelectorAll("[data-step]")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let length = 0;
    let marks = [];
    let progress = 0;

    const place = () => {
      if (!length) return;
      const at = length * progress;
      const p = done.getPointAtLength(at);
      const q = done.getPointAtLength(Math.min(length, at + 2));
      const r = at + 2 > length ? 90 : (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      car.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${r})`);
      done.style.strokeDashoffset = length - at;
      steps.forEach((s, i) => s.toggleAttribute("data-on", p.y >= marks[i] - 40));
    };

    const layout = () => {
      const box = root.getBoundingClientRect();
      const wide = matchMedia("(min-width: 900px)").matches;
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const points = steps.map((s, i) => {
        const r = s.getBoundingClientRect();
        const y = r.top - box.top + (wide ? r.height / 2 : 26);
        const x = wide
          ? box.width * (i % 2 ? 0.36 : 0.64)
          : 34 + (i % 2 ? 16 : 0);
        return { x, y };
      });
      marks = points.map((p) => p.y);
      const d = roadPath(points, box.height);
      paths.forEach((p) => p.setAttribute("d", d));
      length = done.getTotalLength();
      done.style.strokeDasharray = length;
      place();
    };

    const ro = new ResizeObserver(layout);
    ro.observe(root);
    layout();

    if (calm) {
      progress = 1;
      place();
      return () => ro.disconnect();
    }

    // GSAP is only fetched when this part of the page is getting close
    let ctx;
    let gone = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (gone) return;
        gsap.registerPlugin(ScrollTrigger);
        const state = { p: 0 };
        ctx = gsap.context(() => {
          gsap.to(state, {
            p: 1,
            ease: "none",
            onUpdate: () => {
              progress = state.p;
              place();
            },
            scrollTrigger: {
              trigger: root,
              start: "top 62%",
              end: "bottom 62%",
              scrub: 0.6,
            },
          });
        });
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(root);

    return () => {
      gone = true;
      io.disconnect();
      ro.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section className="py-16 sm:py-24">
      <div className="wrap">
        <h2 className="badge-type max-w-[14ch] text-4xl sm:text-5xl">
          How a rental goes
        </h2>
        <div ref={rootRef} className="journey">
          <svg aria-hidden="true" className="journey-road">
            <path data-road className="jr-tarmac" />
            <path data-road className="jr-lane" />
            <path data-road data-done className="jr-done" />
            <g data-car>
              {/* seen from above, pointing along +x */}
              <rect x="-27" y="-13" width="54" height="26" rx="9" fill="var(--color-sign)" />
              <rect x="-12" y="-10.5" width="24" height="21" rx="5" fill="#0a1424" fillOpacity="0.55" />
              <path d="M9 -10q8 10 0 20l5 0q7 -10 0 -20z" fill="#d8eae2" />
              <path d="M-11 -9q-5 9 0 18l-4 0q-5 -9 0 -18z" fill="#d8eae2" />
              <path d="M25 -10v5M25 5v5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
          <ol>
            {STEPS.map((s) => (
              <li key={s.title} data-step className="journey-step">
                <h3 className="text-2xl font-bold sm:text-[1.75rem]">{s.title}</h3>
                <p className="mt-2 max-w-[38ch] text-lg leading-relaxed text-soft">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
