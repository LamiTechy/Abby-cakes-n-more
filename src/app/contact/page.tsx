import type { Metadata } from "next";
import Link from "next/link";
import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/config";
import { CustomRequestForm } from "@/components/content/CustomRequestForm";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Talk to Abby Cakes & More — WhatsApp, call, email or send a custom cake or decor request.",
};

export default function ContactPage() {
  const cards = [
    {
      icon: MessageCircle,
      label: "WhatsApp",
      sub: "Fastest replies",
      href: whatsappLink(BUSINESS.whatsapp, "Hi Abby! 👋"),
      primary: true,
    },
    { icon: Phone, label: "Call", sub: BUSINESS.phone, href: `tel:${BUSINESS.phone.replace(/\s/g, "")}` },
    { icon: Mail, label: "Email", sub: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
    {
      icon: MapPin,
      label: "Studio",
      sub: BUSINESS.studio,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.studio)}`,
    },
    {
      icon: Instagram,
      label: "Instagram",
      sub: BUSINESS.instagram,
      href: "https://instagram.com/",
    },
  ];

  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -right-16 top-14 h-52 w-52 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Say hello</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            Contact the studio
          </h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            Questions, custom cakes, decor dreams or a surprise that needs planning — start
            here. We reply on studio days within a few hours.
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-6 max-w-2xl px-5 sm:px-8">
        <div className="grid gap-3 sm:grid-cols-2">
          {cards.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className={`group flex items-center gap-3.5 rounded-2xl border p-4 shadow-soft transition hover:-translate-y-0.5 ${
                c.primary
                  ? "border-raspberry bg-raspberry text-white hover:shadow-glow"
                  : "border-champagne-soft bg-white/80 hover:border-raspberry/40"
              }`}
            >
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                  c.primary ? "bg-white/20" : "bg-blush-soft text-raspberry group-hover:bg-raspberry group-hover:text-white"
                } transition`}
              >
                <c.icon size={19} />
              </span>
              <span className="min-w-0">
                <span className={`block text-sm font-bold ${c.primary ? "text-white" : "text-cocoa"}`}>
                  {c.label}
                </span>
                <span
                  className={`block truncate text-xs ${c.primary ? "text-white/80" : "text-cocoa-faint"}`}
                >
                  {c.sub}
                </span>
              </span>
            </a>
          ))}
        </div>

        <div className="mt-4 rounded-sheet border border-champagne-soft bg-white/80 p-5 shadow-soft">
          <p className="label-caps text-gold-dark">Studio hours</p>
          <ul className="mt-2 space-y-1 text-sm text-cocoa-soft">
            {BUSINESS.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4">
                <span className="font-semibold text-cocoa">{h.days}</span>
                <span>{h.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <section className="mt-10">
          <p className="label-caps text-gold-dark">Something bespoke?</p>
          <h2 className="display mt-1.5 text-[1.7rem] leading-tight">
            Send a custom request
          </h2>
          <p className="mt-1.5 mb-4 text-sm text-cocoa-faint">
            Describe the vision — we&apos;ll come back with a free quote. Prefer chat?{" "}
            <a
              href={whatsappLink(BUSINESS.whatsapp, "Hi Abby! I have a custom request 🎂")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-raspberry underline"
            >
              WhatsApp us
            </a>{" "}
            instead.
          </p>
          <CustomRequestForm />
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/faq" className="btn btn-secondary">
            Check the FAQ first
          </Link>
          <Link href="/order" className="btn btn-ghost">
            Ready to order?
          </Link>
        </div>
      </div>
    </div>
  );
}
