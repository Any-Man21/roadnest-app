import { barlow } from "@/components/home/fonts";
import Reveal from "@/components/home/Reveal";
import ContactForm from "@/components/contact/ContactForm";
import {
  EMAIL,
  PHONE,
  PHONE_DISPLAY,
  WA_NUMBER,
} from "@/components/contact/info";

export const metadata = {
  title: "Contact Us | RoadNest",
  description:
    "Call, WhatsApp or email the RoadNest team. We reply around the clock.",
};

const CARDS = [
  {
    key: "call",
    title: "Call us",
    value: PHONE_DISPLAY,
    note: "Talk to a real person, any time.",
    cta: "Call now",
    href: `tel:${PHONE}`,
    external: false,
    tone: {
      hover: "hover:border-sky-400/40",
      icon: "border-sky-400/30 bg-sky-500/15 text-sky-300",
      cta: "text-sky-300",
    },
  },
  {
    key: "whatsapp",
    title: "WhatsApp",
    value: PHONE_DISPLAY,
    note: "Fastest way to get an answer.",
    cta: "Open WhatsApp",
    href: `https://wa.me/${WA_NUMBER}`,
    external: true,
    tone: {
      hover: "hover:border-emerald-400/40",
      icon: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
      cta: "text-emerald-300",
    },
  },
  {
    key: "email",
    title: "Email us",
    value: EMAIL,
    note: "For longer questions and details.",
    cta: "Write an email",
    href: `mailto:${EMAIL}`,
    external: false,
    tone: {
      hover: "hover:border-indigo-400/40",
      icon: "border-indigo-400/30 bg-indigo-500/15 text-indigo-300",
      cta: "text-indigo-300",
    },
  },
];

const FACTS = [
  { icon: "🕒", title: "Open 24/7", text: "Day or night, someone is here." },
  { icon: "⚡", title: "Quick replies", text: "WhatsApp answers in minutes." },
  { icon: "📍", title: "Based in Dhaka", text: "Serving renters and owners." },
];

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "size-6",
    "aria-hidden": true,
  };

  if (name === "call") {
    return (
      <svg {...common}>
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
      </svg>
    );
  }
  if (name === "whatsapp") {
    return (
      <svg {...common}>
        <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z" />
        <path d="M9 8.5c.3 2.6 2.4 5 5.5 6l1.5-1.3-2-1.2-.8.8c-.9-.4-1.7-1.2-2.1-2.1l.8-.8L10.700 8z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3.5 7l8.500 6L20.500 7" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <main
      className={`${barlow.className} relative isolate min-h-[calc(100vh-64px)] overflow-hidden bg-[#060b14] px-4 py-14 text-white sm:px-6 sm:py-20`}
    >
      {/* soft background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[720px] max-w-[140vw] -translate-x-1/2 rounded-full bg-blue-500/20 blur-[120px]"
      />

      <div className="mx-auto w-full max-w-6xl">
        {/* heading */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold tracking-[4px] text-blue-400">
              CONTACT US
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Let’s talk,
              <span className="block bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                we’re one tap away
              </span>
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              Questions about a booking, a listing or anything else? Pick the
              way that suits you and we will get back to you fast.
            </p>
          </div>
        </Reveal>

        {/* direct links */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {CARDS.map((c, i) => (
            <Reveal key={c.key} delay={i * 110}>
              <a
                href={c.href}
                {...(c.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={`group relative block h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition duration-300 hover:-translate-y-1.5 hover:bg-white/[0.07] ${c.tone.hover}`}
              >
                <span
                  className={`relative grid size-14 place-items-center rounded-2xl border ${c.tone.icon}`}
                >
                  <span className="absolute inset-0 rounded-2xl bg-current opacity-20 animate-ping motion-reduce:hidden [animation-duration:2.6s]" />
                  <span className="relative">
                    <Icon name={c.key} />
                  </span>
                </span>

                <h2 className="mt-5 text-xl font-bold">{c.title}</h2>
                <p className="mt-1 break-all text-base font-semibold text-slate-100">
                  {c.value}
                </p>
                <p className="mt-2 text-sm text-slate-400">{c.note}</p>

                <span
                  className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${c.tone.cta}`}
                >
                  {c.cta}
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>

        {/* message form + facts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <Reveal>
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <h2 className="text-2xl font-bold">Send us a message</h2>
              <p className="mb-6 mt-1 text-sm text-slate-400">
                Write it once and send it by email or WhatsApp. It opens with
                everything filled in.
              </p>
              <ContactForm />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="flex h-full flex-col gap-4">
              {FACTS.map((f) => (
                <div
                  key={f.title}
                  className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition-colors duration-300 hover:border-blue-400/30 hover:bg-white/[0.07]"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-xl">
                    {f.icon}
                  </span>
                  <div>
                    <p className="font-semibold">{f.title}</p>
                    <p className="text-sm text-slate-400">{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
