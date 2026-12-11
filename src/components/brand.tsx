import type { SVGProps } from "react";

/** The Abby mark: a two-tier cake with a gold sparkle. Works at 16px–512px. */
export function Mark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className} {...props}>
      <ellipse cx="32" cy="55.5" rx="23" ry="4" fill="#F0BFC6" />
      <path
        d="M13 36c2.6-2.6 5.2 0 8-1.3 2.7-1.3 5.3 1.4 8 0 2.7-1.4 5.3 1.4 8 0 2.7-1.3 5.4 1.3 8 1.3v12.5A4.5 4.5 0 0 1 48.5 53h-33A4.5 4.5 0 0 1 11 48.5V36h2Z"
        fill="#F8D7DA"
        stroke="#C2185B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M20 25.5A2.5 2.5 0 0 1 22.5 23h19A2.5 2.5 0 0 1 44 25.5V35H20V25.5Z"
        fill="#FFF8F1"
        stroke="#C2185B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M20 29c1.8-1.8 3.6 0 5.4-.9 1.8-.9 3.6 1 5.4 0"
        stroke="#C2185B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M32 13.5v9.5" stroke="#C9A96A" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M32 6.5c2.6 2.7 2.6 5.4 0 7-2.6-1.6-2.6-4.3 0-7Z"
        fill="#C9A96A"
      />
      <path
        d="M52.5 12.2l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5 1.5-4Z"
        fill="#C9A96A"
      />
      <path
        d="M9.5 19.5l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1 1-2.7Z"
        fill="#C9A96A"
        opacity="0.75"
      />
    </svg>
  );
}

/** Wordmark: "Abby" script + spaced small caps + descriptor */
export function Wordmark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className ?? ""}`}>
      <span className="font-script text-raspberry text-[2.4em] leading-none">Abby</span>
      <span className="label-caps text-cocoa mt-1" style={{ letterSpacing: "0.32em" }}>
        Cakes &amp; More
      </span>
      {!compact && (
        <span className="text-[0.58em] text-cocoa-faint mt-1.5 tracking-wide">
          Cakes · Decor · Surprises
        </span>
      )}
    </span>
  );
}

/** Tiny four-point sparkle used as an accent */
export function Sparkle({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M12 0c.9 6.2 4.9 10.2 12 11.1-7.1.9-11.1 4.9-12 12-.9-7.1-4.9-11.1-12-12C7.1 10.2 11.1 6.2 12 0Z" />
    </svg>
  );
}

/** Balloon cluster accent */
export function Balloons({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 96" fill="none" aria-hidden="true" className={className} {...props}>
      <ellipse cx="26" cy="24" rx="15" ry="19" fill="#F8D7DA" stroke="#C2185B" strokeWidth="2" />
      <ellipse cx="54" cy="30" rx="13" ry="17" fill="#C9A96A" opacity="0.85" />
      <ellipse cx="42" cy="16" rx="12" ry="15" fill="#FFF8F1" stroke="#C2185B" strokeWidth="2" />
      <path d="M26 43c2 14 8 22 16 30M54 47c-1 12-6 20-12 26M42 31c1 14 0 24-2 34" stroke="#C9A96A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
