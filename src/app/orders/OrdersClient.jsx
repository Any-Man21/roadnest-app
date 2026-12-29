"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { todayKey } from "@/lib/date";
import Order from "@/components/Order";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const buttonClass =
  "btn btn-paint";

const usd = (n) =>
  `$${Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const isCompleted = (order, today) =>
  order.status === "completed" || order.endDate < today;

export default function OrdersPage() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;

  // Result is tagged with the user it belongs to, so one user's orders
  // can never flash on screen for another user.
  const [result, setResult] = useState({
    ownerId: null,
    orders: [],
    error: false,
  });

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function fetchOrders() {
      try {
        // Get JWT from Better Auth
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Failed to obtain authentication token");
        }

        // Send JWT to Express backend
        const res = await fetch(`${API_URL}/orders`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Failed to fetch your orders");
        }

        const orders = await res.json();

        setResult({
          ownerId: userId,
          orders,
          error: false,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Orders fetch error:", err);

          setResult({
            ownerId: userId,
            orders: [],
            error: true,
          });
        }
      }
    }

    fetchOrders();

    return () => controller.abort();
  }, [userId]);

  // "Car Delivered" pressed: show it on the card right away
  const handleDelivered = (id, deliveredAt) =>
    setResult((r) => ({
      ...r,
      orders: r.orders.map((o) =>
        o._id === id
          ? { ...o, deliveredAt: deliveredAt || new Date().toISOString() }
          : o,
      ),
    }));

  // ride cancelled by the owner: the order disappears
  const handleCancelled = (id) =>
    setResult((r) => ({
      ...r,
      orders: r.orders.filter((o) => o._id !== id),
    }));

  const waiting = isPending || (userId && result.ownerId !== userId);
  const hasList =
    !waiting && userId && !result.error && result.orders.length > 0;

  let content;
  let stats = null;

  if (waiting) {
    content = <OrderSkeleton />;
  } else if (!userId) {
    content = (
      <MessageCard
        title="Log in to see your orders"
        text="Orders from people renting your cars are private. Log in to view them."
      >
        <Link href="/login" className={`${buttonClass} mt-6`}>
          Log in
        </Link>
      </MessageCard>
    );
  } else if (result.error) {
    content = (
      <MessageCard
        title="Couldn’t load your orders"
        text="We can’t reach the server right now. Refresh the page to try again."
      />
    );
  } else if (result.orders.length === 0) {
    content = <EmptyOrders />;
  } else {
    const today = todayKey();

    // new and running orders first, finished orders last
    const sorted = [...result.orders].sort((a, b) => {
      const aDone = isCompleted(a, today);
      const bDone = isCompleted(b, today);
      if (aDone !== bDone) return aDone ? 1 : -1;
      return aDone
        ? b.startDate.localeCompare(a.startDate)
        : a.startDate.localeCompare(b.startDate);
    });

    let earned = 0;
    let pending = 0;
    for (const o of sorted) {
      const amount = Number(o.ownerEarning) || 0;
      if (isCompleted(o, today)) earned += amount;
      else pending += amount;
    }
    stats = {
      count: sorted.length,
      earned: Math.round(earned * 100) / 100,
      pending: Math.round(pending * 100) / 100,
    };

    content = (
      <div className="grid grid-cols-1 gap-6">
        {sorted.map((order, i) => (
          <Order
            key={order._id}
            order={order}
            index={i}
            onDelivered={handleDelivered}
            onCancelled={handleCancelled}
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
                My{" "}
                Orders
              </h1>
              <p className="mt-3 text-sm text-soft sm:text-base">
                People renting your cars. The platform keeps 10% of each order.
              </p>
            </div>

            {hasList && (
              <Link
                href="/add-car"
                className={`${buttonClass} w-full sm:w-auto`}
              >
                List a car
              </Link>
            )}
          </header>

          {stats && (
            <div className="mt-6 grid grid-cols-3 gap-3 transition-all duration-500 ease-out starting:translate-y-3 starting:opacity-0">
              <StatTile label="Orders" value={String(stats.count)} />
              <StatTile label="Pending" value={usd(stats.pending)} />
              <StatTile label="Total earned" value={usd(stats.earned)} accent />
            </div>
          )}

          <section className="mt-8 sm:mt-10">{content}</section>
        </div>
      </main>
    </>
  );
}

function StatTile({ label, value, accent = false }) {
  return (
    <div
      className={`min-w-0 rounded-2xl border px-3 py-3 sm:px-5 sm:py-4 ${
        accent
          ? "border-go/30 bg-go-soft"
          : "border-line bg-card"
      }`}
    >
      <p className="text-xs font-semibold text-soft sm:text-xs">
        {label}
      </p>
      <p
        className={`mt-1 truncate text-lg font-bold sm:text-2xl ${
          accent ? "text-go" : "text-ink"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-2xl border border-line bg-card"
        >
          <div className="flex items-center gap-4 p-5">
            <div className="h-20 w-32 rounded-xl bg-well" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-1/2 rounded bg-ink/10" />
              <div className="h-4 w-1/3 rounded bg-well" />
            </div>
          </div>
          <div className="mx-5 mb-5 h-24 rounded-xl bg-well" />
          <div className="h-20 bg-card" />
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

function EmptyOrders() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-card px-6 py-12 text-center transition-all duration-500 ease-out starting:translate-y-3 starting:opacity-0">
      <div className="relative mx-auto mb-6 grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-go-soft motion-reduce:animate-none" />
        <span className="relative grid h-20 w-20 place-items-center rounded-full border border-go/35 bg-go-soft text-go">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-9 w-9"
            aria-hidden="true"
          >
            <path d="M6 7h12l1 13H5L6 7z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
        </span>
      </div>

      <h2 className="text-2xl font-bold">No orders yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-soft sm:text-base">
        When someone books one of your cars, the order shows up here.
      </p>
      <Link href="/add-car" className={`${buttonClass} mt-6`}>
        Add a Car
      </Link>
    </div>
  );
}
