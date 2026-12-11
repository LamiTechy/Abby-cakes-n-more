"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  Search,
  Share2,
  Truck,
  X,
} from "lucide-react";
import type { PublicOrder } from "@/lib/orders";
import {
  ORDER_STATUSES,
  STATUS_META,
  paymentSummary,
  statusBlurb,
  statusLabel,
  statusStep,
} from "@/lib/order-status";
import { useMyOrders } from "@/lib/my-orders";
import { TIME_WINDOWS } from "@/lib/availability";
import { ItemImg } from "@/components/ItemImg";
import { naira, cn, formatDate, timeAgo, whatsappLink, WHATSAPP_NUMBER } from "@/lib/utils";

function StatusIcon({ status }: { status: string }) {
  if (status === "delivered") return <PackageCheck size={22} />;
  if (status === "out_for_delivery") return <Truck size={22} />;
  if (status === "preparing") return <Loader2 size={22} className="animate-spin" />;
  return <Check size={22} />;
}

function Timeline({ order }: { order: PublicOrder }) {
  const reduce = useReducedMotion();
  const cancelled = order.status === "cancelled";
  const current = statusStep(order.status);
  const pct = cancelled ? 0 : (current / (ORDER_STATUSES.length - 1)) * 100;

  return (
    <div className="rounded-sheet border border-champagne-soft bg-white/85 p-5 shadow-soft">
      {/* desktop-ish rail */}
      <div className="relative mb-5 hidden sm:block">
        <div className="absolute inset-x-0 top-[18px] h-1 rounded-full bg-blush-soft" />
        <motion.div
          className="absolute left-0 top-[18px] h-1 rounded-full bg-raspberry"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }}
        />
        <div className="relative flex justify-between">
          {ORDER_STATUSES.map((s, i) => {
            const done = !cancelled && i <= current;
            return (
              <div key={s} className="flex w-24 flex-col items-center gap-1.5 text-center">
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full border-2 transition-colors",
                    done
                      ? "border-raspberry bg-raspberry text-white"
                      : "border-champagne bg-white text-cocoa-faint"
                  )}
                >
                  {done ? <Check size={15} strokeWidth={3} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-[0.66rem] font-bold uppercase tracking-wider",
                    i === current && !cancelled ? "text-raspberry" : "text-cocoa-faint"
                  )}
                >
                  {STATUS_META[s].label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* mobile rail */}
      <div className="flex items-center gap-2 sm:hidden">
        {ORDER_STATUSES.map((s, i) => (
          <div key={s} className="flex-1">
            <div
              className={cn(
                "h-1.5 rounded-full",
                !cancelled && i <= current ? "bg-raspberry" : "bg-blush-soft"
              )}
            />
            {i === current && !cancelled && (
              <p className="mt-1.5 text-[0.6rem] font-bold uppercase tracking-wider text-raspberry">
                {STATUS_META[s].label}
              </p>
            )}
          </div>
        ))}
      </div>

      <div
        className={cn(
          "mt-4 flex items-start gap-3 rounded-2xl px-4 py-3.5",
          cancelled ? "bg-raspberry-soft" : "bg-blush-soft"
        )}
      >
        <span
          className={cn(
            "grid h-11 w-11 shrink-0 place-items-center rounded-full text-white",
            cancelled ? "bg-raspberry" : "bg-raspberry"
          )}
        >
          <StatusIcon status={order.status} />
        </span>
        <div className="min-w-0">
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-gold-dark">
            {cancelled ? "Update" : `Step ${current + 1} of ${ORDER_STATUSES.length}`}
          </p>
          <h3 className="display text-[1.25rem] leading-tight">{statusLabel(order.status)}</h3>
          <p className="mt-0.5 text-sm text-cocoa-soft">{statusBlurb(order.status)}</p>
        </div>
        <span className="ml-auto shrink-0 text-[0.65rem] text-cocoa-faint">
          {timeAgo(order.updatedAt)}
        </span>
      </div>
    </div>
  );
}

