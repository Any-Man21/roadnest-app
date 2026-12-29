"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Placeholder reviews. Replace with real ones.
const REVIEWS = [
  { name: "Nabila Rahman", car: "Toyota Corolla", city: "Dhaka", rating: 5, text: "Booked in two minutes and the car arrived right on time. Clean, comfortable and exactly as described." },
  { name: "Tanvir Ahmed", car: "BMW X5", city: "Chattogram", rating: 5, text: "The price I saw was the price I paid. No surprises, and the owner was super easy to deal with." },
  { name: "Sadia Islam", car: "Honda Civic", city: "Dhaka", rating: 5, text: "Perfect for a weekend trip. The delivery confirmation made the handover feel safe and simple." },
  { name: "Imran Hossain", car: "Mercedes C-Class", city: "Sylhet", rating: 4, text: "Great car and smooth booking. I would love even more pickup spots, but I will rent again." },
  { name: "Farhana Akter", car: "Toyota Noah", city: "Dhaka", rating: 5, text: "Rented a van for a family event. Spacious, spotless and the support team answered in minutes." },
  { name: "Rafiq Chowdhury", car: "Tesla Model 3", city: "Rajshahi", rating: 5, text: "Honestly the smoothest rental I have had. I now list my own car here too and it earns every week." },
];

function Stars({ count }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={`size-6 ${n <= count ? "text-star" : "text-ink/15"}`} fill="currentColor" aria-hidden="true">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5z" />
        </svg>
      ))}
    </span>
  );
}

export default function Reviews() {
  const [at, setAt] = useState(0);
  const tabs = useRef([]);
  const r = REVIEWS[at];

  const onKey = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + REVIEWS.length) % REVIEWS.length;
    setAt(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="bg-card py-16 sm:py-24">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_300px]">
        <h2 className="badge-type text-4xl sm:text-5xl lg:col-span-2">
          What renters say
        </h2>

        <div
          id="review-panel"
          role="tabpanel"
          aria-labelledby={`review-${at}`}
          className="review-panel"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={at}
              initial={{ opacity: 0, x: 26 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.24, ease: [0.2, 0.75, 0.2, 1] }}
            >
              <Stars count={r.rating} />
              <blockquote className="mt-5 max-w-[24em] text-[clamp(1.5rem,3.3vw,2.5rem)] font-semibold leading-[1.22] tracking-[-0.015em]">
                “{r.text}”
              </blockquote>
              <figcaption className="mt-6 text-lg text-soft">
                <b className="text-ink">{r.name}</b>, who rented a {r.car} in {r.city}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div role="tablist" aria-label="Choose a review" className="review-tabs" onKeyDown={onKey}>
          {REVIEWS.map((x, i) => (
            <button
              key={x.name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`review-${i}`}
              type="button"
              role="tab"
              aria-selected={i === at}
              aria-controls="review-panel"
              tabIndex={i === at ? 0 : -1}
              onClick={() => setAt(i)}
            >
              {x.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
