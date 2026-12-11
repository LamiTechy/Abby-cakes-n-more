import { BUSINESS } from "@/lib/config";

/**
 * Availability engine — lead times, daily capacity, blocked dates.
 * Reads `dailyCapacity` + `orders` when the database is live; falls back to
 * demo rules (no orders yet) without one.
 */

export type DayInfo = {
  date: string; // YYYY-MM-DD
  available: boolean;
  reason?: "past" | "lead" | "blocked" | "full";
  left: number;
};

export const TIME_WINDOWS = [
  { id: "morning", label: "Morning", hint: "8am – 11am" },
  { id: "midday", label: "Midday", hint: "11am – 2pm" },
  { id: "afternoon", label: "Afternoon", hint: "2pm – 5pm" },
  { id: "evening", label: "Evening", hint: "5pm – 8pm" },
] as const;

export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function todayISO(): string {
  // Lagos is UTC+1 — pin "today" to West Africa time
  const now = new Date();
  const lagos = new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
  return toISODate(lagos);
}

export function isBeforeCutoff(): boolean {
  const now = new Date();
  const lagosHour = (now.getUTCHours() + 1) % 24;
  return lagosHour < BUSINESS.sameDayCutoffHour;
}

/** Earliest date an item with this lead time can be delivered. */
export function earliestDate(leadTimeDays: number): string {
  const today = todayISO();
  if (leadTimeDays <= 0 && isBeforeCutoff()) return today;
  return addDays(today, Math.max(leadTimeDays, leadTimeDays <= 0 ? 1 : leadTimeDays));
}

export async function getDayInfo(
  date: string,
  minLeadDays: number
): Promise<DayInfo> {
  const today = todayISO();

  if (date < today) return { date, available: false, reason: "past", left: 0 };

  const base = addDays(today, minLeadDays);
  let leadOk: boolean;
  if (date > base) leadOk = true;
  else if (date === base) leadOk = minLeadDays > 0 || isBeforeCutoff();
  else leadOk = false;
  if (!leadOk) return { date, available: false, reason: "lead", left: 0 };

  const dbEnabled = Boolean(process.env.DATABASE_URL);
  const capacity = BUSINESS.defaultDailyCapacity;

  if (!dbEnabled) {
    return { date, available: true, left: capacity };
  }

  const { getDb, schema } = await import("@/lib/db");
  const { eq, and, ne, count } = await import("drizzle-orm");
  const db = getDb();

  const [capRow] = await db
    .select()
    .from(schema.dailyCapacity)
    .where(eq(schema.dailyCapacity.date, date))
    .limit(1);

  if (capRow?.blocked) return { date, available: false, reason: "blocked", left: 0 };

  const dayCapacity = capRow?.capacity ?? capacity;

  const [row] = await db
    .select({ n: count() })
    .from(schema.orders)
    .where(
      and(eq(schema.orders.orderDate, date), ne(schema.orders.status, "cancelled"))
    );

  const used = row?.n ?? 0;
  const left = Math.max(0, dayCapacity - used);
  return { date, available: left > 0, reason: left > 0 ? undefined : "full", left };
}

/** Build a month view of availability for the calendar. */
export async function getAvailabilityRange(
  from: string,
  to: string,
  minLeadDays: number
): Promise<DayInfo[]> {
  const days: DayInfo[] = [];
  let cursor = from;
  let guard = 0;
  while (cursor <= to && guard < 120) {
    days.push(await getDayInfo(cursor, minLeadDays));
    cursor = addDays(cursor, 1);
    guard++;
  }
  return days;
}
