import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({ email: z.string().email().max(160) });

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const { email } = parsed.data;

  const dbEnabled = Boolean(process.env.DATABASE_URL);
  if (dbEnabled) {
    try {
      const { getDb, schema: s } = await import("@/lib/db");
      const db = getDb();
      await db
        .insert(s.newsletterContacts)
        .values({ id: crypto.randomUUID(), email, source: "footer" })
        .onConflictDoNothing({ target: s.newsletterContacts.email });
    } catch (err) {
      console.error("[newsletter] db write failed", err);
    }
  }

  if (process.env.BREVO_API_KEY && process.env.BREVO_LIST_ID) {
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        listIds: [Number(process.env.BREVO_LIST_ID)],
        updateEnabled: true,
      }),
    }).catch((err) => console.error("[newsletter] brevo sync failed", err));
  }

  return NextResponse.json({ ok: true });
}
