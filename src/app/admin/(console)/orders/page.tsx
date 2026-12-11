import type { Metadata } from "next";
import { getAdminOrders } from "@/app/admin/data";
import { setOrderStatusForm } from "@/app/admin/actions";
import { ORDER_STATUSES, statusLabel } from "@/lib/order-status";
import { naira, formatDate, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

const STATUSES = [...ORDER_STATUSES, "cancelled"] as const;

const CHIP: Record<string, string> = {
  confirmed: "bg-blush text-raspberry",
  preparing: "bg-champagne-soft text-gold-dark",
  out_for_delivery: "bg-gold-soft text-cocoa",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-raspberry-soft text-raspberry-dark",
};

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div className="space-y-5">
      <header>
        <h1 className="display text-[1.8rem] leading-tight">Orders</h1>
        <p className="mt-1 text-sm text-cocoa-faint">
          {orders.length} total · advance a status to notify the customer&apos;s phone.
        </p>
      </header>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-champagne bg-white/70 px-6 py-16 text-center text-sm text-cocoa-faint">
          No orders yet. Place one from the storefront to see it here.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <article
              key={o.code}
              className="rounded-2xl border border-champagne-soft bg-white p-4 shadow-soft sm:p-5"
            >
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="display text-[1.2rem] text-raspberry">{o.code}</h2>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider",
                        CHIP[o.status] ?? "bg-blush-soft text-cocoa-soft"
                      )}
                    >
                      {statusLabel(o.status)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider",
                        o.paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : o.paymentStatus === "deposit_paid"
                            ? "bg-champagne-soft text-gold-dark"
                            : "bg-raspberry-soft text-raspberry-dark"
                      )}
                    >
                      {o.paymentStatus.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-cocoa-soft">
                    <strong className="text-cocoa">{o.customerName}</strong> · {o.phone}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-cocoa-faint">
                    {formatDate(o.orderDate)} · {o.timeWindow} · {o.deliveryType} —{" "}
                    {o.items || "—"}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-cocoa">{naira(o.total)}</p>
                  <p className="text-xs text-cocoa-faint">paid {naira(o.paid)}</p>
                </div>
              </div>

              <form
                action={setOrderStatusForm}
                className="mt-3 flex flex-wrap items-center gap-2 border-t border-champagne-soft pt-3"
              >
                <input type="hidden" name="code" value={o.code} />
                <label className="label-caps text-cocoa-faint" htmlFor={`st-${o.code}`}>
                  Status
                </label>
                <select
                  id={`st-${o.code}`}
                  name="status"
                  defaultValue={o.status}
                  className="rounded-full border border-champagne-soft bg-white px-3.5 py-2 text-xs font-bold text-cocoa focus:border-raspberry focus:outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s)}
                    </option>
                  ))}
                </select>
                <button className="btn btn-primary !px-4 !py-2 !text-xs">Update</button>
                <span className="ml-auto text-[0.65rem] text-cocoa-faint">
                  {formatDate(o.createdAt.slice(0, 10), { year: undefined })}
                </span>
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
