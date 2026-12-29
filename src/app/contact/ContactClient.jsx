import ContactForm from "@/components/contact/ContactForm";
import {
  EMAIL,
  PHONE,
  PHONE_DISPLAY,
  WA_NUMBER,
} from "@/components/contact/info";

const WAYS = [
  {
    title: "Call",
    value: PHONE_DISPLAY,
    note: "A real person, any time of day.",
    href: `tel:${PHONE}`,
  },
  {
    title: "WhatsApp",
    value: PHONE_DISPLAY,
    note: "Usually the quickest answer.",
    href: `https://wa.me/${WA_NUMBER}`,
    external: true,
  },
  {
    title: "Email",
    value: EMAIL,
    note: "Better for longer questions.",
    href: `mailto:${EMAIL}`,
  },
];

export default function ContactPage() {
  return (
    <main>
      <div className="wrap grid gap-x-16 gap-y-12 py-12 sm:py-20 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="badge-type text-5xl sm:text-6xl">
            Talk to us, day or night
          </h1>
          <p className="mt-5 max-w-[42ch] text-lg text-soft">
            Ask about a booking, a listing or anything else. We’re based in
            Dhaka and answer around the clock.
          </p>

          <ul className="mt-9 border-t border-edge">
            {WAYS.map((w) => (
              <li key={w.title} className="border-b border-edge">
                <a
                  href={w.href}
                  {...(w.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group block py-5"
                >
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <b className="text-lg">{w.title}</b>
                    <span className="text-soft">{w.note}</span>
                  </span>
                  <span className="mt-1 block break-words text-2xl font-bold text-sign underline-offset-4 group-hover:underline">
                    {w.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <section className="self-start rounded-2xl bg-card p-5 sm:p-9">
          <h2 className="text-2xl font-bold">Write a message</h2>
          <p className="mb-6 mt-1 text-soft">
            Write it once, then send it by email or WhatsApp. It opens with
            everything filled in.
          </p>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
