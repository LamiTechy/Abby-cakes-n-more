import { PartyPopper } from "lucide-react";

const WORDS = [
  "Custom cakes",
  "Event & room decor",
  "Surprise packages",
  "Proposal setups",
  "Gift hampers",
  "Same-day drops",
  "Balloon gardens",
  "Wedding tiers",
];

/** Scrolling brand strip under the hero. */
export function Ticker() {
  const row = [...WORDS, ...WORDS];
  return (
    <div
      className="relative my-8 overflow-hidden border-y border-champagne-soft bg-blush-soft/70 py-3"
      aria-hidden
    >
      <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-8 whitespace-nowrap">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex gap-8">
            {row.map((w, i) => (
              <span
                key={`${dup}-${i}`}
                className="label-caps inline-flex items-center gap-8 text-cocoa-soft"
              >
                {w}
                <PartyPopper size={13} className="text-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
