import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, computeOrder, OrderError, type CreateOrderInput } from "@/lib/orders";
import { initTransaction, paystackEnabled } from "@/lib/paystack";

export const dynamic = "force-dynamic";

const lineSchema = z.object({
  slug: z.string().min(1).max(80),
  qty: z.number().int().min(1).max(99),
  config: z.record(z.string(), z.unknown()),
});

const schema = z.object({
  lines: z.array(lineSchema).min(1).max(12),
  pay: z.enum(["deposit", "full"]),
  customerName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal("")),
  phone: z
    .string()
    .min(7)
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
  orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeWindow: z.string().min(1).max(40),
  deliveryType: z.enum(["delivery", "setup", "pickup"]),
  zone: z.string().max(40).optional(),
  area: z.string().max(80).optional(),
  address: z.string().min(5).max(240),
  contactPerson: z.string().max(80).optional(),
  recipientName: z.string().max(80).optional(),
  message: z.string().max(500).optional(),
  cardText: z.string().max(400).optional(),
  inscription: z.string().max(60).optional(),
  secretNote: z.string().max(500).optional(),
  inspirationPhotos: z.array(z.string()).max(3).optional(),
  promoCode: z.string().max(20).optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data as CreateOrderInput;

  // inspiration photos: cap payload size (inline demo images are downscaled client-side)
  const photoBytes = (input.inspirationPhotos ?? []).reduce((n, p) => n + p.length, 0);
  if (photoBytes > 3_000_000) {
    return NextResponse.json({ error: "Inspiration photos are too large." }, { status: 413 });
  }

  try {
    const computed = await computeOrder(input);
    const order = await createOrder(input);

    if (paystackEnabled && input.email) {
      const reference = `abby_${order.code}_${input.pay}`;
      try {
        const { authorization_url } = await initTransaction({
          email: input.email,
          amount: computed.amountDueNow,
          reference,
          metadata: {
            orderCode: order.code,
            orderId: order.id,
            pay: input.pay,
            total: computed.total,
            deposit: computed.deposit,
          },
        });
        return NextResponse.json({
          paymentUrl: authorization_url,
          reference,
          code: order.code,
          total: computed.total,
          dueNow: computed.amountDueNow,
        });
      } catch (err) {
        // Payment gateway unreachable — keep the order, let the studio settle it.
        console.error("[orders] paystack init failed", err);
        return NextResponse.json({
          code: order.code,
          shareToken: order.shareToken,
          total: computed.total,
          deposit: computed.deposit,
          dueNow: computed.amountDueNow,
          paymentUrl: null,
        });
      }
    }

    // Demo mode (no Paystack key): settle instantly so the flow is completable.
    return NextResponse.json({
      code: order.code,
      shareToken: order.shareToken,
      total: computed.total,
      deposit: computed.deposit,
      dueNow: computed.amountDueNow,
      demo: true,
    });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.code === "capacity" || err.code === "lead" ? 409 : 400 }
      );
    }
    console.error("[orders] create failed", err);
    return NextResponse.json({ error: "Something went wrong creating your order." }, { status: 500 });
  }
}
