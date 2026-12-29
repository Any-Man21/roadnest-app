"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import CarPhoto from "@/components/CarPhoto";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import {
  MAX_DAYS,
  addDays,
  diffDays,
  formatShort,
  parseKey,
  toKey,
  todayKey,
} from "@/lib/date";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const triggerOn = "btn btn-paint w-full";
const triggerOff =
  "btn w-full cursor-not-allowed bg-well text-soft";

const fieldClass =
  "w-full rounded-lg border border-line bg-field text-sm text-ink outline-none transition focus:border-sign focus:ring-2 focus:ring-sign/25 placeholder:text-faint";

/* ---------- Range calendar: plain React, no library ---------- */
function RangeCalendar({ start, end, onChange, bookedRanges }) {
  const minStart = addDays(todayKey(), 1); // earliest pick-up = tomorrow
  const first = parseKey(minStart);
  const firstIndex = first.getFullYear() * 12 + first.getMonth();

  const [view, setView] = useState({
    y: first.getFullYear(),
    m: first.getMonth(),
  });
  const [hover, setHover] = useState(null);

  const viewIndex = view.y * 12 + view.m;
  const goTo = (delta) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const isBooked = (key) =>
    bookedRanges.some((r) => key >= r.startDate && key <= r.endDate);
  const isBlocked = (key) => key < minStart || isBooked(key);

  // can `key` be the last day of a range that starts at `from`?
  const canEnd = (from, key) => {
    if (key < from || diffDays(from, key) + 1 > MAX_DAYS) return false;
    for (let k = from; k <= key; k = addDays(k, 1)) {
      if (isBooked(k)) return false;
    }
    return true;
  };

  const pick = (key) => {
    if (isBlocked(key)) return;
    if (start && !end && canEnd(start, key)) onChange({ start, end: key });
    else onChange({ start: key, end: null });
  };

  // while choosing the drop-off, preview the range under the mouse
  const last = end || (start && hover && canEnd(start, hover) ? hover : null);

  const firstDow = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toKey(new Date(view.y, view.m, i + 1)),
    ),
  ];

  return (
    <div className="rounded-2xl border border-line bg-card p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goTo(-1)}
          disabled={viewIndex <= firstIndex}
          aria-label="Previous month"
          className="grid h-11 w-11 place-items-center rounded-lg text-soft transition hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <p className="text-sm font-semibold text-ink">
          {MONTHS[view.m]} {view.y}
        </p>

        <button
          type="button"
          onClick={() => goTo(1)}
          disabled={viewIndex - firstIndex >= 11}
          aria-label="Next month"
          className="grid h-11 w-11 place-items-center rounded-lg text-soft transition hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-faint">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((key, i) => {
          if (!key) return <span key={`blank-${i}`} />;

          const booked = isBooked(key);
          const blocked = isBlocked(key);
          const isEdge = key === start || key === last;
          const inRange = start && last && key >= start && key <= last;
          const tooFar = start && !end && !blocked && !canEnd(start, key);

          let cls = "text-ink hover:bg-ink/10";
          if (booked) {
            cls =
              "cursor-not-allowed bg-brake-soft text-brake/60 line-through";
          } else if (blocked) {
            cls = "cursor-not-allowed text-ink/25";
          } else if (isEdge) {
            cls =
              "bg-paint font-semibold text-ink hover:bg-paint-deep";
          } else if (inRange) {
            cls = "bg-sign-soft text-ink";
          } else if (tooFar) {
            cls = "text-faint hover:bg-ink/10";
          }

          return (
            <button
              key={key}
              type="button"
              disabled={blocked}
              onClick={() => pick(key)}
              onMouseEnter={() => setHover(key)}
              onMouseLeave={() => setHover(null)}
              title={booked ? "Already booked" : undefined}
              aria-label={`${parseKey(key).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}${booked ? ", already booked" : ""}`}
              className={`h-11 rounded-lg text-base transition ${cls}`}
            >
              {Number(key.slice(8))}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-soft">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-paint" /> Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-brake" /> Booked
        </span>
      </div>
    </div>
  );
}

/* ---------- Booking button + modal ---------- */
export default function BookingCardForm({
  carId,
  carName,
  price,
  imageURL,
  location,
  type,
  status,
  bookedRanges = [],
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState({ start: null, end: null });
  const [formData, setFormData] = useState({
    driverNeeded: "No",
    specialNote: "",
  });

  const available = !status || status === "available";
  const days =
    range.start && range.end ? diffDays(range.start, range.end) + 1 : 0;
  const total = days * Number(price || 0);

  // lock page scroll + close on Escape while the modal is open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && !loading && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, loading]);

  const openModal = () => {
    setRange({ start: null, end: null });
    setIsOpen(true);
  };
  const closeModal = () => {
    if (!loading) setIsOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  async function handleBooking(e) {
    e.preventDefault();
    if (loading) return;

    if (!user) {
      toast.error("Please log in to book a car.");
      return;
    }
    if (!range.start || !range.end) {
      toast.error("Please pick your pick-up and drop-off dates.");
      return;
    }

    setLoading(true);

    try {
      // JWT from Better Auth. The backend checks it with your JWKS.
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Your session expired. Please log in again.");
      }

      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({
          carId,
          startDate: range.start,
          endDate: range.end,
          driverNeeded: formData.driverNeeded,
          specialNote: formData.specialNote,
          // userId is not sent. The server reads it from the token.
          userName: user.name || "",
          userEmail: user.email || "",
          userImage: user.image || "",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }
      if (res.status === 409) {
        // someone booked those days first: reload the blocked dates
        toast.error(data.message || "Those dates are already booked.");
        setRange({ start: null, end: null });
        router.refresh();
        return;
      }
      if (!res.ok) {
        throw new Error(
          data.message || "Something went wrong. Please try again.",
        );
      }

      toast.success(
        `${carName} booked for ${days} ${days === 1 ? "day" : "days"}!`,
      );
      setIsOpen(false);
      setRange({ start: null, end: null });
      setFormData({ driverNeeded: "No", specialNote: "" });
      router.refresh(); // re-fetch the car so the new booked dates show
    } catch (err) {
      toast.error(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err.message,
      );
    } finally {
      setLoading(false);
    }
  }

  /* what the user sees on the car page */
  let trigger;
  if (isPending) {
    trigger = (
      <button type="button" disabled className={triggerOff}>
        Loading…
      </button>
    );
  } else if (!user) {
    trigger = (
      <Link href="/login" className={triggerOn}>
        Log in to book
      </Link>
    );
  } else if (!available) {
    trigger = (
      <button type="button" disabled className={triggerOff}>
        Not available
      </button>
    );
  } else {
    trigger = (
      <button type="button" onClick={openModal} className={triggerOn}>
        Choose your days
      </button>
    );
  }

  const modal = (
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-scrim "
        onClick={closeModal}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="relative max-h-[92dvh] overscroll-contain w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-page p-5 transition-all duration-300 ease-out starting:translate-y-6 starting:opacity-0 sm:rounded-2xl sm:p-6"
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close"
          className="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-lg text-soft transition hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-6 w-6"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <h2 id="booking-title" className="pr-8 text-2xl font-bold text-ink">
          Confirm booking
        </h2>

        {/* car summary (props drilled from the car page) */}
        <div className="mb-5 mt-4 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg">
            <CarPhoto src={imageURL} type={type} sizes="80px" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-ink">{carName}</p>
            <p className="truncate text-xs text-soft">
              {[type, location].filter(Boolean).join(", ")}
            </p>
            <p className="text-sm font-semibold text-ink">
              ${price}
              <span className="text-xs font-normal text-soft"> /day</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleBooking} className="space-y-5">
          {/* Dates */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-ink">
              Rental dates
            </label>
            <p className="-mt-1 text-xs text-soft">
              Pick up to {MAX_DAYS} days. The earliest pick-up is tomorrow.
            </p>
            <RangeCalendar
              start={range.start}
              end={range.end}
              onChange={setRange}
              bookedRanges={bookedRanges}
            />
          </div>

          {/* Summary */}
          <div className="space-y-1.5 rounded-xl border border-line bg-card p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-soft">Pick-up</span>
              <span className="font-medium text-ink">
                {range.start ? formatShort(range.start) : "Select a date"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-soft">Drop-off</span>
              <span className="font-medium text-ink">
                {range.end ? formatShort(range.end) : "Select a date"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-soft">Duration</span>
              <span className="font-medium text-ink">
                {days ? `${days} ${days === 1 ? "day" : "days"}` : "-"}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <span className="text-soft">Total</span>
              <span className="text-lg font-bold text-ink">
                {days ? `$${total.toLocaleString("en-US")}` : "-"}
              </span>
            </div>
          </div>

          {/* Driver Needed */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-ink">
              Driver Needed?
            </label>
            <select
              name="driverNeeded"
              value={formData.driverNeeded}
              onChange={handleChange}
              className={`${fieldClass} h-11 px-3`}
            >
              <option value="No">No, I will drive</option>
              <option value="Yes">Yes, I need a driver</option>
            </select>
          </div>

          {/* Special Note */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-ink">
              Special Note
            </label>
            <textarea
              name="specialNote"
              value={formData.specialNote}
              onChange={handleChange}
              maxLength={500}
              placeholder="Any specific requests or pickup details..."
              rows="3"
              className={`${fieldClass} p-3`}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !days}
            className="h-12 w-full rounded-xl bg-paint text-sm font-bold text-ink transition hover:cursor-pointer hover:bg-paint-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin text-ink"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.918l3-2.627z"
                  />
                </svg>
                Booking your car…
              </span>
            ) : days ? (
              `Confirm booking, $${total.toLocaleString("en-US")}`
            ) : (
              "Pick your dates"
            )}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: "42%" }}
        toastOptions={{ className: "rn-toast" }}
      />

      {trigger}

      {/* portal: modal always sits on top of the page, never trapped by a parent */}
      {isOpen && createPortal(modal, document.body)}
    </>
  );
}
