import { demoListOrders, type DemoOrder } from "@/lib/orders";
import { BUSINESS } from "@/lib/config";
import { todayISO } from "@/lib/availability";

export type AdminOrder = {
  code: string;
  status: string;
  paymentStatus: string;
  orderDate: string;
  timeWindow: string;
  customerName: string;
  phone: string;
  total: number;
  paid: number;
  deposit: number;
  deliveryType: string;
  items: string;
  createdAt: string;
};

export type AdminRequest = {
  id: string;
  name: string;
  contact: string;
  type: string;
  description: string;
  size?: string | null;
  eventDate?: string | null;
  budget?: number | null;
  status: string;
  quote?: number | null;
  adminMessage?: string | null;
  createdAt: string;
};

const dbEnabled = Boolean(process.env.DATABASE_URL);

function demoToAdmin(o: DemoOrder): AdminOrder {
  return {
    code: o.code,
    status: o.status,
    paymentStatus: o.paymentStatus,
    orderDate: o.input.orderDate,
    timeWindow: o.input.timeWindow,
    customerName: o.input.customerName,
    phone: o.input.phone,
    total: o.total,
    paid: o.paymentStatus === "deposit_paid" ? o.deposit : o.total,
    deposit: o.deposit,
    deliveryType: o.input.deliveryType,
    items: o.lines.map((l) => `${l.name}${l.qty > 1 ? ` ×${l.qty}` : ""}`).join(" + "),
    createdAt: o.createdAt,
  };
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  if (!dbEnabled) return demoListOrders().map(demoToAdmin);

  const { getDb, schema } = await import("@/lib/db");
  const { desc } = await import("drizzle-orm");
  const db = getDb();
  const rows = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt));
  return rows.map((r) => ({
    code: r.code,
    status: r.status,
    paymentStatus: r.paymentStatus,
    orderDate: r.orderDate,
    timeWindow: r.timeWindow,
    customerName: r.customerName,
    phone: r.phone,
    total: r.total,
    paid: r.paid,
    deposit: r.deposit,
    deliveryType: r.deliveryType,
    items: ((r.lines as { name: string; qty: number }[]) ?? [])
      .map((l) => `${l.name}${l.qty > 1 ? ` ×${l.qty}` : ""}`)
      .join(" + "),
    createdAt: r.createdAt?.toISOString?.() ?? String(r.createdAt),
  }));
}

export async function getAdminRequests(): Promise<AdminRequest[]> {
  if (!dbEnabled) {
    return ((globalThis.__abbyDemoRequests ?? []) as AdminRequest[]).map((r) => ({ ...r }));
  }
  const { getDb, schema } = await import("@/lib/db");
  const { desc } = await import("drizzle-orm");
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.customRequests)
    .orderBy(desc(schema.customRequests.createdAt));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    contact: r.contact,
    type: r.type,
    description: r.description,
    size: r.size,
    eventDate: r.eventDate,
    budget: r.budget,
    status: r.status,
    quote: r.quote,
    adminMessage: r.adminMessage,
    createdAt: r.createdAt?.toISOString?.() ?? String(r.createdAt),
  }));
}

export type AdminStats = {
  todayOrders: number;
  revenue: number;
  openRequests: number;
  capacityLeft: number;
  totalOrders: number;
  demo: boolean;
};

export async function getAdminStats(): Promise<AdminStats> {
  const orders = await getAdminOrders();
  const requests = await getAdminRequests();
  const today = todayISO();

  const active = orders.filter((o) => o.status !== "cancelled");
  const todayOrders = active.filter((o) => o.orderDate === today).length;
  const revenue = active.reduce((s, o) => s + o.paid, 0);
  const openRequests = requests.filter((r) => r.status === "new" || r.status === "quoted").length;

  return {
    todayOrders,
    revenue,
    openRequests,
    capacityLeft: Math.max(0, BUSINESS.defaultDailyCapacity - todayOrders),
    totalOrders: orders.length,
    demo: !dbEnabled,
  };
}
