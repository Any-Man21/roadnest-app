import SideCar from "@/components/road/SideCar";

export default function CarLoader({ label = "Loading", className = "" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-[60vh] w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 ${className}`}
    >
      <div className="relative w-64 sm:w-80" aria-hidden="true">
        <SideCar type="Hatchback" rolling className="mx-auto w-44 text-sign" />
        <div className="lane lane-run text-ink/70" />
      </div>
      <p className="mt-5 font-medium text-soft">{label}…</p>
    </div>
  );
}
