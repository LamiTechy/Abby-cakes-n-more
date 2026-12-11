import type { Metadata } from "next";
import Link from "next/link";
import { PencilRuler, CakeSlice, Sparkles, MessageCircle } from "lucide-react";
import { CustomRequestForm } from "@/components/content/CustomRequestForm";
import { ItemImg } from "@/components/ItemImg";
import { whatsappLink, WHATSAPP_NUMBER } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Custom cakes",
  description:
    "Dream cake, sketched and baked in Lagos — describe it to Abby Cakes & More and get a free quote within 24 hours.",
};

const STEPS = [
  {
    icon: MessageCircle,
    title: "Tell us everything",
    body: "Colors, theme, the inside joke on top — screenshots and voice notes welcome.",
  },
  {
    icon: PencilRuler,
    title: "We sketch & quote",
    body: "A rough sketch and a firm price within 24 hours. Free, no pressure.",
  },
  {
    icon: CakeSlice,
    title: "We bake the moment",
    body: "Approved? Your date goes on the calendar with a 50% deposit.",
  },
  {
    icon: Sparkles,
    title: "You get the scream",
    body: "Delivered boxed, dowelled and ready for the reveal.",
  },
];

const GALLERY = [
  { src: "/items/velvet-blush-cake-1.jpg", alt: "Blush floral birthday cake" },
  { src: "/items/chocolate-lava-tower-2.jpg", alt: "Chocolate drip showstopper" },
  { src: "/items/three-tier-ivory-1.jpg", alt: "Tiered celebration cake" },
  { src: "/items/confetti-cupcake-box-2.jpg", alt: "Confetti cupcakes" },
];

export default function CustomCakePage() {
  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -left-16 top-10 h-56 w-56 bg-blush" />
      <div className="blob -right-16 top-64 h-48 w-48 bg-champagne-soft" />

      {/* hero */}
      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Made from scratch, for your story</p>
          <h1 className="display mt-1.5 text-[2.3rem] leading-[1.05] sm:text-[2.9rem]">
            Custom cakes,
            <br />
            sketched to life
          </h1>
          <p className="mt-3 max-w-lg text-cocoa-soft">
            If you can describe it, we can bake it. Three tiers, a cartoon likeness, a cake that
            looks like your living room — tell us the vision and we&apos;ll come back with a
            sketch and a firm price.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#request" className="btn btn-primary">
              Request a sketch
            </a>
            <a
              href={whatsappLink(WHATSAPP_NUMBER, "Hi Abby! I want to plan a custom cake 🎂")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <MessageCircle size={16} /> Chat first
            </a>
          </div>
        </div>
      </header>

      {/* inspiration strip */}
      <div className="relative mt-8 overflow-hidden">
        <div className="hide-scrollbar flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:px-8">
          {GALLERY.map((g) => (
            <span
              key={g.src}
              className="relative aspect-[4/5] w-[58vw] shrink-0 snap-start overflow-hidden rounded-[22px] bg-blush-soft ring-1 ring-champagne-soft/60 sm:w-[240px]"
            >
              <ItemImg src={g.src} alt={g.alt} sizes="240px" className="h-full w-full" />
            </span>
          ))}
        </div>
        <p className="mt-2 px-5 text-[0.7rem] text-cocoa-faint sm:px-8">
          Recent studio work — yours joins the shelf.
        </p>
      </div>

      {/* steps */}
      <section className="relative z-10 mx-auto mt-10 max-w-2xl px-5 sm:px-8">
        <h2 className="display text-[1.6rem]">How it goes</h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex gap-4 rounded-2xl border border-champagne-soft bg-white/75 p-4"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-raspberry text-white">
                <s.icon size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-widest text-gold-dark">
                  Step {i + 1}
                </p>
                <h3 className="text-[0.98rem] font-bold text-cocoa">{s.title}</h3>
                <p className="mt-0.5 text-sm text-cocoa-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* form */}
      <section id="request" className="relative z-10 mx-auto mt-10 max-w-2xl scroll-mt-6 px-5 sm:px-8">
        <p className="label-caps text-gold-dark">Free quote</p>
        <h2 className="display mt-1.5 text-[1.7rem] leading-tight">Describe your dream cake</h2>
        <p className="mb-4 mt-1.5 text-sm text-cocoa-faint">
          Typical custom cakes run ₦45,000 – ₦250,000 depending on size and detail. Tiered
          wedding work starts at ₦98,000.
        </p>
        <CustomRequestForm defaultType="custom-cake" />
      </section>

      <div className="relative z-10 mx-auto mt-8 max-w-2xl px-5 sm:px-8">
        <Link href="/policies" className="btn btn-ghost">
          Lead times &amp; deposit rules
        </Link>
      </div>
    </div>
  );
}
