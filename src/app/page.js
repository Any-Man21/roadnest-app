import Banner from "@/components/Banner";
import Stats from "@/components/home/Stats";
import Fleet from "@/components/home/Fleet";
import Journey from "@/components/home/Journey";
import Earnings from "@/components/home/Earnings";
import Reviews from "@/components/home/Reviews";
import Founder from "@/components/home/Founder";
import Faq from "@/components/home/Faq";
import "@/components/home/home.css";

export const metadata = {
  title: "RoadNest | Car rentals in Bangladesh",
  description:
    "Rent a sedan, SUV, van or sports car by the day, or list your own and keep 90% of every order.",
};

export default function Home() {
  return (
    <main>
      <Banner />
      <Stats />
      <Fleet />
      <Journey />
      <Earnings />
      <Reviews />
      <Founder />
      <Faq />
    </main>
  );
}
