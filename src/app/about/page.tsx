import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Sparkles, MapPin, CakeSlice } from "lucide-react";
import { ItemImg } from "@/components/ItemImg";
import { BRAND, SITE_URL } from "@/lib/utils";
import { BUSINESS } from "@/lib/config";

export const metadata: Metadata = {
  title: "About Abby",
  description:
    "Abby Cakes & More — a Lagos celebration studio for custom cakes, decor and surprise packages. This is the story.",
  openGraph: {
    title: "About Abby Cakes & More",
    images: [{ url: `${SITE_URL}/img/hero-1.jpg` }],
  },
};

const STATS = [
  { n: "25+", l: "signature designs" },
  { n: "1,200+", l: "celebrations handled" },
  { n: "4.9★", l: "average rating" },
  { n: "6/day", l: "orders we take" },
];

const VALUES = [
  {
    icon: CakeSlice,
    title: "Baked, not outsourced",
    body: "Every cake is made in our Lekki studio kitchen the day before your event. No middlemen, no frozen inventory, no surprises — except the good kind.",
  },
  {
    icon: Heart,
    title: "Obsessed with the reveal",
    body: "We plan the moment as carefully as the cake: timed deliveries, hidden riders, cards written in your words. The scream is the product.",
  },
  {
    icon: Sparkles,
    title: "Few orders, full attention",
    body: "We cap at six orders a day. It's the reason the drip lands right and the balloons aren't sagging by 9pm. Your date gets studio eyes, always.",
  },
];

export default function AboutPage() {
  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -left-16 top-12 h-52 w-52 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Since day one in Lagos</p>
          <h1 className="display mt-1.5 text-[2.3rem] leading-[1.06] sm:text-[2.9rem]">
            Celebrate it.
            <br />
            <span className="text-raspberry">We&apos;ll handle the rest.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-cocoa-soft">
            {BRAND.name} started with one borrowed oven, a WhatsApp broadcast list and a
            stubborn belief that a cake should taste as good as it looks in the photo. Today
            we&apos;re a small studio team making cakes, decor and full surprise packages for
            people who want the celebration to feel effortless — theirs included.
          </p>
        </div>
      </header>

      {/* hero collage */}
      <div className="relative mt-8 grid grid-cols-2 gap-3 px-5 sm:px-8">
        <span className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-sheet bg-blush-soft ring-1 ring-champagne-soft sm:col-span-1">
          <ItemImg src="/img/hero-1.jpg" alt="Abby studio" sizes="600px" className="h-full w-full" />
        </span>
        <span className="relative aspect-[4/5] overflow-hidden rounded-sheet bg-blush-soft ring-1 ring-champagne-soft">
          <ItemImg src="/items/velvet-blush-cake-2.jpg" alt="Signature cake" sizes="400px" className="h-full w-full" />
        </span>
        <span className="relative aspect-[4/5] overflow-hidden rounded-sheet bg-blush-soft ring-1 ring-champagne-soft">
          <ItemImg src="/items/balloon-glow-backdrop-2.jpg" alt="Balloon setup" sizes="400px" className="h-full w-full" />
        </span>
      </div>

      {/* stats */}
      <div className="relative z-10 mx-auto mt-8 max-w-2xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((s) => (
            <div
              key={s.l}
              className="rounded-2xl border border-champagne-soft bg-white/80 p-4 text-center shadow-soft"
            >
              <p className="display text-[1.5rem] leading-none text-raspberry">{s.n}</p>
              <p className="mt-1.5 text-[0.66rem] font-bold uppercase tracking-wider text-cocoa-faint">
                {s.l}
              </p>
            </div>
          ))}
        </div>

        {/* values */}
        <div className="mt-9 space-y-3">
          {VALUES.map((v) => (
            <div
              key={v.title}
              className="flex gap-4 rounded-2xl border border-champagne-soft bg-white/75 p-5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-raspberry text-white">
                <v.icon size={20} />
              </span>
              <div>
                <h2 className="text-[1.05rem] font-bold text-cocoa">{v.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-cocoa-soft">{v.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* studio */}
        <div className="mt-9 rounded-sheet bg-cocoa p-6 text-cream sm:p-8">
          <p className="label-caps text-gold">The studio</p>
          <h2 className="display mt-2 text-[1.6rem] text-cream">Come say hi</h2>
          <p className="mt-2 flex items-start gap-2 text-sm text-blush">
            <MapPin size={16} className="mt-0.5 shrink-0 text-gold" />
            {BUSINESS.studio}
          </p>
          <ul className="mt-3 space-y-1 text-sm text-blush/90">
            {BUSINESS.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4">
                <span className="font-semibold text-cream">{h.days}</span>
                <span>{h.time}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">
              Contact the studio
            </Link>
            <Link href="/gallery" className="btn btn-secondary">
              See the work
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="font-script text-[2.4rem] leading-none text-raspberry">Abby</p>
          <p className="label-caps mt-1 text-cocoa" style={{ letterSpacing: "0.3em" }}>
            Cakes &amp; More
          </p>
        </div>
      </div>
    </div>
  );
}
