import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  Layers,
  PackageCheck,
  Wallet,
  ArrowRight,
  Inbox,
} from "lucide-react";
import { getAdminOrders, getAdminRequests, getAdminStats } from "@/app/admin/data";
import { statusLabel } from "@/lib/order-status";
import { naira, formatDate, timeAgo, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const STATUS_CHIP: Record<string, string> = {
  confirmed: "bg-blush text-raspberry",
  preparing: "bg-champagne-soft text-gold-dark",
  out_for_delivery: "bg-gold-soft text-cocoa",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-raspberry-soft text-raspberry-dark",
};

export default async function AdminDashboard() {
  const [stats, orders, requests] = await Promise.all([
    getAdminStats(),
    getAdminOrders(),
    getAdminRequests(),
  ]);

  const recent = orders.slice(0, 6);
  const newRequests = requests.filter((r) => r.status === "new").slice(0, 4);

  const cards = [
    {
      icon: CalendarDays,
      label: "Orders today",
      value: `${stats.todayOrders} / ${stats.todayOrders + stats.capacityLeft}`,
      sub: `${stats.capacityLeft} slot${stats.capacityLeft === 1 ? "" : "s"} left`,
    },
    {
      icon: Wallet,
      label: "Collected",
      value: naira(stats.revenue),
      sub: "deposits + full payments",
    },
    {
      icon: Inbox,
      label: "Open requests",
      value: String(stats.openRequests),
      sub: "custom quotes to send",
    },
    {
      icon: Layers,
      label: "Total orders",
      value: String(stats.totalOrders),
      sub: "all time",
    },
  ];

  return (
    <div className="space-y-6">
      {stats.demo && (
        <div className="rounded-2xl border border-champagne bg-champagne-soft px-4 py-3 text-sm text-gold-dark">
          <strong>Demo mode:</strong> no DATABASE_URL set — orders live in memory (resets on
          restart) and the catalogue is read-only. Add Neon credentials to go live.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-champagne-soft bg-white p-4 shadow-soft"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-raspberry text-white">
              <c.icon size={16} />
            </span>
            <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-widest text-cocoa-faint">
              {c.label}
            </p>
            <p className="display text-[1.5rem] leading-tight text-cocoa">{c.value}</p>
            <p className="text-[0.7rem] text-cocoa-faint">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* recent orders */}
        <section className="overflow-hidden rounded-2xl border border-champagne-soft bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-champagne-soft px-5 py-4">
            <h2 className="display text-[1.15rem]">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-raspberry hover:underline"
            >
              All orders <ArrowRight size={13} />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-cocoa-faint">
              Nothing yet — orders will appear here the moment they land.
            </p>
          ) : (
            <ul className="divide-y divide-champagne-soft">
              {recent.map((o) => (
                <li key={o.code} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-cocoa">
                      {o.code}
                      <span className="ml-2 font-normal text-cocoa-faint">
                        {o.customerName}
                      </span>
                    </p>
                    <p className="truncate text-xs text-cocoa-faint">
                      {formatDate(o.orderDate, { year: undefined })} · {o.items || "—"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-raspberry">
                    {naira(o.total)}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider",
                      STATUS_CHIP[o.status] ?? "bg-blush-soft text-cocoa-soft"
                    )}
                  >
                    {statusLabel(o.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* new requests */}
        <section className="overflow-hidden rounded-2xl border border-champagne-soft bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-champagne-soft px-5 py-4">
            <h2 className="display text-[1.15rem]">New requests</h2>
            <Link
              href="/admin/custom"
              className="inline-flex items-center gap-1 text-xs font-bold text-raspberry hover:underline"
            >
              All requests <ArrowRight size={13} />
            </Link>
          </div>
          {newRequests.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-cocoa-faint">
              Inbox zero — custom requests will show up here.
            </p>
          ) : (
            <ul className="divide-y divide-champagne-soft">
              {newRequests.map((r) => (
                <li key={r.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-bold text-cocoa">
                      {r.name}
                      <span className="ml-2 font-normal text-cocoa-faint">
                        {r.type === "custom-cake" ? "Custom cake" : "Decor"}
                      </span>
                    </p>
                    <span className="shrink-0 text-[0.65rem] text-cocoa-faint">
                      {timeAgo(r.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-cocoa-soft">{r.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/orders" className="btn btn-primary">
          <PackageCheck size={16} /> Manage orders
        </Link>
        <Link href="/admin/custom" className="btn btn-secondary">
          Quote requests
        </Link>
        <Link href="/admin/items" className="btn btn-ghost">
          Catalogue
        </Link>
      </div>
    </div>
  );
}
