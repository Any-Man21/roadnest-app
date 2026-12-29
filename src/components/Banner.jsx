"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import RoadStage from "@/components/road/RoadStage";
import SideCar from "@/components/road/SideCar";
import CarPhoto from "@/components/CarPhoto";
import { CAR_TYPES, typeById } from "@/lib/carTypes";
import { setPeek } from "@/lib/peek";
import "./banner.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FIRST = "Sports";
const TOUR_MS = 5200;

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/* Defined outside Banner, so it is not rebuilt on every keystroke */
function Suggestions({ loading, cars, onSelect, onViewAll }) {
  if (cars.length === 0) {
    return (
      <p className="px-4 py-6 text-soft" role="status">
        {loading
          ? "Looking through the cars…"
          : "No cars match that. Try another name or type."}
      </p>
    );
  }
  return (
    <div className={loading ? "opacity-60" : undefined}>
      <ul>
        {cars.map((car) => (
          <li key={car._id}>
            <button
              type="button"
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-well"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelect(car)}
            >
              <span className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-md bg-well">
                <CarPhoto src={car.imageUrl} type={car.type} sizes="80px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{car.name}</span>
                <span className="block truncate text-sm text-soft">
                  {[car.type, car.location].filter(Boolean).join(", ")}
                </span>
              </span>
              <span className="shrink-0 text-sm text-soft">
                <b className="text-base font-bold text-ink">
                  ${Number(car.pricePerDay || 0).toLocaleString("en-US")}
                </b>{" "}
                a day
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="w-full border-t border-line px-4 py-3 text-left font-semibold text-sign hover:bg-well"
        onClick={onViewAll}
      >
        See every match
      </button>
    </div>
  );
}

const heroFocus = (w, h) =>
  w >= 900
    ? { x: 0.665, y: 0.52, size: 0.47 }
    : w > h
      ? { x: 0.68, y: 0.55, size: 0.5 }
      : { x: 0.5, y: 0.555, size: 0.98 };

export default function Banner() {
  const router = useRouter();
  const searchRef = useRef(null);
  const railRef = useRef(null);
  const stageRef = useRef(null);
  const sheetInputRef = useRef(null);
  const openerRef = useRef(null);
  const dragRef = useRef(null);

  const [form, setForm] = useState({ q: "", type: "" });
  const [shown, setShown] = useState(FIRST);
  const [touring, setTouring] = useState(true);
  const [driving, setDriving] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const hasQuery = Boolean(form.q.trim() || form.type);
  const place = typeById(shown);
  const cta = form.q.trim()
    ? "Search cars"
    : form.type
      ? `See ${typeById(form.type).plural.toLowerCase().replace("suvs", "SUVs")}`
      : "See all cars";

  const searchURL = () => {
    const params = new URLSearchParams();
    if (form.q.trim()) params.set("search", form.q.trim());
    if (form.type) params.set("type", form.type);
    const qs = params.toString();
    return `/cars${qs ? `?${qs}` : ""}`;
  };

  // Before anyone touches the picker, drive once through every type.
  useEffect(() => {
    if (!touring || !driving) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden || window.scrollY > window.innerHeight * 0.7) return;
      setShown((cur) => {
        const i = CAR_TYPES.findIndex((t) => t.id === cur);
        return CAR_TYPES[(i + 1) % CAR_TYPES.length].id;
      });
    }, TOUR_MS);
    return () => clearInterval(id);
  }, [touring, driving]);

  // Live suggestions: wait 300ms after the last keystroke
  useEffect(() => {
    if (!isFocused && !isSheetOpen) return;

    if (!hasQuery) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams();
        if (form.q.trim()) params.set("search", form.q.trim());
        if (form.type) params.set("type", form.type);
        params.set("limit", "6");

        const res = await fetch(`${API_URL}/cars?${params}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Unable to search cars");

        const data = await res.json();
        setSuggestions(Array.isArray(data) ? data.slice(0, 6) : []);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.q, form.type, isFocused, isSheetOpen, hasQuery]);

  // Click outside the search closes the suggestions
  useEffect(() => {
    if (!isFocused) return;
    const onDown = (e) => {
      if (!searchRef.current?.contains(e.target)) setIsFocused(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [isFocused]);

  const closeSheet = useCallback(() => {
    setIsSheetOpen(false);
    openerRef.current?.focus({ preventScroll: true });
  }, []);

  // Esc closes everything
  useEffect(() => {
    if (!isFocused && !isSheetOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setIsFocused(false);
      if (isSheetOpen) closeSheet();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isFocused, isSheetOpen, closeSheet]);

  // Lock page scroll while the phone search is open
  useEffect(() => {
    if (!isSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetInputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isSheetOpen]);

  const go = (url) => {
    setIsFocused(false);
    setIsSheetOpen(false);
    router.push(url);
  };
  const onSubmit = (e) => {
    e.preventDefault();
    go(searchURL());
  };

  const pick = (id) => {
    setTouring(false);
    setForm((prev) => ({ ...prev, type: id }));
    if (id) setShown(id);
  };

  // keep the shown type in view inside the rail, without moving the page
  useEffect(() => {
    const rail = railRef.current;
    const el = rail?.querySelector(`[data-type="${form.type || (touring ? shown : "")}"]`);
    if (!el || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollTo({
      left: el.offsetLeft - (rail.clientWidth - el.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [shown, form.type, touring]);

  // Dragging sideways walks around the car. Vertical swipes still scroll.
  const onDragStart = (e) => {
    dragRef.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setTouring(false);
  };
  const onDragMove = (e) => {
    if (dragRef.current === null) return;
    stageRef.current?.turn((e.clientX - dragRef.current) * 0.0075);
    dragRef.current = e.clientX;
  };
  const onDragEnd = () => {
    dragRef.current = null;
  };

  // The car pulls away as the page scrolls past
  useEffect(() => {
    const onScroll = () =>
      stageRef.current?.leave((window.scrollY - 60) / (window.innerHeight * 0.75));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const suggestionProps = {
    loading,
    cars: suggestions,
    onSelect: (car) => {
      setPeek(car);
      go(`/cars/${car._id}`);
    },
    onViewAll: () => go(searchURL()),
  };

  return (
    <section
      className={`hero ${place.dark ? "hero-dark" : ""}`}
      style={{ "--veil-day": place.sky[0], "--veil-night": typeById(shown, true).sky[0] }}
    >
      <RoadStage
        ref={stageRef}
        type={shown}
        driving={driving}
        focus={heroFocus}
        intro
        className="hero-stage"
      />

      <div className="hero-veil" aria-hidden="true" />
      <div
        className="hero-drag"
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        aria-hidden="true"
      />

      <div className="wrap hero-copy">
        <h1 className="badge-type hero-title">
          <span className="hero-rise">
            <span>The right car for</span>
          </span>{" "}
          <span className="hero-rise">
            <span>the road ahead</span>
          </span>
        </h1>
        <p className="hero-line" key={shown}>
          <strong>{place.plural}.</strong> {place.line}
        </p>
      </div>

      <div className="wrap hero-panel-wrap">
        <button
          type="button"
          className="hero-pause"
          onClick={() => setDriving((d) => !d)}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            {driving ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M8 5l11 7-11 7z" />
            )}
          </svg>
          <span className="sr-only">
            {driving ? "Pause the animation" : "Play the animation"}
          </span>
        </button>

        <div className="hero-panel" ref={searchRef}>
          <div
            ref={railRef}
            className="rail"
            role="radiogroup"
            aria-label="Car type"
          >
            {[{ id: "", plural: "Any car" }, ...CAR_TYPES].map((t) => {
              const chosen = form.type === t.id;
              return (
                <button
                  key={t.id || "any"}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  data-type={t.id}
                  data-shown={touring && !form.type && t.id === shown}
                  className="rail-item"
                  onClick={() => pick(t.id)}
                >
                  {t.id ? (
                    <SideCar type={t.id} className="rail-car" />
                  ) : (
                    <span className="rail-any" aria-hidden="true">
                      <SideCar type="Hatchback" />
                      <SideCar type="Van" />
                    </span>
                  )}
                  <span>{t.id || "Any car"}</span>
                </button>
              );
            })}
          </div>

          <form className="hero-search" onSubmit={onSubmit} role="search">
            <label className="hero-field">
              <SearchIcon />
              <span className="sr-only">Car name</span>
              <input
                type="text"
                autoComplete="off"
                placeholder="Search by name, like Corolla"
                value={form.q}
                onFocus={() => setIsFocused(true)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, q: e.target.value }))
                }
              />
              {form.q && (
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-full hover:bg-well"
                  aria-label="Clear search"
                  onClick={() => setForm((prev) => ({ ...prev, q: "" }))}
                >
                  <CloseIcon />
                </button>
              )}
            </label>
            <button
              ref={openerRef}
              type="button"
              className="hero-field hero-field-phone"
              onClick={() => setIsSheetOpen(true)}
            >
              <SearchIcon />
              <span className="truncate">{form.q || "Search by name"}</span>
            </button>
            <button type="submit" className="btn btn-paint hero-go">
              {cta}
            </button>

            {isFocused && form.q.trim() && (
              <div className="hero-suggest">
                <Suggestions {...suggestionProps} />
              </div>
            )}
          </form>
        </div>
      </div>

      {isSheetOpen && (
        <div
          className="sheet-back"
          onClick={(e) => e.target === e.currentTarget && closeSheet()}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Search cars"
          >
            <form onSubmit={onSubmit} role="search">
              <div className="flex items-center gap-2 p-3">
                <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-lg border border-edge bg-field px-3">
                  <SearchIcon />
                  <span className="sr-only">Car name</span>
                  <input
                    ref={sheetInputRef}
                    type="text"
                    enterKeyHint="search"
                    autoComplete="off"
                    placeholder="Corolla, Tesla, HiAce"
                    className="h-full min-w-0 flex-1 bg-transparent outline-none"
                    value={form.q}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, q: e.target.value }))
                    }
                  />
                </label>
                <button
                  type="button"
                  className="grid size-12 place-items-center rounded-lg hover:bg-well"
                  aria-label="Close search"
                  onClick={closeSheet}
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="sheet-list">
                {hasQuery ? (
                  <Suggestions {...suggestionProps} />
                ) : (
                  <p className="px-4 py-6 text-soft">
                    Type a car name to see what is free to rent.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
