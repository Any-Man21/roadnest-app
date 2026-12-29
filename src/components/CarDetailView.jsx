"use client";

import { useEffect, useState, ViewTransition } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { clearPeek } from "@/lib/peek";
import CarPhoto from "@/components/CarPhoto";
import BookingCard from "./BookingCard";

/* Who added the car. No owner = RoadNest itself. */
function ListedBy({ car }) {
  const [failed, setFailed] = useState(false);
  const name = car.ownerName || "RoadNest";

  return (
    <div className="flex items-center gap-3">
      {car.ownerName && car.ownerImage && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={car.ownerImage}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-12 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sign-fill text-lg font-bold text-white">
          {car.ownerName ? (
            name.charAt(0).toUpperCase()
          ) : (
            <LogoMark className="h-5 w-6" />
          )}
        </span>
      )}
      <p className="min-w-0 truncate text-lg">
        Listed by <b>{name}</b>
      </p>
    </div>
  );
}

export default function CarDetailView({ car }) {
  const images =
    Array.isArray(car.images) && car.images.length
      ? car.images
      : [car.imageUrl];
  const [active, setActive] = useState(0);

  useEffect(clearPeek, []);

  // only what the listing actually says about this car
  const specs = [
    ["Type", car.type],
    ["Seats", car.seats],
    ["Pick-up", car.location],
    ["Gearbox", car.transmission],
    ["Fuel", car.fuelType],
  ].filter(([, v]) => v);

  return (
    <main>
      <div className="wrap py-8 sm:py-12">
        <Link href="/cars" className="link inline-flex min-h-11 items-center">
          Back to all cars
        </Link>
        <h1 className="badge-type mt-2 text-4xl sm:text-6xl">{car.name}</h1>

        <div className="mt-7 grid grid-cols-1 items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            <ViewTransition name={`car-${car._id}`} share="morph" default="none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-plate sm:aspect-[16/10]">
              <CarPhoto
                src={images[active]}
                alt={car.name}
                type={car.type}
                priority
                sizes="(max-width: 1024px) 100vw, 820px"
              />
            </div>
            </ViewTransition>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto p-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={`relative aspect-[4/3] w-28 shrink-0 cursor-pointer overflow-hidden rounded-lg ${
                      i === active ? "ring-3 ring-sign" : "opacity-75"
                    }`}
                  >
                    <CarPhoto src={img} type={car.type} sizes="112px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* after the photo on phones, beside everything on wide screens */}
          <div className="lg:sticky lg:top-24 lg:row-span-2">
            <BookingCard car={car} />
          </div>

          <div className="min-w-0">
            <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-b border-edge pb-8 sm:grid-cols-3">
              {specs.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-soft">{k}</dt>
                  <dd className="break-words text-xl font-bold">{v}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-8 text-2xl font-bold">About this car</h2>
            <p className="mb-7 mt-3 max-w-[65ch] whitespace-pre-line text-lg leading-relaxed text-soft">
              {car.description || "The owner hasn’t written a description yet."}
            </p>
            <ListedBy car={car} />
          </div>
        </div>
      </div>
    </main>
  );
}
