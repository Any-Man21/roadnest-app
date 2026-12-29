"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CarPhoto from "@/components/CarPhoto";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import {
  addDays,
  deliveryWindow,
  diffDays,
  formatRange,
  parseKey,
  todayKey,
} from "@/lib/date";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000;

// JWT from Better Auth. The backend checks it with your JWKS.
async function authHeaders() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Your session expired. Please log in again.");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data.token}`,
  };
}

const STATE = {
  upcoming: {
    label: "Upcoming",
    dot: "bg-info",
    text: "text-info",
    border: "border-info/30",
    pulse: false,
  },
  ongoing: {
    label: "Ongoing",
    dot: "bg-go",
    text: "text-go",
    border: "border-go/30",
    pulse: true,
  },
  completed: {
    label: "Ride completed",
    dot: "bg-done",
    text: "text-done",
    border: "border-done/30",
    pulse: false,
  },
  cancelled: {
    label: "Ride canceled by owner",
    dot: "bg-brake",
    text: "text-brake",
    border: "border-brake/35",
    pulse: false,
  },
  removed: {
    label: "Car removed from service",
    dot: "bg-amber-ink",
    text: "text-amber-ink",
    border: "border-amber-ink/25",
    pulse: false,
  },
};

const TONE = {
  ok: "bg-go-soft text-go",
  info: "bg-info-soft text-info",
  muted: "text-soft",
};

function getState(booking, today) {
  if (booking.endDate < today) return "completed";
  if (booking.startDate <= today) return "ongoing";
  return "upcoming";
}

function timeLine(state, startDate, endDate, today) {
  if (state === "upcoming") {
    const n = diffDays(today, startDate);
    return n === 1 ? "Starts tomorrow" : `Starts in ${n} days`;
  }
  if (state === "ongoing") {
    const n = diffDays(today, endDate);
    if (n === 0) return "Ends today";
    return n === 1 ? "Ends tomorrow" : `Ends in ${n} days`;
  }
  return "Trip finished";
}

function formatLeft(ms) {
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function CheckIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function AlertIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </svg>
  );
}

function DateBlock({ label, dateKey, right = false }) {
  const d = parseKey(dateKey);
  return (
    <div className={`shrink-0 ${right ? "text-right" : ""}`}>
      <p className="text-xs font-semibold text-faint">
        {label}
      </p>
      <p
        className={`mt-1 flex items-baseline gap-1.5 ${right ? "justify-end" : ""}`}
      >
        <span className="text-3xl font-bold leading-none text-ink sm:text-4xl">
          {d.getDate()}
        </span>
        <span className="text-sm font-semibold text-sign">
          {d.toLocaleDateString("en-US", { month: "short" })}
        </span>
      </p>
      <p className="mt-1 text-xs text-soft">
        {d.toLocaleDateString("en-US", { weekday: "short", year: "numeric" })}
      </p>
    </div>
  );
}

function Star({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5z" />
    </svg>
  );
}

