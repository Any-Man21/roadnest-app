"use client";

import { useState, useSyncExternalStore, ViewTransition } from "react";
import CarLoader from "@/components/CarLoader";
import CarPhoto from "@/components/CarPhoto";
import { getPeek } from "@/lib/peek";

const noSubscribe = () => () => {};

/* Stands in for a car's page while it loads. Same layout as CarDetailView, so
   nothing jumps when the real one arrives. */
export default function CarPeek() {
  const onClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [car] = useState(getPeek);

  if (!onClient || !car) return <CarLoader label="Loading this car" />;

  return (
    <main aria-busy="true">
      <div className="wrap min-h-[110svh] py-8 sm:py-12">
        <span className="link inline-flex min-h-11 items-center">
          Back to all cars
        </span>
        <h1 className="badge-type mt-2 text-4xl sm:text-6xl">{car.name}</h1>
        <div className="mt-7 grid grid-cols-1 items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <ViewTransition name={`car-${car._id}`} share="morph" default="none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-plate sm:aspect-[16/10]">
              <CarPhoto
                src={car.imageUrl}
                alt={car.name}
                type={car.type}
                priority
                sizes="(max-width: 1024px) 100vw, 820px"
              />
            </div>
          </ViewTransition>
          <div className="h-64 animate-pulse rounded-2xl bg-card" />
        </div>
      </div>
    </main>
  );
}
