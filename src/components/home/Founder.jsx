import Image from "next/image";

// Placeholder founder. Change the name, story and photo.
// Set `image` to a photo URL to show a portrait.
const FOUNDER = {
  name: "Any man",
  role: "Founder & CEO",
  image: "",
  quote:
    "A car should never sit idle while someone is searching for a ride they can trust.",
  story: [
    "RoadNest started with a simple observation: most cars are parked more than they are driven, while people keep looking for a rental that is fair, clear and safe.",
    "So we built a place where owners earn from their cars, renters know exactly what they pay, and every handover is confirmed by both sides. No hidden fees, no guesswork.",
  ],
};

export default function Founder() {
  return (
    <section className="bg-band py-16 sm:py-24">
      <figure className="wrap">
        <blockquote className="badge-type max-w-[17em] text-[clamp(2rem,5vw,4.1rem)]">
          {`“${FOUNDER.quote}”`.split(" ").map((w, i, all) => (
            <span key={i} className="lit" style={{ "--at": i / all.length }}>
              {w}{" "}
            </span>
          ))}
        </blockquote>
        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1fr_auto] md:gap-12">
          {FOUNDER.story.map((p) => (
            <p key={p} className="max-w-[46ch] text-lg leading-relaxed">
              {p}
            </p>
          ))}
          <figcaption className="flex items-center gap-4 md:flex-col md:items-start">
            {FOUNDER.image && (
              <Image
                src={FOUNDER.image}
                alt=""
                width={96}
                height={96}
                className="size-20 rounded-full object-cover"
              />
            )}
            <span>
              <b className="block text-xl font-bold">{FOUNDER.name}</b>
              {FOUNDER.role}, Dhaka
            </span>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}
