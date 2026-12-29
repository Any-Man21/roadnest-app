/* The road that makes an A shape, with its lane paint. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 32" className={`logo-mark ${className || ""}`} aria-hidden="true">
      <path
        d="M1 30 L13 7 Q20 -3 27 7 L39 30 L30.5 30 L23 14.5 Q20 10.5 17 14.5 L9.5 30 Z"
        fill="currentColor"
      />
      <rect x="18" y="16" width="4" height="5" rx="1" fill="var(--logo-lane, #ffc629)" />
      <rect x="17.5" y="24" width="5" height="6.5" rx="1" fill="var(--logo-lane, #ffc629)" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-7 w-[35px] shrink-0" />
      <span className="badge-type text-[1.45rem]">RoadNest</span>
    </span>
  );
}
