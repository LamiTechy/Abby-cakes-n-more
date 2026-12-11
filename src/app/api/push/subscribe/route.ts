import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { pushEnabled } from "@/lib/push";

export const dynamic = "force-dynamic";

const schema = z.object({
  endpoint: z.string().url().max(500),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(6).max(100) }),
});

declare global {
  var __abbyPushSubs: { endpoint: string; keys: { p256dh: string; auth: string } }[] | undefined;
}

export async function POST(req: NextRequest) {
  if (!pushEnabled) {
    return NextResponse.json({ enabled: false, ok: true });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad subscription" }, { status: 400 });
  }
  const sub = parsed.data;

  const dbEnabled = Boolean(process.env.DATABASE_URL);
  if (dbEnabled) {
    try {
      const { getDb, schema: s } = await import("@/lib/db");
      const db = getDb();
      await db
        .insert(s.pushSubscriptions)
        .values({
          id: crypto.randomUUID(),
          endpoint: sub.endpoint,
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth,
        })
        .onConflictDoNothing({ target: s.pushSubscriptions.endpoint });
    } catch (err) {
      console.error("[push] subscribe failed", err);
    }
  } else {
    globalThis.__abbyPushSubs ??= [];
    if (!globalThis.__abbyPushSubs.some((s) => s.endpoint === sub.endpoint)) {
      globalThis.__abbyPushSubs.push(sub);
    }
  }

  return NextResponse.json({ enabled: true, ok: true });
}
