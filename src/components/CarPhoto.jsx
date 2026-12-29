"use client";

import { useState } from "react";
import Image from "next/image";
import SideCar from "@/components/road/SideCar";

/*
  Every car photo on the site. Owners paste links from anywhere, so this tries
  a resized copy first, then the original file, then a drawing of the car type.
  Fills its parent, which needs `position: relative`.
*/
export default function CarPhoto({
  src,
  alt = "",
  type,
  sizes = "(max-width: 640px) 100vw, 33vw",
  priority = false,
  className = "",
}) {
  const [state, setState] = useState({ src, tries: 0 });
  // a different car reuses this component: start again
  if (state.src !== src) setState({ src, tries: 0 });

  const usable = /^(https?:\/\/|data:image\/)/.test(src || "");
  if (!usable || state.tries > 1) {
    return (
      <span className="absolute inset-0 grid place-items-center bg-plate text-mute">
        <SideCar type={type} className="w-3/5" />
      </span>
    );
  }

  return (
    <Image
      key={state.tries}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={75}
      unoptimized={state.tries === 1 || src.startsWith("data:")}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      referrerPolicy="no-referrer"
      onError={() => setState((s) => ({ ...s, tries: s.tries + 1 }))}
      className={`object-cover ${className}`}
    />
  );
}
