"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";

const FEE = 0.1; // RoadNest keeps a flat 10% of each completed order
const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

function Slider({ label, value, shown, min, max, step = 1, onChange }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-lg">{label}</span>
        <output className="text-xl font-bold">{shown}</output>
      </span>
      <input
        type="range"
        className="lane-range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` }}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export default function Earnings() {
  const [price, setPrice] = useState(60);
  const [days, setDays] = useState(12);
  const calm = useReducedMotion();

  const total = price * days;
  const yours = total * (1 - FEE);

  // the amount rolls to its new value instead of jumping
  const amount = useMotionValue(yours);
  const [shown, setShown] = useState(yours);
  useEffect(() => amount.on("change", setShown), [amount]);
  useEffect(() => {
    if (calm) {
      amount.set(yours);
      return;
    }
    const run = animate(amount, yours, { duration: 0.45, ease: [0.2, 0.75, 0.2, 1] });
    return () => run.stop();
  }, [yours, amount, calm]);

  return (
    <section className="wrap pb-16 sm:pb-24">
      <div className="sign">
        <div>
          <h2 className="badge-type text-4xl sm:text-5xl">
            Your car could be earning
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg text-white/85">
            Set a daily price and guess how many days it gets rented. RoadNest
            keeps a flat 10% of completed orders. The rest is yours.
          </p>
          <div className="mt-8 grid max-w-lg gap-6">
            <Slider label="Price a day" value={price} shown={usd(price)} min={10} max={300} step={5} onChange={setPrice} />
            <Slider
              label="Days rented a month"
              value={days}
              shown={`${days} ${days === 1 ? "day" : "days"}`}
              min={1}
              max={30}
              onChange={setDays}
            />
          </div>
        </div>

        <div className="sign-total">
          <p className="text-lg text-white/85">You would keep</p>
          <p className="badge-type text-[clamp(3.2rem,9vw,5.6rem)] tabular-nums">
            {usd(shown)}
          </p>
          <p className="mt-1 text-lg text-white/85">
            a month, from {usd(total)} in orders
          </p>
          <Link href="/add-car" className="btn btn-paint mt-8 w-full sm:w-auto">
            List your car
          </Link>
        </div>
      </div>
    </section>
  );
}
