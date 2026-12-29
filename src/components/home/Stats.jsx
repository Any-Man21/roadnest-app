"use client";

import { useEffect, useRef, useState } from "react";

// The count is 2005 at this moment, then +2 for every full hour after it.
// Change START to your real launch time, or swap countAt for a real total.
const START = Date.UTC(2026, 10, 14, 0, 0, 0);
const BASE = 2005;
const STEP = 2;
const HOUR = 3600000;

const countAt = (now) =>
  BASE + STEP * Math.max(0, Math.floor((now - START) / HOUR));

const FACTS = [
  { value: "4.9 / 5", label: "average rating from renters" },
  { value: "24/7", label: "support by phone, WhatsApp or email" },
  { value: "90%", label: "of every order goes to the car’s owner" },
];

/* One number wheel, like the ones in an old dashboard. */
function Wheel({ digit, delay }) {
  return (
    <span className="odo-wheel">
      <span
        className="odo-strip"
        style={{
          transform: `translateY(${digit * -5}%)`,
          transitionDelay: `${delay}ms`,
        }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i}>{i % 10}</span>
        ))}
      </span>
    </span>
  );
}

export default function Stats() {
  const ref = useRef(null);
  const [count, setCount] = useState(null);

  // roll the numbers when the dashboard comes into view
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setCount(countAt(Date.now()));
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const digits = String(count ?? 0).padStart(6, "0").split("").map(Number);

  return (
    <section className="bg-night text-white">
      <div className="wrap grid items-center gap-x-14 gap-y-9 py-12 lg:grid-cols-[auto_1fr] lg:py-16">
        <div ref={ref}>
          <div
            className="odo"
            role="img"
            aria-label={`${(count ?? BASE).toLocaleString("en-US")} orders completed`}
          >
            {digits.map((d, i) => (
              <Wheel
                key={i}
                digit={count === null ? 0 : d + 10 * (i > 1 ? 1 : 0)}
                delay={(5 - i) * 90}
              />
            ))}
          </div>
          <p className="mt-3 text-white/80">orders completed</p>
        </div>

        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
          {FACTS.map((f) => (
            <div key={f.label} className="stat">
              <dt className="mt-1 max-w-[22ch] leading-snug text-white/80">
                {f.label}
              </dt>
              <dd className="badge-type text-3xl text-glow sm:text-[2.1rem]">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
