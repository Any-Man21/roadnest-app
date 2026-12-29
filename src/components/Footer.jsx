import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import SideCar from "@/components/road/SideCar";
import { PHONE, PHONE_DISPLAY, WA_NUMBER } from "@/components/contact/info";
import "./footer.css";

const COLUMNS = [
  {
    title: "Rent",
    links: [
      { label: "All cars", href: "/cars" },
      { label: "SUVs", href: "/cars?type=SUV" },
      { label: "Sports cars", href: "/cars?type=Sports" },
      { label: "Luxury cars", href: "/cars?type=Luxury" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "My bookings", href: "/my-bookings" },
      { label: "List a car", href: "/add-car" },
      { label: "My added cars", href: "/my-added-cars" },
      { label: "Orders", href: "/orders" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="rn-footer">
      <div className="foot-road" aria-hidden="true">
        <SideCar type="Luxury" rolling className="foot-car foot-car-a" />
        <SideCar type="Hatchback" rolling className="foot-car foot-car-b" />
      </div>

      <div className="wrap foot-main">
        <div>
          <p className="badge-type text-[clamp(2.2rem,5.4vw,4.2rem)]">
            Drive more, worry less.
          </p>
          <p className="mt-4 text-lg text-white/80">
            Call{" "}
            <a href={`tel:${PHONE}`} className="foot-link">
              {PHONE_DISPLAY}
            </a>{" "}
            or{" "}
            <a
              href={`https://wa.me/${WA_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="foot-link"
            >
              message us on WhatsApp
            </a>
            , any hour.
          </p>
        </div>

        <nav className="foot-cols" aria-label="Footer">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2 className="font-bold text-white">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="wrap foot-end">
        <LogoMark className="h-6 w-[30px]" />
        <p>© 2026 RoadNest</p>
        <Link href="/contact" className="ml-auto">
          Contact us
        </Link>
      </div>
    </footer>
  );
}
