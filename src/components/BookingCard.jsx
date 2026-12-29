"use client";

import BookingCardForm from "./BookingCardForm";
import { formatRange } from "@/lib/date";

const STATUS_STYLE = {
  available: {
    label: "Available",
    cls: "bg-go-soft text-go border-go/30",
  },
  unavailable: {
    label: "Unavailable",
    cls: "bg-brake-soft text-brake border-brake/35",
  },
  maintenance: {
    label: "Maintenance",
    cls: "bg-amber-soft text-amber-ink border-amber-ink/25",
  },
};

export default function BookingCard({ car }) {
  const {
    _id,
    name,
    pricePerDay,
    status,
    imageUrl,
    location,
    type,
    bookedRanges = [],
  } = car;

  const st = STATUS_STYLE[status] || STATUS_STYLE.available;
  const shown = bookedRanges.slice(0, 3);
  const extra = bookedRanges.length - shown.length;

  return (
    <div
      className="p-6 rounded-2xl bg-card border border-line"
    >
      <div className="flex justify-between items-start gap-3 mb-6">
        <div className="min-w-0">
          <h3 className="text-xl font-bold text-ink truncate">{name}</h3>
          <p className="text-soft text-sm">Rent by the day, up to 7 days</p>
        </div>
        <span
          className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border ${st.cls}`}
        >
          {st.label}
        </span>
      </div>

      <div className="bg-well rounded-2xl p-4 mb-6 border border-line">
        <div className="flex justify-between items-center">
          <span className="text-soft text-sm">Price per day</span>
          <div className="text-right">
            <span className="text-3xl font-bold text-ink">
              ${pricePerDay}
            </span>
            <span className="text-faint text-xs ml-1">a day</span>
          </div>
        </div>
      </div>

      {bookedRanges.length > 0 && (
        <div className="mb-6 rounded-2xl border border-brake/35 bg-brake-soft p-4">
          <p className="text-xs font-semibold tracking-wider text-brake">
            Already booked
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {shown.map((r) => (
              <span
                key={r.startDate}
                className="rounded-lg bg-card px-2.5 py-1 text-xs text-brake"
              >
                {formatRange(r.startDate, r.endDate)}
              </span>
            ))}
            {extra > 0 && (
              <span className="rounded-lg bg-well px-2.5 py-1 text-xs text-soft">
                +{extra} more
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-faint">
            These dates are blocked in the calendar.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <BookingCardForm
          carId={_id}
          carName={name}
          price={pricePerDay}
          imageURL={imageUrl}
          location={location}
          type={type}
          status={status}
          bookedRanges={bookedRanges}
        />
      </div>
      <p className="text-center text-xs text-faint mt-4">
        Free to cancel within 24 hours of booking.
      </p>
    </div>
  );
}
