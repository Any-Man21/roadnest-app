import Link from "next/link";

const FAQS = [
  {
    q: "How do I book a car?",
    a: "Open any car, pick up to 7 days on the calendar (the earliest pick-up is tomorrow), add an optional note and confirm. Booked days are blocked for everyone else.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes. You can cancel for free within 24 hours of booking, as long as the car has not been delivered yet. The dates open up again for others.",
  },
  {
    q: "What if the owner cancels my ride?",
    a: "Owners can cancel only within 5 hours of a booking. Your ticket will say “Ride canceled by owner”, the dates are freed, and you can book another car right away.",
  },
  {
    q: "How does delivery work?",
    a: "On pick-up day (or the day after) the owner taps Car Delivered, then you confirm Received? on your ticket. After the trip you can rate your ride from 1 to 5.",
  },
  {
    q: "How do I list my car and earn?",
    a: "Log in, open Add Car and fill in the details. RoadNest keeps a flat 10% of each completed order and the rest is yours. Track everything on the Orders page.",
  },
  {
    q: "What if a car is removed after I booked it?",
    a: "Your ticket will show “Car removed from service”. You can clear it from My Bookings and pick another car from the fleet.",
  },
];

export default function Faq() {
  return (
    <section className="py-16 sm:py-24">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[320px_1fr]">
        <div>
          <h2 className="badge-type text-4xl sm:text-5xl">Before you book</h2>
          <p className="mt-4 text-lg text-soft">
            Can’t find your answer?{" "}
            <Link href="/contact" className="link">
              Contact us
            </Link>
            , day or night.
          </p>
        </div>
        <div className="faq">
          {FAQS.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0}>
              <summary>
                {item.q}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 9l7 7 7-7" />
                </svg>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
