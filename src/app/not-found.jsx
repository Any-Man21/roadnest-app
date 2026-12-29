import Link from "next/link";
import SideCar from "@/components/road/SideCar";

export const metadata = {
  title: "Page not found | RoadNest",
};

export default function NotFound() {
  return (
    <main className="overflow-hidden">
      <div className="wrap flex flex-1 flex-col justify-center py-16 sm:py-24">
        <h1 className="badge-type max-w-[12ch] text-5xl sm:text-7xl">
          This road doesn’t go anywhere
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg text-soft">
          The page you asked for isn’t here. It may have moved, or the link may
          have a typo.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/cars" className="btn btn-paint">
            See all cars
          </Link>
          <Link href="/" className="btn btn-line">
            Go to the home page
          </Link>
        </div>
        <SideCar type="Hatchback" className="mt-10 w-64 self-end text-brake sm:-mt-10 sm:w-96" />
      </div>
    </main>
  );
}
