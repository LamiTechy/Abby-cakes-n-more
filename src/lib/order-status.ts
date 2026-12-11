/** Canonical order status vocabulary — shared by tracking, admin and email. */

export const ORDER_STATUSES = [
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number] | "cancelled";

export const STATUS_META: Record<
  string,
  { label: string; blurb: string; step: number }
> = {
  confirmed: {
    label: "Confirmed",
    blurb: "Your date is reserved and on the studio calendar.",
    step: 0,
  },
  preparing: {
    label: "In preparation",
    blurb: "Baking, frosting, inflating — it's happening.",
    step: 1,
  },
  out_for_delivery: {
    label: "Out for delivery",
    blurb: "Carefully packed and on its way.",
    step: 2,
  },
  delivered: {
    label: "Delivered",
    blurb: "Handed over. Time to celebrate.",
    step: 3,
  },
  cancelled: {
    label: "Cancelled",
    blurb: "This order was cancelled — reach out if that's a mistake.",
    step: -1,
  },
};

export const TOTAL_STEPS = ORDER_STATUSES.length;

export function statusStep(status: string): number {
  return STATUS_META[status]?.step ?? 0;
}

export function statusLabel(status: string): string {
  return STATUS_META[status]?.label ?? status;
}

export function statusBlurb(status: string): string {
  return STATUS_META[status]?.blurb ?? "";
}

/** paymentStatus → human phrase + remaining balance. */
export function paymentSummary(
  paymentStatus: string,
  total: number,
  paid: number
): { phrase: string; balance: number } {
  const balance = Math.max(0, total - paid);
  switch (paymentStatus) {
    case "paid":
      return { phrase: "Paid in full", balance: 0 };
    case "deposit_paid":
      return { phrase: "Deposit paid — balance on delivery", balance };
    default:
      return { phrase: "Payment pending", balance };
  }
}