function OrderCard({ order, onCopy, copied }: { order: PublicOrder; onCopy: () => void; copied: boolean }) {
  const windowLabel =
    TIME_WINDOWS.find((w) => w.id === order.timeWindow)?.label ?? order.timeWindow;
  const pay = paymentSummary(order.paymentStatus, order.total, order.paid);

  return (
    <div className="rounded-sheet border border-champagne-soft bg-white/85 shadow-soft">
      <div className="flex items-center justify-between gap-3 border-b border-champagne-soft px-5 py-4">
        <div>
          <p className="label-caps text-gold-dark">Order</p>
          <p className="display text-[1.35rem] leading-tight text-raspberry">{order.code}</p>
        </div>
        <button
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 rounded-full border border-champagne-soft bg-white px-3.5 py-2 text-xs font-bold text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      <div className="flex gap-3 px-5 py-4">
        {order.lines.slice(0, 4).map((l, i) => (
          <span key={i} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-champagne-soft">
            <ItemImg src={l.image} alt="" sizes="64px" className="h-full w-full" />
          </span>
        ))}
        <div className="min-w-0 flex-1 self-center">
          <p className="truncate text-sm font-bold text-cocoa">
            {order.lines.map((l) => `${l.name}${l.qty > 1 ? ` ×${l.qty}` : ""}`).join(" + ")}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-cocoa-faint">
            <MapPin size={12} />{" "}
            {order.deliveryType === "pickup"
              ? "Studio pickup"
              : order.deliveryType === "setup"
                ? "On-site setup"
                : "Delivery"}
            {order.recipientName ? ` · for ${order.recipientName}` : ""}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 divide-x divide-champagne-soft border-t border-champagne-soft text-sm">
        <div className="px-5 py-3.5">
          <dt className="text-[0.62rem] font-bold uppercase tracking-wider text-cocoa-faint">When</dt>
          <dd className="mt-0.5 font-bold text-cocoa">
            {formatDate(order.orderDate)}
            <span className="block text-xs font-semibold text-cocoa-soft">{windowLabel}</span>
          </dd>
        </div>
        <div className="px-5 py-3.5">
          <dt className="text-[0.62rem] font-bold uppercase tracking-wider text-cocoa-faint">Payment</dt>
          <dd className="mt-0.5 font-bold text-cocoa">
            {naira(order.paid)} paid
            <span className="block text-xs font-semibold text-cocoa-soft">
              {pay.balance > 0 ? `${naira(pay.balance)} balance due` : pay.phrase}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function TrackView() {
  const params = useSearchParams();
  const initial = params.get("code")?.toUpperCase() ?? "";
  const myCodes = useMyOrders();

  const [code, setCode] = useState(initial);
  const [input, setInput] = useState(initial);
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">(
    initial ? "loading" : "idle"
  );
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async (c: string, silent = false) => {
    const clean = c.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!clean) return;
    if (!silent) setState("loading");
    try {
      const res = await fetch(`/api/orders/${clean}`);
      if (!res.ok) throw new Error("not found");
      const data = (await res.json()) as PublicOrder;
      setOrder(data);
      setCode(clean);
      setState("idle");
    } catch {
      if (!silent) {
        setOrder(null);
        setState("error");
      }
    }
  }, []);

  // initial + poll
  useEffect(() => {
    if (initial) void load(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  useEffect(() => {
    if (!code) return;
    timer.current = setInterval(() => void load(code, true), 30_000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [code, load]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = input.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!clean) return;
    window.history.replaceState(null, "", `/orders?code=${clean}`);
    void load(clean);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/orders?code=${code}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/orders?code=${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Abby order ${code}`, url });
      } catch {
        /* dismissed */
      }
    } else {
      void copyLink();
    }
  };

  return (
    <div className="grain relative min-h-dvh bg-cream pb-24">
      <div className="blob -right-16 top-20 h-52 w-52 bg-blush" />

      <header className="relative z-10 px-5 pt-6 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Order tracking</p>
          <h1 className="display mt-1.5 text-[2rem] leading-tight sm:text-[2.4rem]">
            Track an order
          </h1>
          <p className="mt-1 text-sm text-cocoa-faint">
            Enter your order code (like <strong className="text-raspberry">AC-1234</strong>) —
            or pick one you placed on this device.
          </p>

          <form onSubmit={submit} className="mt-4 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-faint"
              />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value.toUpperCase())}
                placeholder="AC-0000"
                aria-label="Order code"
                className="w-full rounded-full border border-champagne-soft bg-white/90 py-3 pl-11 pr-4 text-sm font-bold uppercase tracking-wider text-cocoa placeholder:font-semibold placeholder:tracking-normal placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20"
              />
            </div>
            <button type="submit" className="btn btn-primary !px-5" disabled={state === "loading"}>
              {state === "loading" ? <Loader2 size={16} className="animate-spin" /> : "Track"}
            </button>
          </form>

          {myCodes.length > 0 && (
            <div className="mt-4">
              <p className="label-caps text-cocoa-faint">Your recent orders</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {myCodes.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setInput(c);
                      window.history.replaceState(null, "", `/orders?code=${c}`);
                      void load(c);
                    }}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                      c === code && order
                        ? "border-raspberry bg-raspberry text-white"
                        : "border-champagne-soft bg-white/80 text-cocoa-soft hover:border-raspberry hover:text-raspberry"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-6 max-w-2xl space-y-4 px-5 sm:px-8">
        {state === "loading" && !order && (
          <div className="flex flex-col items-center gap-3 py-16 text-cocoa-faint">
            <Loader2 size={26} className="animate-spin text-raspberry" />
            <p className="text-sm font-semibold">Finding your order…</p>
          </div>
        )}

        {state === "error" && (
          <div className="rounded-sheet border border-raspberry/25 bg-raspberry-soft px-5 py-6 text-center">
            <X size={26} className="mx-auto text-raspberry" />
            <h2 className="display mt-2 text-lg">We couldn&apos;t find that code</h2>
            <p className="mt-1 text-sm text-cocoa-soft">
              Double-check the code from your confirmation message or WhatsApp.
            </p>
          </div>
        )}

        {order && (
          <>
            <Timeline order={order} />
            <OrderCard order={order} onCopy={copyLink} copied={copied} />

            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappLink(
                  WHATSAPP_NUMBER,
                  `Hi Abby! Quick question about order ${order.code} 🎉`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <MessageCircle size={16} /> Chat about this order
              </a>
              <button onClick={share} className="btn btn-ghost">
                {copied ? <Check size={15} /> : <Share2 size={15} />} Share status
              </button>
              <button
                onClick={() => void load(code)}
                className="btn btn-ghost"
                aria-label="Refresh status"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
          </>
        )}

        {!order && state !== "loading" && myCodes.length === 0 && (
          <div className="rounded-sheet border border-dashed border-champagne bg-white/60 px-6 py-12 text-center">
            <PackageCheck size={34} className="mx-auto text-raspberry/70" />
            <h2 className="display mt-3 text-[1.3rem]">No order yet?</h2>
            <p className="mx-auto mt-1.5 max-w-xs text-sm text-cocoa-faint">
              When you place one, the code lands here automatically — and you can always track
              it from this page.
            </p>
            <div className="mt-5 flex flex-col items-center gap-3">
              <Link href="/order" className="btn btn-primary">
                Make It Abby
              </Link>
              <Link href="/explore" className="btn btn-ghost">
                Browse designs first
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
