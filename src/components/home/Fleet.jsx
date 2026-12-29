import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import CarPhoto from "@/components/CarPhoto";
import SideCar from "@/components/road/SideCar";
import WheelSpin from "./WheelSpin";
import "./wheel.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getFleet() {
  try {
    const res = await fetch(`${API_URL}/cars?limit=8`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error("Bad response");

    const cars = await res.json();
    return Array.isArray(cars) ? cars.slice(0, 8) : [];
  } catch {
    return [];
  }
}

/* ---------- wheel geometry (viewBox 0 0 100 100) ---------- */
const pt = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
};
const f2 = (n) => n.toFixed(2);

const RINGS = [10, 18, 26, 34, 42].map((r) =>
  Array.from({ length: 8 }, (_, i) =>
    pt(r, i * 45 - 90)
      .map(f2)
      .join(","),
  ).join(" "),
);

const SPOKES = Array.from({ length: 8 }, (_, i) => pt(46, i * 45 - 90).map(f2));

const SPIRAL = (() => {
  let d = "";
  for (let i = 0; i <= 160; i++) {
    const t = i / 160;
    const [x, y] = pt(4 + t * 40, t * 1440 - 90);
    d += `${i ? "L" : "M"}${f2(x)} ${f2(y)} `;
  }
  return d;
})();

function Wheel({ cars }) {
  const n = cars.length;

  return (
    <WheelSpin className="web">
      <div className="web-spin">
        <svg viewBox="0 0 100 100" className="web-lines" aria-hidden="true">
          <defs>
            <radialGradient id="web-glow">
              <stop offset="0" stopColor="var(--web)" stopOpacity="0.16" />
              <stop offset="1" stopColor="var(--web)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="web-line" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--web)" stopOpacity="0.6" />
              <stop offset="1" stopColor="var(--web)" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          <circle cx="50" cy="50" r="48" fill="url(#web-glow)" />

          {SPOKES.map(([x, y], i) => (
            <line key={i} x1="50" y1="50" x2={x} y2={y} stroke="url(#web-line)" strokeWidth="0.25" />
          ))}

          {RINGS.map((points, i) => (
            <polygon
              key={i}
              points={points}
              className="web-ring"
              style={{ "--i": i }}
              fill="none"
              stroke="var(--web)"
              strokeOpacity={0.18 + i * 0.05}
              strokeWidth="0.25"
            />
          ))}

          <path
            d={SPIRAL}
            className="web-spiral"
            fill="none"
            stroke="var(--web)"
            strokeOpacity="0.6"
            strokeWidth="0.3"
            strokeDasharray="1.2 1.8"
          />
        </svg>

        {cars.map((car, i) => {
          const angle = (i * 360) / n - 90;
          const r = 20 + (n > 1 ? (i / (n - 1)) * 21 : 0);
          const [x, y] = pt(r, angle);
          const price = Number(car.pricePerDay || 0).toLocaleString("en-US");

          return (
            <Link
              key={car._id}
              href={`/cars/${car._id}`}
              className="web-node"
              draggable={false}
              style={{ left: `${f2(x)}%`, top: `${f2(y)}%`, "--i": i }}
              aria-label={`${car.name}, $${price} a day`}
            >
              <span className="web-node-inner">
                <span className="web-pop">
                  <span className="web-img">
                    <CarPhoto src={car.imageUrl} type={car.type} sizes="128px" />
                  </span>
                  <span className="web-price">${price}</span>
                </span>
                <span className="web-tip">
                  <b>{car.name}</b>
                  <span>${price} a day</span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* hub (does not spin) */}
      <div aria-hidden="true" className="web-hub">
        <span className="web-pulse" />
        <span className="web-hub-face">
          <svg viewBox="0 0 40 32" className="h-[40%] w-[55%]">
            <defs>
              <linearGradient id="hub-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#5ab0ff" />
                <stop offset="1" stopColor="#1f5fd6" />
              </linearGradient>
            </defs>
            <path
              d="M1 30 L13 7 Q20 -3 27 7 L39 30 L30.5 30 L23 14.5 Q20 10.5 17 14.5 L9.5 30 Z"
              fill="url(#hub-grad)"
            />
            <rect x="15" y="19" width="10" height="4" rx="2" fill="#fff" />
            <rect x="17" y="26" width="6" height="4" rx="2" fill="#fff" opacity="0.85" />
          </svg>
        </span>
      </div>
    </WheelSpin>
  );
}

function EmptyFleet() {
  return (
    <div className="mx-auto max-w-md rounded-2xl bg-card px-6 py-12 text-center">
      <SideCar type="Sedan" className="mx-auto w-48 text-mute" />
      <h3 className="mt-5 text-xl font-bold">No cars to show right now</h3>
      <p className="mt-2 text-soft">
        Nothing is listed, or we can’t reach the server. Refresh the page to
        try again.
      </p>
    </div>
  );
}

async function WheelData() {
  await connection(); // always fetch fresh, never at build time
  const cars = await getFleet();

  if (cars.length === 0) return <EmptyFleet />;
  return <Wheel cars={cars} />;
}

export default function Fleet() {
  return (
    <section className="overflow-hidden py-16 sm:py-24">
      <div className="wrap grid items-center gap-x-10 gap-y-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="badge-type text-4xl sm:text-5xl lg:text-6xl">
            Spin the wheel, pick your ride
          </h2>
          <p className="mt-5 max-w-[42ch] text-lg text-soft">
            Eight cars from our latest listings, circling one spot. Give the
            wheel a push, then tap any car to see its details and book it.
          </p>
          <div className="mt-8 hidden flex-wrap gap-3 lg:flex">
            <Link href="/cars" className="btn btn-paint">
              See more cars
            </Link>
            <Link href="/add-car" className="btn btn-line">
              List your car
            </Link>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="web animate-pulse rounded-full border border-line bg-well" />
          }
        >
          <WheelData />
        </Suspense>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:hidden">
          <Link href="/cars" className="btn btn-paint">
            See more cars
          </Link>
          <Link href="/add-car" className="btn btn-line">
            List your car
          </Link>
        </div>
      </div>
    </section>
  );
}
