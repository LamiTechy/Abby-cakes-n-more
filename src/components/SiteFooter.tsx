"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { Mark } from "@/components/brand";
import { BRAND, WHATSAPP_NUMBER, cn } from "@/lib/utils";

const COLUMNS = [
  {
    title: "Celebrate",
    links: [
      { label: "Explore designs", href: "/explore" },
      { label: "What's the Occasion?", href: "/quiz" },
      { label: "Surprise Studio", href: "/studio" },
      { label: "Custom cake request", href: "/custom-cake" },
      { label: "Make It Abby", href: "/order" },
    ],
  },
  {
    title: "Know us",
    links: [
      { label: "About Abby", href: "/about" },
      { label: "Gallery", href: "/gallery" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Reviews", href: "/reviews" },
      { label: "Ideas journal", href: "/blog" },
    ],
  },
  {
    title: "The fine print",
    links: [
      { label: "Delivery & policies", href: "/policies" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Track an order", href: "/orders" },
      { label: "My Sweet List", href: "/sweet-list" },
    ],
  },
];

function TikTokIcon({ size = 17 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.1v12.4a2.59 2.59 0 1 1-1.85-2.48V9.75a5.76 5.76 0 1 0 4.95 5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  if (pathname.startsWith("/admin")) return null;

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || state === "busy") return;
    setState("busy");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <footer className="grain relative mt-6 overflow-hidden border-t border-champagne-soft bg-cream-deep/70 px-5 pb-10 pt-12 sm:px-8">
      <div className="blob -left-16 bottom-0 h-48 w-48 bg-blush" />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex flex-col leading-none">
              <Mark className="h-11 w-11" />
              <span className="font-script mt-1 text-4xl text-raspberry">Abby</span>
              <span className="label-caps mt-0.5 text-cocoa" style={{ letterSpacing: "0.3em" }}>
                Cakes &amp; More
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm italic text-cocoa-soft">{BRAND.tagline}</p>
            <p className="label-caps mt-4 text-gold-dark">{BRAND.descriptor}</p>

            <form onSubmit={subscribe} className="mt-5 max-w-xs">
              <label htmlFor="footer-email" className="label-caps block text-cocoa-faint">
                Sweet ideas, once a month
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-champagne-soft bg-white/80 px-4 py-2.5 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="btn btn-primary !px-4 !py-2.5"
                  disabled={state === "busy"}
                >
                  <Send size={15} />
                </button>
              </div>
              <p
                className={cn(
                  "mt-2 text-xs",
                  state === "done" && "text-raspberry",
                  state === "error" && "text-cocoa-faint"
                )}
                aria-live="polite"
              >
                {state === "done"
                  ? "You're on the list — see you in your inbox."
                  : state === "error"
                    ? "Hmm, try again in a moment."
                    : "\u00A0"}
              </p>
            </form>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="label-caps text-gold-dark">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-cocoa-soft transition hover:text-raspberry"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-champagne-soft pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-sm text-cocoa-soft">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-soft bg-white/70 px-3.5 py-1.5 text-xs font-bold transition hover:border-raspberry hover:text-raspberry"
            >
              <Phone size={13} /> WhatsApp
            </a>
            <a
              href="https://instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/70 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
            >
              <Instagram size={16} />
            </a>
            <a
              href="https://tiktok.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/70 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
            >
              <TikTokIcon />
            </a>
            <a
              href="mailto:hello@abbycakes.ng"
              aria-label="Email"
              className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/70 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
            >
              <Mail size={16} />
            </a>
          </div>
          <p className="text-xs text-cocoa-faint">
            © {new Date().getFullYear()} {BRAND.name}. Baked, styled &amp; delivered in Lagos.
          </p>
        </div>
      </div>
    </footer>
  );
}
