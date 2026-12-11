import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  SlidersHorizontal,
  CalendarCheck,
  Wallet,
  Bell,
  PartyPopper,
  ArrowRight,
} from "lucide-react";
import { BUSINESS, POLICIES } from "@/lib/config";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From browsing to the big reveal — how ordering with Abby Cakes & More works, step by step.",
};

const STEPS = [
  {
    icon: Compass,
    title: "Find your design",
    body: "Browse the catalogue or take the 30-second occasion quiz. Save favourites to My Sweet List while you decide — no account needed.",
    cta: { label: "Explore designs", href: "/explore" },
  },
  {
    icon: SlidersHorizontal,
    title: "Make it yours",
    body: "Sizes, tiers, flavours, toppers, add-ons — every picker prices live, so you always know what you're paying before you commit.",
    cta: { label: "Open Make It Abby", href: "/order" },
  },
  {
    icon: CalendarCheck,
    title: "Pick a date",
    body: "The calendar shows real availability: lead times per item, daily capacity, same-day cutoffs. If a day shows, we can take it.",
    cta: { label: "See the FAQ", href: "/faq" },
  },
  {
    icon: Wallet,
    title: "Pay 50% to book",
    body: "A deposit locks your date (card, bank transfer or USSD via Paystack). Full payment works too — balance is due before delivery.",
    cta: { label: "Delivery & policies", href: "/policies" },
  },
  {
    icon: Bell,
    title: "Track every move",
    body: "Confirmed → in the kitchen → out for delivery → done. Live status on your tracking page, with WhatsApp pings if you want them.",
    cta: { label: "Track an order", href: "/orders" },
  },
  {
    icon: PartyPopper,
    title: "Take the credit",
    body: "We deliver, set up and disappear. You collect the hugs, the photos and the scream. That's the whole plan.",
    cta: { label: "Start an order", href: "/order" },
  },
];

export default function HowItWorksPage() {
  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -left-16 top-16 h-52 w-52 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Zero guesswork</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            How it works
          </h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            Six steps from idea to scream. Everything below happens inside the app — and
            a human is one WhatsApp message away if you&apos;d rather just talk.
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-7 max-w-2xl px-5 sm:px-8">
        <ol className="relative space-y-4">
          <span
            className="absolute left-[26px] top-6 bottom-6 w-px bg-champagne-soft"
            aria-hidden
          />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-4">
              <span className="relative z-10 grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-raspberry text-white ring-4 ring-cream">
                <s.icon size={21} />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-champagne-soft bg-white/80 p-4 shadow-soft">
                <p className="text-[0.62rem] font-bold uppercase tracking-widest text-gold-dark">
                  Step {i + 1}
                </p>
                <h2 className="display mt-0.5 text-[1.2rem]">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa-soft">{s.body}</p>
                <Link
                  href={s.cta.href}
                  className="mt-2.5 inline-flex items-center gap-1 text-sm font-bold text-raspberry hover:underline"
                >
                  {s.cta.label} <ArrowRight size={14} />
                </Link>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-9 rounded-sheet border border-champagne-soft bg-blush-soft/70 p-5">
          <h2 className="display text-[1.2rem]">The rules we swear by</h2>
          <ul className="mt-3 space-y-2.5">
            {POLICIES.slice(0, 3).map((p) => (
              <li key={p.title} className="text-sm">
                <span className="font-bold text-cocoa">{p.title} — </span>
                <span className="text-cocoa-soft">{p.body}</span>
              </li>
            ))}
          </ul>
          <Link href="/policies" className="btn btn-secondary mt-4">
            Read all policies
          </Link>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-cocoa-faint">
            Studio hours: {BUSINESS.hours[0].days} {BUSINESS.hours[0].time}
          </p>
          <Link href="/order" className="btn btn-primary mt-4">
            Make It Abby <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
