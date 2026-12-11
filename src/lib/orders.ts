import { randomBytes } from "node:crypto";
import { BUSINESS, zoneFee } from "@/lib/config";
import { getDayInfo } from "@/lib/availability";
import { computeLinePrice, type ItemConfig } from "@/lib/pricing";
import { dbEnabled } from "@/lib/db";
import { paystackEnabled } from "@/lib/paystack";
import { itemImage } from "@/lib/utils";

export type OrderLineInput = {
  slug: string;
  qty: number;
  config: ItemConfig;
};

export type CreateOrderInput = {
  lines: OrderLineInput[];
  pay: "deposit" | "full";
  customerName: string;
  email?: string;
  phone: string;
  orderDate: string;
  timeWindow: string;
  deliveryType: "delivery" | "setup" | "pickup";
  zone?: string;
  area?: string;
  address: string;
  contactPerson?: string;
  recipientName?: string;
  message?: string;
  cardText?: string;
  inscription?: string;
  secretNote?: string;
  inspirationPhotos?: string[];
  promoCode?: string;
};

export class OrderError extends Error {
  constructor(
    message: string,
    public code: "capacity" | "lead" | "validation" | "not_found" = "validation"
  ) {
    super(message);
  }
}

export type PricedLine = {
  slug: string;
  name: string;
  kind: string;
  image: string;
  qty: number;
  unitPrice: number;
  total: number;
  config: ItemConfig;
  summary: string[];
};

export type ComputedOrder = {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  deposit: number;
  amountDueNow: number;
};

/** Price everything server-side — never trust a client total. */
export async function computeOrder(input: CreateOrderInput): Promise<ComputedOrder> {
  const { getItem } = await import("@/lib/catalogue");
  const { configSummary } = await import("@/lib/pricing");

  const lines: PricedLine[] = [];
  for (const line of input.lines) {
    const item = await getItem(line.slug);
    if (!item) throw new OrderError(`Unknown item: ${line.slug}`);
    const unitPrice = computeLinePrice(item, line.config);
    const qty = Math.max(1, Math.min(99, line.qty || 1));
    lines.push({
      slug: item.slug,
      name: item.name,
      kind: item.kind,
      image: itemImage(item),
      qty,
      unitPrice,
      total: unitPrice * qty,
      config: line.config,
      summary: configSummary(item, line.config),
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const discount = await lookupPromo(input.promoCode);
  const discounted = discount > 0 ? Math.round(subtotal * (1 - discount / 100)) : subtotal;
  const deliveryFee =
    input.deliveryType === "pickup" ? 0 : zoneFee(input.zone);
  const total = discounted + deliveryFee;
  const deposit = Math.round(total * (BUSINESS.depositPercent / 100));
  const amountDueNow = input.pay === "deposit" ? deposit : total;

  return { lines, subtotal, discount, deliveryFee, total, deposit, amountDueNow };
}

/** Promo codes: hardcoded demo codes, or the `promos` table when live. */
export async function lookupPromo(code?: string): Promise<number> {
  const clean = code?.trim().toUpperCase();
  if (!clean) return 0;
  if (!dbEnabled) {
    const DEMO_PROMOS: Record<string, number> = { SWEET10: 10, ABBY5: 5, WELCOME15: 15 };
    return DEMO_PROMOS[clean] ?? 0;
  }
  try {
    const { getDb, schema } = await import("@/lib/db");
    const { eq, and, gt } = await import("drizzle-orm");
    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.promos)
      .where(
        and(
          eq(schema.promos.code, clean),
          eq(schema.promos.active, true),
          gt(schema.promos.expiresAt, new Date())
        )
      )
      .limit(1);
    return row?.percent ?? 0;
  } catch {
    return 0;
  }
}

/** Enforce lead time + capacity inside a locked transaction (live mode). */
export async function assertCapacity(date: string, minLeadDays: number) {
  const info = await getDayInfo(date, minLeadDays);
  if (!info.available) {
    if (info.reason === "full" || info.reason === "blocked") {
      throw new OrderError(
        info.reason === "blocked"
          ? "That date is blocked — pick another one."
          : "That day is fully booked. Try the next available date.",
        "capacity"
      );
    }
    throw new OrderError(
      `We need at least ${minLeadDays} days' notice for this order.`,
      "lead"
    );
  }
}

function makeCode(): string {
  const n = randomBytes(2).readUInt16BE(0);
  return `AC-${String(1000 + (n % 9000))}`;
}

/* ── demo store (no DATABASE_URL) ───────────────────── */
export type DemoOrder = ComputedOrder & {
  id: string;
  code: string;
  status: string;
  paymentStatus: string;
  shareToken: string;
  createdAt: string;
  input: CreateOrderInput;
};

declare global {
  var __abbyDemoOrders: DemoOrder[] | undefined;
}

function demoOrders(): DemoOrder[] {
  globalThis.__abbyDemoOrders ??= [];
  return globalThis.__abbyDemoOrders;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<{ code: string; id: string; shareToken: string; computed: ComputedOrder; demo: boolean }> {
  const computed = await computeOrder(input);

  const minLead = await minLeadForLines(input.lines);
  await assertCapacity(input.orderDate, minLead);

  const id = randomBytes(12).toString("hex");
  const shareToken = randomBytes(8).toString("hex");

  if (!dbEnabled) {
    const usedToday = demoOrders().filter(
      (o) => o.input.orderDate === input.orderDate && o.status !== "cancelled"
    ).length;
    if (usedToday >= BUSINESS.defaultDailyCapacity) {
      throw new OrderError("That day is fully booked. Try the next available date.", "capacity");
    }
    let code = makeCode();
    while (demoOrders().some((o) => o.code === code)) code = makeCode();
    demoOrders().push({
      ...computed,
      id,
      code,
      status: "confirmed",
      paymentStatus: input.pay === "deposit" ? "deposit_paid" : "paid",
      shareToken,
      createdAt: new Date().toISOString(),
      input,
    });
    return { code, id, shareToken, computed, demo: true };
  }

  const { getDb, schema } = await import("@/lib/db");
  const { eq, and, ne, count } = await import("drizzle-orm");
  const { randomUUID } = await import("node:crypto");
  const db = getDb();

  const code = await db.transaction(async (tx) => {
    // make sure a capacity row exists, then lock it
    await tx
      .insert(schema.dailyCapacity)
      .values({ date: input.orderDate, capacity: BUSINESS.defaultDailyCapacity })
      .onConflictDoNothing();

    const [cap] = await tx
      .select()
      .from(schema.dailyCapacity)
      .where(eq(schema.dailyCapacity.date, input.orderDate))
      .for("update");

    if (!cap || cap.blocked) {
      throw new OrderError("That date is blocked — pick another one.", "capacity");
    }

    const [row] = await tx
      .select({ n: count() })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.orderDate, input.orderDate),
          ne(schema.orders.status, "cancelled")
        )
      );

    if ((row?.n ?? 0) >= cap.capacity) {
      throw new OrderError("That day is fully booked. Try the next available date.", "capacity");
    }

    let newCode = makeCode();
    let tries = 0;
    while (true) {
      const clash = await tx
        .select({ id: schema.orders.id })
        .from(schema.orders)
        .where(eq(schema.orders.code, newCode))
        .limit(1);
      if (clash.length === 0) break;
      newCode = makeCode();
      if (++tries > 20) throw new OrderError("Could not reserve an order code — try again.");
    }

    // Without Paystack (or without an email to initialize a transaction with)
    // the payment is simulated at creation so the flow stays completable;
    // otherwise the webhook/confirm-page verify flips these.
    const simulated = !paystackEnabled || !input.email;
    await tx.insert(schema.orders).values({
      id: randomUUID(),
      code: newCode,
      status: "confirmed",
      customerName: input.customerName,
      email: input.email,
      phone: input.phone,
      lines: computed.lines,
      total: computed.total,
      deposit: computed.deposit,
      paid: simulated ? computed.amountDueNow : 0,
      paymentStatus: simulated
        ? input.pay === "deposit"
          ? "deposit_paid"
          : "paid"
        : "pending",
      orderDate: input.orderDate,
      timeWindow: input.timeWindow,
      deliveryType: input.deliveryType,
      zone: input.zone,
      area: input.area,
      address: input.address,
      contactPerson: input.contactPerson,
      recipientName: input.recipientName,
      message: input.message,
      cardText: input.cardText,
      inscription: input.inscription,
      secretNote: input.secretNote,
      inspirationPhotos: input.inspirationPhotos ?? [],
      shareToken,
      history: [{ status: "confirmed", at: new Date().toISOString() }],
    });

    return newCode;
  });

  const [created] = await db
    .select({ id: schema.orders.id })
    .from(schema.orders)
    .where(eq(schema.orders.code, code))
    .limit(1);

  return { code, id: created?.id ?? id, shareToken, computed, demo: false };
}

