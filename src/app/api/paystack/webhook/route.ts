import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/paystack";
import { sendEmail } from "@/lib/email";
import { naira } from "@/lib/utils";
import { dbEnabled } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Paystack → Abby: mark orders paid, email the customer, ping the phone. */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: {
    event: string;
    data?: {
      reference?: string;
      amount?: number;
      status?: string;
      metadata?: Record<string, unknown>;
      customer?: { email?: string };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  if (event.event !== "charge.success" && event.event !== "charge.failed") {
    return NextResponse.json({ received: true });
  }

  const reference = event.data?.reference ?? "";
  const meta = event.data?.metadata ?? {};
  const code = String(meta.orderCode ?? reference.split("_")[1] ?? "");
  if (!code) return NextResponse.json({ received: true });

  const paidOk = event.event === "charge.success";
  const amount = (event.data?.amount ?? 0) / 100;
  const pay = String(meta.pay ?? "full");

  if (dbEnabled) {
    const { getDb, schema } = await import("@/lib/db");
    const { eq } = await import("drizzle-orm");
    const db = getDb();

    const [order] = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.code, code))
      .limit(1);

    if (order) {
      const paymentStatus = !paidOk
        ? "failed"
        : pay === "deposit"
          ? "deposit_paid"
          : "paid";

      await db
        .update(schema.orders)
        .set({
          paymentStatus,
          paid: paidOk ? amount : order.paid,
          paymentRef: reference,
          updatedAt: new Date(),
          history: [
            ...(order.history ?? []),
            { status: paidOk ? "payment_received" : "payment_failed", at: new Date().toISOString() },
          ],
        })
        .where(eq(schema.orders.code, code));

      if (paidOk && order.email) {
        await sendEmail({
          to: order.email,
          subject: `Order ${code} confirmed — we're on it`,
          kind: "order-confirmation",
          vars: {
            name: order.customerName,
            code,
            date: order.orderDate,
            window: order.timeWindow,
            total: naira(order.total),
            paid: naira(amount),
          },
        });
      }
    }
  } else {
    const { demoListOrders } = await import("@/lib/orders");
    const found = demoListOrders().find((o) => o.code === code);
    if (found) {
      found.paymentStatus = paidOk
        ? pay === "deposit"
          ? "deposit_paid"
          : "paid"
        : "failed";
    }
  }

  return NextResponse.json({ received: true });
}
