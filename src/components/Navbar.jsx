"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import ThemeSwitch from "@/components/ThemeSwitch";
import Logo from "@/components/Logo";
import "./navbar.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Explore Cars", href: "/cars" },
  { label: "Add Car", href: "/add-car" },
  { label: "My Bookings", href: "/my-bookings" },
  { label: "My Added Cars", href: "/my-added-cars" },
  { label: "Orders", href: "/orders" },
];

function OrderBadge({ count }) {
  if (!count || count <= 0) return null;
  return (
    <span className="rn-badge">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> new</span>
    </span>
  );
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function Avatar({ user, name, large = false }) {
  const [failed, setFailed] = useState(false);
  const cls = `rn-avatar ${large ? "rn-avatar-lg" : ""}`;
  if (user?.image && !failed) {
    return (
      <img
        src={user.image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cls}
      />
    );
  }
  return (
    <span className={cls} aria-hidden="true">
      {(name || "?").charAt(0).toUpperCase()}
    </span>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [orderCount, setOrderCount] = useState(0);
  const [lastSeenCount, setLastSeenCount] = useState(0);
  const [mounted, setMounted] = useState(false);
  const burgerRef = useRef(null);
  const closeRef = useRef(null);
  const cancelRef = useRef(null);

  const { data: session, isPending } = authClient.useSession();

  // The server always renders the loading state. Session data is used only after
  // the browser has mounted, so the first browser render matches the server HTML.
  const ready = mounted && !isPending;
  const user = ready ? session?.user : null;
  const name = user?.name || user?.email?.split("@")[0] || "User";

  useEffect(() => {
    setMounted(true);
  }, []);

  // Load the 'last seen' count from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("rn_last_seen_orders");
    if (saved) setLastSeenCount(parseInt(saved, 10));
  }, []);

  // Polling logic to update order count
  useEffect(() => {
    if (!user?.id) return;

    async function updateOrderCount() {
      if (document.hidden) return; // nobody is looking, save the request
      try {
        const res = await fetch(
          `${API_URL}/orders?ownerId=${encodeURIComponent(user.id)}`,
        );
        if (res.ok) {
          const data = await res.json();
          const count = Array.isArray(data) ? data.length : 0;
          setOrderCount(count);
        }
      } catch (e) {
        console.error("Order fetch failed", e);
      }
    }

    updateOrderCount();
    const interval = setInterval(updateOrderCount, 10000);
    return () => clearInterval(interval);
  }, [user?.id]);

  // MARK AS READ: When user visits the orders page, save the current count
  useEffect(() => {
    if (pathname === "/orders" && orderCount > 0) {
      setLastSeenCount(orderCount);
      localStorage.setItem("rn_last_seen_orders", String(orderCount));
    }
  }, [pathname, orderCount]);

  // Calculate unread orders (only show if total > what we last saw)
  const unreadCount =
    orderCount > lastSeenCount ? orderCount - lastSeenCount : 0;

  function handleLogout() {
    setConfirmOpen(true);
  }

  // logout

  async function confirmLogout() {
    setLoggingOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        console.error("Logout failed:", error);
        return;
      }

      setConfirmOpen(false);

      // Hard redirect to login page
      window.location.replace("/");
    } finally {
      setLoggingOut(false);
    }
  }

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");
  const closeDrawer = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) burgerRef.current?.focus();
  };

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && closeDrawer(true);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!confirmOpen) return;
    cancelRef.current?.focus();
    const onKey = (e) =>
      e.key === "Escape" && !loggingOut && setConfirmOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmOpen, loggingOut]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1080px)");
    const onChange = (e) => !e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="rn-header">
      <div className="rn-bar">
        <Link href="/" className="rn-brand">
          <Logo />
        </Link>

        <nav
          id="rn-drawer"
          className={`rn-links ${open ? "rn-open" : ""}`}
          aria-label="Primary"
        >
          <div className="rn-drawer-head">
            <Link href="/" className="rn-brand" onClick={() => closeDrawer()}>
              <Logo />
            </Link>
            <button
              ref={closeRef}
              type="button"
              className="rn-icon-btn"
              aria-label="Close menu"
              onClick={() => closeDrawer(true)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {user && (
            <div className="rn-user-card">
              <Link href="/profile">
                <Avatar user={user} name={name} large />
              </Link>
              <div className="rn-user-meta">
                <strong>{name}</strong>
                {user.email && <span>{user.email}</span>}
              </div>
            </div>
          )}

          {NAV_ITEMS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`rn-link ${isActive(href) ? "rn-active" : ""}`}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => closeDrawer()}
            >
              {label}
              {label === "Orders" && <OrderBadge count={unreadCount} />}
            </Link>
          ))}

          {ready && !user && (
            <Link
              href="/register"
              className="rn-login rn-login-drawer"
              onClick={() => closeDrawer()}
            >
              <UserIcon />
              Log in or sign up
            </Link>
          )}

          {/* phones and tablets: the bar has no room for this button */}
          {user && (
            <button
              type="button"
              className="rn-logout rn-logout-drawer"
              onClick={() => {
                closeDrawer();
                handleLogout();
              }}
            >
              <LogoutIcon />
              Log out
            </button>
          )}
        </nav>

        <div className="rn-actions">
          <ThemeSwitch />
          {!ready ? (
            <div className="rn-skel" aria-hidden="true" />
          ) : user ? (
            <>
              <Link href="/profile" className="rn-user" title="Your profile">
                <Avatar user={user} name={name} />
                <span className="rn-user-name">{name}</span>
              </Link>
              <button
                type="button"
                className="rn-logout rn-logout-bar"
                onClick={handleLogout}
              >
                <LogoutIcon />
                <span className="rn-logout-text">Log out</span>
              </button>
            </>
          ) : (
            <Link href="/register" className="rn-login rn-login-bar">
              <UserIcon />
              Log in or sign up
            </Link>
          )}

          <button
            ref={burgerRef}
            type="button"
            className="rn-burger"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="rn-drawer"
            onClick={() => setOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <OrderBadge count={unreadCount} />
          </button>
        </div>
      </div>

      <div
        className={`rn-overlay ${open ? "rn-open" : ""}`}
        onClick={() => closeDrawer(true)}
      />

      {confirmOpen && (
        <div
          className="rn-modal-backdrop"
          onClick={() => !loggingOut && setConfirmOpen(false)}
        >
          <div
            className="rn-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="rn-logout-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rn-modal-icon">
              <LogoutIcon />
            </div>
            <h2 id="rn-logout-title" className="rn-modal-title">Log out?</h2>
            <p className="rn-modal-text">
              You will need to log in again to book or list a car.
            </p>
            <div className="rn-modal-actions">
              <button
                ref={cancelRef}
                type="button"
                className="rn-modal-btn"
                disabled={loggingOut}
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rn-modal-btn rn-modal-danger"
                disabled={loggingOut}
                onClick={confirmLogout}
              >
                {loggingOut ? "Logging out…" : "Yes, log out"}
              </button>
            </div>
          </div>
        </div>
      )}

    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <div
          className="rn-header"
          style={{ height: "68px" }}
        />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