export async function minLeadForLines(lines: OrderLineInput[]): Promise<number> {
  const { getItem } = await import("@/lib/catalogue");
  let minLead = 1;
  for (const line of lines) {
    const item = await getItem(line.slug);
    if (item) minLead = Math.max(minLead, item.leadTimeDays);
  }
  return minLead;
}

export type PublicOrder = {
  code: string;
  status: string;
  paymentStatus: string;
  orderDate: string;
  timeWindow: string;
  deliveryType: string;
  total: number;
  deposit: number;
  paid: number;
  recipientName?: string | null;
  lines: { name: string; qty: number; image: string }[];
  history: { status: string; at: string; note?: string }[];
  updatedAt: string;
};

export async function getOrderByCode(code: string): Promise<PublicOrder | null> {
  if (!dbEnabled) {
    const found = demoOrders().find((o) => o.code === code.toUpperCase());
    if (!found) return null;
    return {
      code: found.code,
      status: found.status,
      paymentStatus: found.paymentStatus,
      orderDate: found.input.orderDate,
      timeWindow: found.input.timeWindow,
      deliveryType: found.input.deliveryType,
      total: found.total,
      deposit: found.deposit,
      paid: found.paymentStatus === "deposit_paid" ? found.deposit : found.total,
      recipientName: found.input.recipientName,
      lines: found.lines.map((l) => ({ name: l.name, qty: l.qty, image: l.image })),
      history: [{ status: "confirmed", at: found.createdAt }],
      updatedAt: found.createdAt,
    };
  }
  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.code, code.toUpperCase()))
    .limit(1);
  if (!row) return null;
  return {
    code: row.code,
    status: row.status,
    paymentStatus: row.paymentStatus,
    orderDate: row.orderDate,
    timeWindow: row.timeWindow,
    deliveryType: row.deliveryType,
    total: row.total,
    deposit: row.deposit,
    paid: row.paid,
    recipientName: row.recipientName,
    lines: (row.lines as PublicOrder["lines"]) ?? [],
    history: row.history ?? [],
    updatedAt: row.updatedAt?.toISOString?.() ?? String(row.updatedAt),
  };
}

/** Demo-mode status transition (admin panel works without a database). */
export function demoSetStatus(code: string, status: string): boolean {
  const found = demoOrders().find((o) => o.code === code.toUpperCase());
  if (!found) return false;
  found.status = status;
  return true;
}

export function demoListOrders(): DemoOrder[] {
  return [...demoOrders()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
