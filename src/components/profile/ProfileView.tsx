"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronRight,
  Compass,
  Heart,
  HelpCircle,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Receipt,
  Sparkles,
  Clock,
} from "lucide-react";
import { useMyOrders } from "@/lib/my-orders";
import { useSweetList } from "@/lib/sweet-list";
import { BUSINESS } from "@/lib/config";
import { Mark } from "@/components/brand";
import { cn, BRAND } from "@/lib/utils";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

type PushState = "hidden" | "off" | "on" | "busy" | "error";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="label-caps text-gold-dark">{title}</h2>
      <div className="mt-2.5 overflow-hidden rounded-sheet border border-champagne-soft bg-white/80 shadow-soft">
        {children}
      </div>
    </section>
  );
}

function Row({
  icon: Icon,
  label,
  sub,
  href,
  onClick,
  active,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  sub?: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
}) {
  const inner = (
    <>
      <span
        className={cn(
          "grid h-9 w-9 shrink-0 place-items-center rounded-full",
          active ? "bg-raspberry text-white" : "bg-blush-soft text-raspberry"
        )}
      >
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-cocoa">{label}</span>
        {sub && <span className="block truncate text-xs text-cocoa-faint">{sub}</span>}
      </span>
      <ChevronRight size={16} className="shrink-0 text-cocoa-faint" />
    </>
  );
  const cls = "flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-blush-soft/60";
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function ProfileView() {
  const sweet = useSweetList();
  const myOrders = useMyOrders();
  const [push, setPush] = useState<PushState>(VAPID ? "off" : "hidden");

  useEffect(() => {
    if (!VAPID) return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setPush("hidden");
      return;
    }
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription();
      if (sub) setPush("on");
    }).catch(() => setPush("off"));
  }, []);

  const enablePush = async () => {
    if (push === "busy" || push === "on") return;
    setPush("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPush("off");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID),
      });
      const json = sub.toJSON();
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys }),
      });
      setPush("on");
    } catch {
      setPush("error");
    }
  };

  return (
    <div className="grain relative min-h-dvh bg-cream pb-10">
      <div className="blob -left-16 top-6 h-48 w-48 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white ring-1 ring-champagne-soft shadow-soft">
            <Mark className="h-10 w-10" />
          </span>
          <div className="min-w-0">
            <p className="label-caps text-gold-dark">Your corner</p>
            <h1 className="display text-[1.7rem] leading-tight">Hey there, sweet tooth</h1>
            <p className="mt-0.5 text-xs text-cocoa-faint">
              No account needed — everything lives on this device.
            </p>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-2xl px-5 sm:px-8">
        {/* quick actions */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            { href: "/order", icon: Sparkles, label: "Make It Abby", sub: "Start an order" },
            { href: "/explore", icon: Compass, label: "Explore", sub: "25 designs" },
            { href: "/sweet-list", icon: Heart, label: "Sweet List", sub: `${sweet.length} saved` },
            { href: "/orders", icon: Receipt, label: "Track order", sub: `${myOrders.length} placed` },
          ].map(({ href, icon: Icon, label, sub }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-2xl border border-champagne-soft bg-white/80 p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-raspberry/40 hover:shadow-lift"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-raspberry text-white transition group-hover:scale-105">
                <Icon size={18} />
              </span>
              <p className="mt-3 text-sm font-bold text-cocoa">{label}</p>
              <p className="text-[0.7rem] text-cocoa-faint">{sub}</p>
            </Link>
          ))}
        </div>

        {myOrders.length > 0 && (
          <Section title="Recent orders">
            {myOrders.slice(0, 4).map((code) => (
              <Row
                key={code}
                icon={Receipt}
                label={code}
                sub="Tap to see live status"
                href={`/orders?code=${code}`}
              />
            ))}
          </Section>
        )}

        {push !== "hidden" && (
          <Section title="Notifications">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                  push === "on" ? "bg-raspberry text-white" : "bg-blush-soft text-raspberry"
                )}
              >
                <Bell size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-cocoa">Order updates</span>
                <span className="block text-xs text-cocoa-faint">
                  {push === "on"
                    ? "On — we'll ping you at every step."
                    : push === "error"
                      ? "Couldn't enable — check browser permissions."
                      : "Get a ping when your order moves."}
                </span>
              </span>
              {push !== "on" && (
                <button
                  onClick={enablePush}
                  disabled={push === "busy"}
                  className="btn btn-primary !px-4 !py-2 !text-xs"
                >
                  {push === "busy" ? "Enabling…" : "Enable"}
                </button>
              )}
              {push === "on" && (
                <span className="rounded-full bg-blush px-3 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-raspberry">
                  On
                </span>
              )}
            </div>
          </Section>
        )}

        <Section title="Talk to a human">
          <Row
            icon={MessageCircle}
            label="WhatsApp the studio"
            sub="Fastest replies, 9am–7pm"
            href={`https://wa.me/${BUSINESS.whatsapp}`}
          />
          <Row icon={Phone} label="Call us" sub={BUSINESS.phone} href={`tel:${BUSINESS.phone.replace(/\s/g, "")}`} />
          <Row icon={Mail} label="Email" sub={BUSINESS.email} href={`mailto:${BUSINESS.email}`} />
          <Row
            icon={MapPin}
            label="Studio"
            sub={BUSINESS.studio}
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.studio)}`}
          />
          <Row icon={Clock} label="Opening hours" sub={BUSINESS.hours.map((h) => `${h.days} ${h.time}`).join(" · ")} />
          <Row
            icon={Instagram}
            label="Instagram"
            sub={BUSINESS.instagram}
            href="https://instagram.com/"
          />
        </Section>

        <Section title="The fine print">
          <Row icon={HelpCircle} label="FAQ" sub="Allergies, servings, storage" href="/faq" />
          <Row icon={Receipt} label="Delivery & policies" sub="Lead times, deposits, refunds" href="/policies" />
          <Row icon={Mail} label="Contact & custom requests" sub="Tell us what you're dreaming of" href="/contact" />
        </Section>

        <p className="mt-8 text-center text-[0.68rem] text-cocoa-faint">
          Abby Cakes &amp; More · Lagos · {BRAND.tagline}
        </p>
      </div>
    </div>
  );
}