export default function Booked({
  booking,
  index = 0,
  onCancelled,
  onRated,
  onReceived,
  onRemoved,
}) {
  const {
    _id,
    carId,
    carName,
    carImage,
    carType,
    carLocation,
    pricePerDay,
    startDate,
    endDate,
    days,
    totalPrice,
    driverNeeded,
    specialNote,
    createdAt,
    deliveredAt,
    receivedAt,
    cancelledBy,
    carRemoved,
    rating = 0,
  } = booking;

  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  const [askReceived, setAskReceived] = useState(false);
  const [gotIt, setGotIt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState(0);

  // owner cancelled the ride, or the owner removed the car from the website
  const cancelledByOwner = cancelledBy === "owner";
  const removed = Boolean(carRemoved) && !cancelledByOwner;
  const dead = cancelledByOwner || removed;

  const today = todayKey();
  const stateKey = cancelledByOwner
    ? "cancelled"
    : removed
      ? "removed"
      : getState(booking, today);
  const st = STATE[stateKey];
  const done = stateKey === "completed";

  const delivered = Boolean(deliveredAt);
  const received = Boolean(receivedAt) || gotIt;
  const win = deliveryWindow(startDate, today);

  // free cancellation: 24h after the booking was made, and only before delivery
  const deadline = createdAt
    ? new Date(createdAt).getTime() + CANCEL_WINDOW_MS
    : 0;
  const msLeft = deadline - now;
  const canCancel = !dead && !done && !delivered && msLeft > 0;

  // tick while the window is open, so the countdown stays fresh
  useEffect(() => {
    if (!canCancel) return;
    const id = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(id);
  }, [canCancel]);

  const count = days || diffDays(startDate, endDate) + 1;
  const bookedOn = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  // the car page is gone when the car was removed, so no link there
  const CarLink = removed ? "div" : Link;
  const carLinkProps = removed
    ? {}
    : { href: `/cars/${carId}`, "aria-label": `View ${carName}` };

  // delivery row (shown until the ride is completed)
  let deliveryRow = null;
  if (!done && !dead) {
    if (received) {
      deliveryRow = {
        tone: "ok",
        text: "Safely delivered. You confirmed that you received the car.",
      };
    } else if (delivered && win === "open") {
      deliveryRow = { tone: "ask" };
    } else if (delivered) {
      deliveryRow = {
        tone: "info",
        text: "The owner marked your car as delivered.",
      };
    } else if (win === "open") {
      deliveryRow = {
        tone: "info",
        text: "Delivery day. Waiting for the owner to deliver your car.",
      };
    } else if (win === "before") {
      deliveryRow = {
        tone: "muted",
        text: `Delivery window: ${formatRange(startDate, addDays(startDate, 1))}`,
      };
    } else {
      deliveryRow = { tone: "muted", text: "The delivery window has ended." };
    }
  }

  async function handleCancel() {
    if (busy) return;
    setBusy(true);
    try {
      const headers = await authHeaders();
      // the server knows who you are from the token, so no userId is sent
      const res = await fetch(`${API_URL}/bookings/${_id}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }
      if (!res.ok)
        throw new Error(data.message || "Couldn’t cancel the booking.");

      toast.success("Booking cancelled. The dates are free again.");
      onCancelled?.(_id);
    } catch (err) {
      toast.error(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err.message,
      );
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  // clears a "canceled by owner" or "car removed" card
  async function handleRemove() {
    if (busy) return;
    setBusy(true);
    try {
      const headers = await authHeaders();
      const url = cancelledByOwner
        ? `${API_URL}/cancelled-bookings/${_id}`
        : `${API_URL}/bookings/${_id}`;
      const res = await fetch(url, { method: "DELETE", headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }
      if (!res.ok) throw new Error(data.message || "Couldn’t remove the card.");

      onRemoved?.(_id);
    } catch (err) {
      toast.error(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleReceived() {
    if (busy) return;
    setBusy(true);
    try {
      const headers = await authHeaders();
      const res = await fetch(`${API_URL}/bookings/${_id}/received`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }
      if (!res.ok)
        throw new Error(data.message || "Couldn’t confirm the delivery.");

      toast.success("Great! Marked as safely delivered.");
      setGotIt(true);
      setAskReceived(false);
      onReceived?.(_id, data.receivedAt);
    } catch (err) {
      toast.error(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err.message,
      );
      setAskReceived(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleRate(value) {
    if (busy) return;
    setBusy(true);
    try {
      const headers = await authHeaders();
      const res = await fetch(`${API_URL}/bookings/${_id}/rating`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ rating: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Your session expired. Please log in again.");
      }
      if (!res.ok)
        throw new Error(data.message || "Couldn’t save your rating.");

      toast.success(`Thanks! You rated this ride ${value}/5.`);
      onRated?.(_id, value);
    } catch (err) {
      toast.error(
        err instanceof TypeError
          ? "Can’t reach the server. Check your connection and try again."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }

  const shown = hover || rating;

  return (
    <div
      style={{ transitionDelay: `${Math.min(index, 8) * 70}ms` }}
      className="transition-all duration-500 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none"
    >
      <article
        className={`relative overflow-hidden rounded-2xl border bg-card ${st.border}`}
      >
        <div className="flex flex-col md:flex-row">
          {/* Photo */}
          <CarLink
            {...carLinkProps}
            className="group relative block aspect-[16/8] w-full shrink-0 overflow-hidden bg-plate md:aspect-auto md:w-56 lg:w-64"
          >
            <CarPhoto src={carImage} alt={carName} type={carType} sizes="(max-width: 768px) 100vw, 256px" className={done || dead ? "grayscale-[70%]" : ""} />

            <span
              className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-xs font-medium ${st.text}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${st.dot} ${st.pulse ? "animate-pulse" : ""}`}
              />
              {st.label}
            </span>
          </CarLink>

          {/* Trip details */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
            <div className="min-w-0">
              <CarLink
                {...(removed ? {} : { href: `/cars/${carId}` })}
                className={`block truncate text-xl font-bold text-ink ${
                  removed ? "" : "transition-colors hover:text-sign"
                }`}
              >
                {carName}
              </CarLink>
              <p className="mt-0.5 truncate text-sm text-soft">
                {[carType, carLocation].filter(Boolean).join(", ")}
              </p>
              <p className={`mt-1 text-xs font-medium ${st.text}`}>
                {cancelledByOwner
                  ? "This ride will not happen"
                  : removed
                    ? "This car is no longer on RoadNest"
                    : timeLine(stateKey, startDate, endDate, today)}
              </p>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <DateBlock label="Pick-up" dateKey={startDate} />

              <div
                className="flex min-w-0 flex-1 items-center gap-2"
                aria-hidden="true"
              >
                <span className="h-px flex-1 border-t border-dashed border-edge" />
                <span className="shrink-0 rounded-full border border-line bg-well px-2.5 py-1 text-xs font-medium text-soft">
                  {count} {count === 1 ? "day" : "days"}
                </span>
                <span className="h-px flex-1 border-t border-dashed border-edge" />
              </div>

              <DateBlock label="Drop-off" dateKey={endDate} right />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-soft">
              <span className="rounded-lg bg-well px-2.5 py-1">
                {driverNeeded === "Yes" ? "Driver included" : "Self-drive"}
              </span>
              {!dead && received ? (
                <span className="rounded-lg bg-go-soft px-2.5 py-1 font-medium text-go">
                  Safely delivered
                </span>
              ) : !dead && delivered ? (
                <span className="rounded-lg bg-info-soft px-2.5 py-1 font-medium text-info">
                  Delivered
                </span>
              ) : null}
              {specialNote && (
                <span className="max-w-full truncate rounded-lg bg-well px-2.5 py-1 italic text-soft">
                  “{specialNote}”
                </span>
              )}
            </div>
          </div>

          {/* Ticket stub */}
          <div className="relative flex shrink-0 flex-row items-center justify-between gap-4 border-t border-dashed border-edge bg-card px-5 py-4 md:w-52 md:flex-col md:items-stretch md:justify-center md:gap-5 md:border-l md:border-t-0">
            {/* ticket notches */}
            <span
              aria-hidden="true"
              className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-page"
            />
            <span
              aria-hidden="true"
              className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-page md:-bottom-3 md:-left-3 md:right-auto md:top-auto"
            />

            <div>
              <p className="text-xs font-semibold text-faint">
                Total
              </p>
              <p
                className={`text-3xl font-bold ${
                  dead ? "text-faint line-through" : "text-ink"
                }`}
              >
                ${Number(totalPrice || 0).toLocaleString("en-US")}
              </p>
              <p className="text-xs text-soft">
                ${pricePerDay}/day × {count} {count === 1 ? "day" : "days"}
              </p>
            </div>

            <div className="text-right md:text-left">
              <p className="text-xs font-semibold text-faint">
                Booking ID
              </p>
              <p className="tabular-nums text-sm text-ink">
                #{String(_id).slice(-6).toUpperCase()}
              </p>
              {bookedOn && (
                <p className="mt-1 text-xs text-faint">Booked {bookedOn}</p>
              )}
            </div>
          </div>
        </div>

        {/* Delivery row: owner delivered -> renter confirms "Received?" */}
        {deliveryRow &&
          (deliveryRow.tone === "ask" ? (
            <div className="flex flex-col gap-3 border-t border-dashed border-edge bg-info-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              {askReceived ? (
                <>
                  <p className="text-sm text-ink">
                    Did you receive the car?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setAskReceived(false)}
                      className="h-11 flex-1 rounded-lg border border-line bg-well px-4 text-sm font-semibold text-ink transition hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                    >
                      Not yet
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleReceived}
                      className="h-11 flex-1 rounded-lg bg-sign-fill px-4 text-sm font-semibold text-white transition hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                    >
                      {busy ? "Saving…" : "Yes, received"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-soft">
                    The owner says your car was delivered.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAskReceived(true)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-paint px-5 text-sm font-semibold text-ink transition hover:bg-paint-deep active:scale-[0.97] sm:w-auto"
                  >
                    Received?
                  </button>
                </>
              )}
            </div>
          ) : (
            <div
              className={`flex items-center gap-2 border-t border-dashed border-edge px-5 py-3 text-xs ${TONE[deliveryRow.tone]}`}
            >
              {deliveryRow.tone === "ok" && (
                <CheckIcon className="h-4 w-4 shrink-0" />
              )}
              <span>{deliveryRow.text}</span>
            </div>
          ))}

        {/* Footer: cancelled / removed notice, rating after the ride, or cancel during the first 24 hours */}
        {dead ? (
          <div
            className={`flex flex-col gap-3 border-t border-dashed border-edge px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
              cancelledByOwner ? "bg-brake-soft" : "bg-amber-soft"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border ${
                  cancelledByOwner
                    ? "border-brake/35 bg-brake-soft text-brake"
                    : "border-amber-ink/25 bg-amber-soft text-amber-ink"
                }`}
              >
                <AlertIcon />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {cancelledByOwner
                    ? "Ride canceled by owner"
                    : "Car removed from service"}
                </p>
                <p className="text-xs text-soft">
                  {cancelledByOwner
                    ? "The owner cancelled this ride. You can book again from the cars page."
                    : "The owner removed this car from RoadNest, so this booking can’t go ahead."}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              {cancelledByOwner && (
                <Link
                  href="/cars"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-paint px-4 text-sm font-semibold text-ink transition hover:bg-paint-deep active:scale-[0.97] sm:flex-none"
                >
                  Browse cars
                </Link>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                className="h-11 flex-1 rounded-lg border border-line bg-well px-4 text-sm font-semibold text-ink transition hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
              >
                {busy ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        ) : done ? (
          <div className="flex flex-col gap-3 border-t border-dashed border-edge bg-done-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-done/30 bg-done-soft text-done">
                <CheckIcon />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Ride completed
                </p>
                <p className="text-xs text-soft">
                  {rating
                    ? `You rated this ride ${rating}/5`
                    : "How was your ride?"}
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Rate your ride"
              onMouseLeave={() => setHover(0)}
              className="flex items-center gap-0.5"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                  disabled={busy}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => handleRate(n)}
                  className={`rounded p-0.5 transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60 ${
                    n <= shown ? "text-amber-ink" : "text-ink/25"
                  }`}
                >
                  <Star filled={n <= shown} />
                </button>
              ))}
            </div>
          </div>
        ) : canCancel ? (
          <div className="flex flex-col gap-3 border-t border-dashed border-edge px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            {confirming ? (
              <>
                <p className="text-sm text-soft">
                  Cancel this booking? The dates will be free for others.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirming(false)}
                    className="h-11 flex-1 rounded-lg border border-line bg-well px-4 text-sm font-semibold text-ink transition hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                  >
                    Keep booking
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCancel}
                    className="h-11 flex-1 rounded-lg bg-brake-fill px-4 text-sm font-semibold text-white transition hover:bg-brake-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                  >
                    {busy ? "Cancelling…" : "Yes, cancel"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 text-xs text-soft">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <span>
                    Free cancellation ends in{" "}
                    <span className="font-semibold text-ink">
                      {formatLeft(msLeft)}
                    </span>
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-brake/35 bg-brake-soft px-4 text-sm font-semibold text-brake transition hover:border-brake/35 hover:bg-brake-soft active:scale-[0.97] sm:w-auto"
                >
                  Cancel booking
                </button>
              </>
            )}
          </div>
        ) : null}
      </article>
    </div>
  );
}
