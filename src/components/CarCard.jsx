import { ViewTransition } from "react";
import Link from "next/link";
import { setPeek } from "@/lib/peek";
import CarPhoto from "@/components/CarPhoto";

const STATUS = {
  available: { label: "Available", cls: "bg-sign-fill text-white" },
  unavailable: { label: "Unavailable", cls: "bg-night text-white" },
  maintenance: { label: "Maintenance", cls: "bg-amber-soft text-amber-ink" },
  // booked by the logged-in user
  booked: { label: "Booked by you", cls: "bg-paint text-ink" },
  // booked by someone else, right now
  taken: { label: "Rented today", cls: "bg-night text-white" },
};

export default function CarCard({
  car,
  index = 0,
  bookedByMe = false,
  bookedNow = false,
}) {
  const { _id, name, pricePerDay, type, imageUrl, seats, location, status } =
    car;

  const st =
    STATUS[
      bookedByMe
        ? "booked"
        : bookedNow
          ? "taken"
          : STATUS[status]
            ? status
            : "available"
    ];

  const unavailable =
    !bookedByMe && ((status && status !== "available") || bookedNow);

  return (
    <Link href={`/cars/${_id}`} className="car-card group" onClick={() => setPeek(car)}>
      <ViewTransition name={`car-${_id}`} share="morph" default="none">
      <span className="car-photo">
        <CarPhoto
          src={imageUrl}
          alt={name}
          type={type}
          priority={index < 2}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          className={`transition-transform duration-700 ease-road group-hover:scale-[1.04] ${
            unavailable ? "grayscale-[70%]" : ""
          }`}
        />
        <span
          className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-sm font-semibold ${st.cls}`}
        >
          {st.label}
        </span>
      </span>
      </ViewTransition>

      <span className="mt-4 flex items-start justify-between gap-4">
        <span className="line-clamp-2 text-xl font-bold leading-snug group-hover:text-sign">
          {name}
        </span>
        <span className="shrink-0 text-soft">
          <b className="text-xl font-bold text-ink">
            ${Number(pricePerDay || 0).toLocaleString("en-US")}
          </b>{" "}
          a day
        </span>
      </span>
      <span className="mt-1 block truncate text-soft">
        {[type, seats && `${seats} seats`, location].filter(Boolean).join(", ")}
      </span>
    </Link>
  );
}
