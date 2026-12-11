import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle, PackageCheck, Truck } from "lucide-react";
import { getOrderByCode } from "@/lib/orders";
import { verifyTransaction, paystackEnabled } from "@/lib/paystack";
import { sendEmail } from "@/lib/email";
import { formatDate, naira, whatsappLink, WHATSAPP_NUMBER, BRAND } from "@/lib/utils";
import { TIME_WINDOWS } from "@/lib/availability";
import { Confetti } from "@/components/order/Confetti";
import { AddToCalendar } from "@/components/order/AddToCalendar";
import { DraftReset } from "@/components/order/DraftReset";
import { ItemImg } from "@/components/ItemImg";

export const dynamic = "force-dynamic";

async function settlePayment(reference: string): Promise<string | null> {
  if (!paystackEnabled) return null;
  try {
    const result = await verifyTransaction(reference);
    if (result.status !== "success") return null;
    const code = String(result.metadata.orderCode ?? "");
    if (!code) return null;

    const order = await getOrderByCode(code);
    if (!order) return null;

    if (order.paymentStatus === "pending" && process.env.DATABASE_URL) {
      const { getDb, schema } = await import("@/lib/db");
      const { eq } = await import("drizzle-orm");
      const db = getDb();

      await db
        .update(schema.orders)
        .set({
          paymentStatus: result.metadata.pay === "deposit" ? "deposit_paid" : "paid",
          paid: Math.round(result.amount),
          paymentRef: reference,
          updatedAt: new Date(),
        })
        .where(eq(schema.orders.code, code));

      const [row] = await db
        .select({ email: schema.orders.email, name: schema.orders.customerName })
        .from(schema.orders)
        .where(eq(schema.orders.code, code))
        .limit(1);

      if (row?.email) {
        await sendEmail({
          to: row.email,
          subject: `Order ${code} confirmed — we're on it`,
          kind: "order-confirmation",
          vars: {
            name: row.name ?? "",
            code,
            date: order.orderDate,
            window: order.timeWindow,
            total: naira(order.total),
            paid: naira(result.amount),
          },
        });
      }
    }
    return code;
  } catch (err) {
    console.error("[confirm] settle failed", err);
    return null;
  }
}

export default async function OrderConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; code?: string }>;
}) {
  const { reference, code: codeParam } = await searchParams;

  let code = codeParam?.toUpperCase() ?? null;
  if (reference) {
    code = (await settlePayment(reference)) ?? code;
  }
  if (!code) notFound();

  const order = await getOrderByCode(code);
  if (!order) notFound();

  const windowLabel =
    TIME_WINDOWS.find((w) => w.id === order.timeWindow)?.label ?? order.timeWindow;

  const waMessage = `Hi Abby! Confirming my order ${order.code} 🎉\n\nDate: ${formatDate(order.orderDate)} (${windowLabel})\nTotal: ${naira(order.total)}\nPaid: ${naira(order.paid)}`;

  return (
    <div className="grain relative min-h-dvh overflow-hidden bg-cream px-5 py-10">
      <Confetti />
      <DraftReset code={order.code} />
      <div className="blob -left-16 top-10 h-56 w-56 bg-blush" />
      <div className="blob -right-16 top-52 h-52 w-52 bg-champagne-soft" />

      <div className="relative z-10 mx-auto max-w-lg">
        <div className="text-center">
          <span className="mx-auto grid h-20 w-20 animate-[pop_0.5s_cubic-bezier(0.22,1.2,0.36,1)] place-items-center rounded-full bg-raspberry text-white shadow-lift">
            <CheckCircle2 size={38} strokeWidth={2.2} />
          </span>
          <p className="label-caps mt-6 text-gold-dark">Consider it handled</p>
          <h1 className="display mt-2 text-[2.2rem] leading-tight">
            {order.paymentStatus === "pending" ? "Order received!" : "You're all paid up!"}
          </h1>
          <p className="mt-3 text-cocoa-soft">
            Order <strong className="text-raspberry">{order.code}</strong> is booked for{" "}
            <strong>{formatDate(order.orderDate)}</strong>, {windowLabel.toLowerCase()}. We&apos;ll
            write the moment it moves to preparation.
          </p>
        </div>

        <div className="mt-7 overflow-hidden rounded-sheet border border-champagne-soft bg-white/85 shadow-soft">
          <div className="flex gap-3 p-4">
            {order.lines.slice(0, 3).map((l, i) => (
              <span key={i} className="h-16 w-16 overflow-hidden rounded-xl ring-1 ring-champagne-soft">
                <ItemImg src={l.image} alt="" sizes="64px" className="h-full w-full" />
              </span>
            ))}
            <div className="min-w-0 flex-1 self-center">
              <p className="truncate text-sm font-bold text-cocoa">
                {order.lines.map((l) => l.name).join(" + ")}
              </p>
              <p className="text-xs text-cocoa-faint">
                {order.deliveryType === "pickup"
                  ? "Studio pickup"
                  : order.deliveryType === "setup"
                    ? "On-site setup"
                    : "Delivery"}{" "}
                · {order.recipientName ? `for ${order.recipientName}` : "for you"}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-champagne-soft border-t border-champagne-soft text-center text-sm">
            <div className="p-3">
              <dt className="text-[0.62rem] uppercase tracking-wider text-cocoa-faint">Total</dt>
              <dd className="font-bold text-cocoa">{naira(order.total)}</dd>
            </div>
            <div className="p-3">
              <dt className="text-[0.62rem] uppercase tracking-wider text-cocoa-faint">Paid</dt>
              <dd className="font-bold text-raspberry">{naira(order.paid)}</dd>
            </div>
            <div className="p-3">
              <dt className="text-[0.62rem] uppercase tracking-wider text-cocoa-faint">Status</dt>
              <dd className="font-bold capitalize text-cocoa">{order.status}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <AddToCalendar date={order.orderDate} timeWindow={order.timeWindow} code={order.code} />
          <a
            href={whatsappLink(WHATSAPP_NUMBER, waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <MessageCircle size={16} /> Confirm on WhatsApp
          </a>
        </div>

        <div className="mt-5 flex flex-col items-center gap-3">
          <Link
            href={`/orders?code=${order.code}`}
            className="btn btn-ghost"
          >
            <PackageCheck size={16} /> Track this order
          </Link>
          <Link href="/" className="text-sm font-semibold text-cocoa-faint hover:text-raspberry">
            Back to the sweet stuff →
          </Link>
        </div>

        <div className="mt-10 rounded-sheet border border-champagne-soft bg-blush-soft/70 p-5 text-center">
          <Truck className="mx-auto text-raspberry" size={20} />
          <p className="mt-2 text-sm text-cocoa-soft">
            Keep this code handy — you can share the tracking link with whoever&apos;s arranging
            the surprise. {BRAND.tagline}
          </p>
        </div>
      </div>
    </div>
  );
}
