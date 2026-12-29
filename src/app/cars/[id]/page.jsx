import { Suspense } from "react";
import Link from "next/link";
import CarPeek from "@/components/CarPeek";
import CarDetailView from "@/components/CarDetailView";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getCar(id) {
  try {
    let token = null;

    // JWT retrieval, but allows guests
    try {
      const tokenResponse = await auth.api.getToken({
        headers: await headers(),
      });

      token = tokenResponse?.token;
    } catch {
      console.log("Guest accessing car details.");
    }

    const requestHeaders = {};

    if (token) {
      requestHeaders["authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}/cars/${id}`, {
      headers: requestHeaders,
      cache: "no-store",
    });

    if (!res.ok) return null;

    return await res.json();
  } catch (error) {
    console.error("Failed to load car:", error);
    return null;
  }
}

// Dynamic SEO metadata
export async function generateMetadata({ params }) {
  const { id } = await params;
  const car = await getCar(id);

  if (!car) {
    return {
      title: "Car Not Found | RoadNest",
      description: "This vehicle could not be found on RoadNest.",
    };
  }

  const name = car.name || "Car Rental";

  return {
    title: `${name} | RoadNest`,
    description: `Explore the ${name} on RoadNest. Check its details, features, and daily rental price, and book your next ride.`,
    openGraph: {
      title: `${name} | RoadNest`,
      description: `Discover the ${name} and book your next ride with RoadNest.`,
      type: "website",
      images: car.imageUrl
        ? [
            {
              url: car.imageUrl,
              alt: name,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | RoadNest`,
      description: `Discover the ${name} and book your next ride with RoadNest.`,
      images: car.imageUrl ? [car.imageUrl] : [],
    },
  };
}

/* The only part that waits for the URL param and the data */
async function CarContent({ params }) {
  const { id } = await params;
  const car = await getCar(id);

  if (!car) {
    return (
      <main>
        <div className="wrap py-20 text-center">
          <h1 className="badge-type text-4xl sm:text-5xl">Car not found</h1>
          <p className="mt-3 text-lg text-soft">
            It may have been removed, or we can’t reach the server right now.
          </p>
          <Link href="/cars" className="btn btn-paint mt-7">
            See all cars
          </Link>
        </div>
      </main>
    );
  }

  return <CarDetailView car={car} />;
}

export default function CarsDetailsPage({ params }) {
  return (
    <Suspense fallback={<CarPeek />}>
      <CarContent params={params} />
    </Suspense>
  );
}
