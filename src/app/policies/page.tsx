import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MapPin, Clock } from "lucide-react";
import { POLICIES, ZONES, BUSINESS } from "@/lib/config";
import { naira } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery & policies",
  description:
    "Lead times, deposits, cancellations, delivery zones and fees for Abby Cakes & More, Lagos.",
};

export default function PoliciesPage() {
  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -left-16 top-20 h-48 w-48 bg-champagne-soft" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">The fine print</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            Delivery &amp; policies
          </h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            Clear rules, no small print tricks. If anything here is unclear, ask — we&apos;d
            rather over-explain than surprise you.
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-7 max-w-2xl space-y-6 px-5 sm:px-8">
        {POLICIES.map((p) => (
          <section
            key={p.title}
            className="rounded-sheet border border-champagne-soft bg-white/80 p-5 shadow-soft"
          >
            <h2 className="display text-[1.25rem]">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">{p.body}</p>
          </section>
        ))}

        <section className="rounded-sheet border border-champagne-soft bg-white/80 p-5 shadow-soft">
          <h2 className="display text-[1.25rem]">Delivery zones &amp; fees</h2>
          <p className="mt-1.5 text-sm text-cocoa-faint">
            Within Lagos. Outside Lagos? WhatsApp us — we&apos;ve done Abuja weekends before.
          </p>
          <ul className="mt-4 divide-y divide-champagne-soft">
            {ZONES.map((z) => (
              <li key={z.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-cocoa">{z.name}</p>
                  <p className="mt-0.5 text-xs text-cocoa-faint">{z.areas.join(" · ")}</p>
                </div>
                <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-bold text-raspberry">
                  {naira(z.fee)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-sheet border border-champagne-soft bg-white/80 p-5 shadow-soft">
          <h2 className="display text-[1.25rem]">Studio &amp; hours</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-cocoa-soft">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-raspberry" />
              {BUSINESS.studio}
            </li>
            <li className="flex items-start gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-raspberry" />
              <span>
                {BUSINESS.hours.map((h) => (
                  <span key={h.days} className="block">
                    <strong className="text-cocoa">{h.days}</strong> — {h.time}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </section>

        <div className="flex items-start gap-3 rounded-sheet border border-champagne-soft bg-blush-soft/70 p-5">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-raspberry" />
          <p className="text-sm leading-relaxed text-cocoa-soft">
            Your date is only locked when the deposit clears. We take a limited number of orders
            a day so every celebration gets studio attention — that&apos;s the whole promise.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/faq" className="btn btn-secondary">
            Read the FAQ
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact the studio
          </Link>
        </div>
      </div>
    </div>
  );
}
