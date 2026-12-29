"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import CarPhoto from "@/components/CarPhoto";
import SideCar from "@/components/road/SideCar";
import CarLoader from "@/components/CarLoader";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import toast, { Toaster } from "react-hot-toast";

const VIBES = [
  {
    title: "The executive",
    car: "Mercedes S-Class",
    type: "Luxury",
    paint: "#e7c3b4",
    desc: "Sophisticated, powerful, and always in control.",
  },
  {
    title: "The explorer",
    car: "Jeep Wrangler",
    type: "SUV",
    paint: "#f0b48f",
    desc: "Fearless, adventurous, and loves the open trail.",
  },
  {
    title: "The speedster",
    car: "Porsche 911",
    type: "Sports",
    paint: "#ffc629",
    desc: "Fast, precise, and lives for the adrenaline.",
  },
  {
    title: "The urbanite",
    car: "Tesla Model 3",
    type: "Electric",
    paint: "#dfe9ea",
    desc: "Modern, sustainable, and tech-forward.",
  },
];
const vibeFor = (id) => VIBES[id ? id.charCodeAt(0) % VIBES.length : 0];

const field =
  "h-12 w-full rounded-[0.6rem] border border-edge bg-field px-4 text-base outline-none focus:border-sign focus:ring-2 focus:ring-sign/25";

const noSubscribe = () => () => {};

export default function ProfilePage() {
  // The navbar may already hold the session when this hydrates, so the first
  // client render has to match the server's loading state.
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    image: "",
    isDriver: false,
  });

  // Sync form with user data when session loads
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        image: user.image || "",
        isDriver: user.isDriver || false,
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const { data, error } = await authClient.updateUser({
        name: formData.name,
        image: formData.image,
        // Note: custom fields are passed in a specific way depending on better-auth version,
        // usually as top level if defined in additionalFields
        isDriver: formData.isDriver,
      });

      if (error) throw new Error(error.message);

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    }
  };

  if (!hydrated || isPending) return <CarLoader label="Loading your profile" />;
  if (!user)
    return (
      <main>
        <div className="wrap py-20 text-center">
          <h1 className="badge-type text-4xl sm:text-5xl">Your profile</h1>
          <p className="mt-3 text-lg text-soft">Log in to see and edit it.</p>
          <Link href="/login" className="btn btn-paint mt-7">
            Log in
          </Link>
        </div>
      </main>
    );

  const vibe = vibeFor(user.id);
  const set = (key) => (e) =>
    setFormData((f) => ({
      ...f,
      [key]: key === "isDriver" ? e.target.checked : e.target.value,
    }));

  return (
    <main>
      <Toaster
        position="top-center"
        toastOptions={{ className: "rn-toast" }}
      />

      <div className="wrap max-w-5xl py-10 sm:py-16">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <span className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-full bg-sign-fill text-4xl font-bold text-white">
            {user.image ? (
              <CarPhoto src={user.image} sizes="112px" />
            ) : (
              user.name?.[0]?.toUpperCase() || "U"
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="badge-type break-words text-4xl sm:text-5xl">
              {user.name || "Your profile"}
            </h1>
            <p className="mt-2 break-words text-lg text-soft">{user.email}</p>
          </div>
          <button
            type="button"
            aria-expanded={isEditing}
            onClick={() => setIsEditing(!isEditing)}
            className="btn btn-line"
          >
            {isEditing ? "Cancel" : "Edit profile"}
          </button>
        </header>

        {isEditing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
            className="mt-8 grid gap-5 rounded-2xl bg-card p-5 [animation:pop-in_0.3s_var(--ease-road)] sm:grid-cols-2 sm:p-8"
          >
            <label className="block">
              <span className="mb-1.5 block font-medium">Full name</span>
              <input
                required
                autoComplete="name"
                className={field}
                value={formData.name}
                onChange={set("name")}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-medium">Photo link</span>
              <input
                inputMode="url"
                placeholder="https://"
                className={field}
                value={formData.image}
                onChange={set("image")}
              />
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-6 accent-sign"
                checked={formData.isDriver}
                onChange={set("isDriver")}
              />
              I am a registered driver
            </label>
            <button type="submit" className="btn btn-paint">
              Save changes
            </button>
          </form>
        )}

        <dl className="mt-10 grid gap-x-10 gap-y-6 border-y border-edge py-7 sm:grid-cols-2">
          <div>
            <dt className="text-soft">Role</dt>
            <dd className="text-xl font-bold">
              {user.isDriver ? "Professional driver" : "Standard user"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-soft">User ID</dt>
            <dd className="truncate text-xl font-bold">
              {user.id.slice(0, 12)}…
            </dd>
          </div>
        </dl>

        <section className="mt-10 grid items-center gap-6 overflow-hidden rounded-2xl bg-night p-6 text-white sm:grid-cols-[1fr_1.1fr] sm:p-10">
          <div>
            <p className="text-white/80">Your car vibe</p>
            <h2 className="badge-type mt-1 text-3xl sm:text-4xl">
              {vibe.title}
            </h2>
            <p className="mt-3 text-lg text-white/85">{vibe.desc}</p>
            <p className="mt-3 text-lg">
              Best match: <b>{vibe.car}</b>
            </p>
          </div>
          <span style={{ color: vibe.paint, "--glass": "#33433f" }}>
            <SideCar type={vibe.type} className="w-full" />
          </span>
        </section>
      </div>
    </main>
  );
}
