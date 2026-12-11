import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "@/lib/utils";

/** Paystack integration — initialize transactions & verify webhooks. */

export const paystackEnabled = Boolean(process.env.PAYSTACK_SECRET_KEY);

export async function initTransaction(opts: {
  email: string;
  amount: number; // naira
  reference: string;
  metadata: Record<string, unknown>;
}): Promise<{ authorization_url: string; reference: string }> {
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: opts.email,
      amount: Math.round(opts.amount * 100), // kobo
      reference: opts.reference,
      currency: "NGN",
      metadata: opts.metadata,
      callback_url: `${SITE_URL}/order/confirm`,
    }),
  });
  const json = (await res.json()) as {
    status: boolean;
    message?: string;
    data?: { authorization_url: string; reference: string };
  };
  if (!json.status || !json.data) {
    throw new Error(json.message || "Paystack initialization failed");
  }
  return { authorization_url: json.data.authorization_url, reference: json.data.reference };
}

export async function verifyTransaction(reference: string): Promise<{
  status: "success" | "failed" | "pending";
  amount: number; // naira
  metadata: Record<string, unknown>;
}> {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
  });
  const json = (await res.json()) as {
    status: boolean;
    data?: { status: string; amount: number; metadata?: Record<string, unknown> };
  };
  const s = json.data?.status;
  return {
    status: s === "success" ? "success" : s === "failed" ? "failed" : "pending",
    amount: (json.data?.amount ?? 0) / 100,
    metadata: json.data?.metadata ?? {},
  };
}

/** HMAC SHA512 of the raw body using the webhook secret (falls back to secret key). */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}
