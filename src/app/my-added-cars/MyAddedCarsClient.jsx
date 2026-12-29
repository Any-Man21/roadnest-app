"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { EditCarDetails } from "@/components/EditCarDetails";
import { DeleteCar } from "@/components/DeleteCar";
import SideCar from "@/components/road/SideCar";
import CarPhoto from "@/components/CarPhoto";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const buttonClass =
  "btn btn-paint";

const STATUS = {
  available: {
    label: "Available",
    dot: "bg-go",
    text: "text-go",
    bar: "border-l-go",
    pulse: true,
  },
  unavailable: {
    label: "Unavailable",
    dot: "bg-brake",
    text: "text-brake",
    bar: "border-l-brake",
    pulse: false,
  },
  maintenance: {
    label: "Maintenance",
    dot: "bg-amber-ink",
    text: "text-amber-ink",
    bar: "border-l-amber-ink",
    pulse: false,
  },
};

export default function MyAddedCarsPage() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  // Result is tagged with the user it belongs to, so one user's cars
  // can never flash on screen for another user.
  const [result, setResult] = useState({
    ownerId: null,
    cars: [],
    error: false,
  });

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function fetchMyCars() {
      try {
        // JWT from Better Auth. The backend checks it with your JWKS.
        const { data, error } = await authClient.token();
        if (error || !data?.token) {
          throw new Error("Failed to obtain authentication token");
        }

        const res = await fetch(`${API_URL}/my-cars`, {
          method: "GET",
          headers: { Authorization: `Bearer ${data.token}` },
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch your cars");

        const cars = await res.json();
        setResult({ ownerId: userId, cars, error: false });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("My Added Cars error:", err);
          setResult({ ownerId: userId, cars: [], error: true });
        }
      }
    }

    fetchMyCars();

    return () => controller.abort();
  }, [userId]);

  // car edited: show the new values on its row
  const handleUpdated = (id, changes) =>
    setResult((r) => ({
      ...r,
      cars: r.cars.map((c) => (c._id === id ? { ...c, ...changes } : c)),
    }));

  // car deleted: remove its row
  const handleDeleted = (id) =>
    setResult((r) => ({
      ...r,
      cars: r.cars.filter((c) => c._id !== id),
    }));

  const waiting = isPending || (userId && result.ownerId !== userId);
  const showList =
    !waiting && userId && !result.error && result.cars.length > 0;

  let content;
  if (waiting) {
    content = <ListSkeleton />;
  } else if (!userId) {
    content = (
      <MessageCard
        title="Log in to see your cars"
        text="Your added cars are private. Log in to view and manage them."
      >
        <Link href="/login" className={`${buttonClass} mt-6`}>
          Log in
        </Link>
      </MessageCard>
    );
  } else if (result.error) {
    content = (
      <MessageCard
        title="Couldn’t load your cars"
        text="We can’t reach the server right now. Refresh the page to try again."
      />
    );
  } else if (result.cars.length === 0) {
    content = <EmptyGarage />;
  } else {
    content = (
      <div className="grid grid-cols-1 gap-5">
        {result.cars.map((car, i) => (
          <ListingRow
            key={car._id}
            car={car}
            index={i}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      {/* Outside <main> so the navbar can't cover it. Centered pop-up. */}
      <Toaster
        position="top-center"
        containerStyle={{ top: "42%" }}
        toastOptions={{ className: "rn-toast" }}
      />

      <main
        className={`relative isolate min-h-[calc(100vh-64px)] overflow-hidden bg-page px-4 py-10 text-ink sm:px-6 sm:py-14`}
      >

        <div className="mx-auto w-full max-w-5xl">
          <header className="flex flex-col gap-4 transition-all duration-700 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="badge-type text-4xl sm:text-5xl">
                My Added{" "}
                Cars
              </h1>
              {showList && (
                <p className="mt-3 text-sm text-soft sm:text-base">
                  {result.cars.length}{" "}
                  {result.cars.length === 1 ? "car" : "cars"} listed under your
                  account.
                </p>
              )}
            </div>

            {showList && (
              <Link
                href="/add-car"
                className={`${buttonClass} w-full sm:w-auto`}
              >
                List a car
              </Link>
            )}
          </header>

          <section className="mt-8 sm:mt-10">{content}</section>
        </div>

      </main>
    </>
  );
}

function ListingRow({ car, index, onUpdated, onDeleted }) {
  const {
    _id,
    name,
    pricePerDay,
    type,
    imageUrl,
    seats,
    location,
    description,
    status,
  } = car;

  const st = STATUS[status] || STATUS.available;

  return (
    <div
      style={{ transitionDelay: `${Math.min(index, 8) * 70}ms` }}
      className="transition-all duration-500 ease-out starting:translate-x-4 starting:opacity-0 motion-reduce:transition-none"
    >
      <article
        className={`flex flex-col overflow-hidden rounded-2xl border border-l-4 border-line ${st.bar} bg-card transition-colors duration-300 sm:flex-row`}
      >
        <Link
          href={`/cars/${_id}`}
          aria-label={`View ${name}`}
          className="group relative block aspect-[16/10] w-full shrink-0 overflow-hidden sm:aspect-auto sm:min-h-44 sm:w-60 lg:w-72"
        >
          <CarPhoto src={imageUrl} alt={name} type={type} sizes="(max-width: 640px) 100vw, 288px" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <Link
              href={`/cars/${_id}`}
              className="block min-w-0 line-clamp-1 text-lg font-semibold transition-colors hover:text-sign sm:text-xl"
            >
              {name}
            </Link>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-well px-2.5 py-1 text-xs font-medium ${st.text}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${st.dot} ${st.pulse ? "animate-pulse" : ""}`}
              />
              {st.label}
            </span>
          </div>

          <p className="line-clamp-2 text-sm leading-5 text-soft">
            {description}
          </p>

          <div className="flex flex-wrap gap-2 text-xs text-soft">
            {type && (
              <span className="rounded-lg bg-well px-2.5 py-1">{type}</span>
            )}
            <span className="rounded-lg bg-well px-2.5 py-1">
              {seats} seats
            </span>
            <span className="max-w-full truncate rounded-lg bg-well px-2.5 py-1">
              {location}
            </span>
          </div>

          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="leading-tight">
              <span className="text-xl font-bold text-ink">
                ${Number(pricePerDay || 0).toLocaleString()}
              </span>
              <span className="text-xs text-soft"> /day</span>
            </p>

            <div className="flex gap-2">
              <EditCarDetails
                car={car}
                onUpdated={(changes) => onUpdated(_id, changes)}
              />
              <DeleteCar car={car} onDeleted={() => onDeleted(_id)} />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-line bg-card sm:flex-row"
        >
          <div className="aspect-[16/10] w-full bg-well sm:aspect-auto sm:min-h-44 sm:w-60 lg:w-72" />
          <div className="flex-1 space-y-3 p-5">
            <div className="h-5 w-1/2 rounded bg-ink/10" />
            <div className="h-4 w-full rounded bg-well" />
            <div className="h-4 w-2/3 rounded bg-well" />
            <div className="h-11 w-full rounded bg-well sm:w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MessageCard({ title, text, children }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-line bg-card px-6 py-12 text-center transition-all duration-500 ease-out starting:translate-y-3 starting:opacity-0">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-soft">{text}</p>
      {children}
    </div>
  );
}

function EmptyGarage() {
  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-line bg-card text-center transition-all duration-500 ease-out starting:translate-y-3 starting:opacity-0">
      <div aria-hidden="true" className="bg-page pt-8">
        <SideCar type="Sedan" rolling className="mx-auto w-56 text-sign" />
        <div className="h-7 bg-tarmac pt-3">
          <div className="lane lane-run text-white" />
        </div>
      </div>

      <div className="px-6 pb-10 pt-8">
        <h2 className="text-2xl font-bold">Your garage is empty</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-soft sm:text-base">
          You haven’t added any cars yet. List your first car and start reaching
          renters.
        </p>
        <Link href="/add-car" className={`${buttonClass} mt-6`}>
          Add Your First Car
        </Link>
      </div>
    </div>
  );
}
