import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(200),
  type: z.enum(["custom-cake", "decor"]).default("custom-cake"),
  description: z.string().trim().min(10).max(4000),
  size: z.string().trim().max(120).optional(),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
  budget: z.number().int().min(5000).max(20_000_000).optional(),
  photos: z.array(z.string().url().max(2000)).max(6).default([]),
});

/* demo store (no DATABASE_URL) */
declare global {
  var __abbyDemoRequests: Record<string, unknown>[] | undefined;
}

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
      { error: parsed.error.issues[0]?.message ?? "Check the form and try again." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const id = randomBytes(8).toString("hex");

  if (!process.env.DATABASE_URL) {
    globalThis.__abbyDemoRequests ??= [];
    globalThis.__abbyDemoRequests.unshift({
      id,
      ...input,
      status: "new",
      createdAt: new Date().toISOString(),
    });
    if (globalThis.__abbyDemoRequests.length > 100) {
      globalThis.__abbyDemoRequests.length = 100;
    }
    return NextResponse.json({ ok: true, id, demo: true }, { status: 201 });
  }

  try {
    const { getDb, schema: dbSchema } = await import("@/lib/db");
    const db = getDb();
    await db.insert(dbSchema.customRequests).values({
      id,
      name: input.name,
      contact: input.contact,
      type: input.type,
      description: input.description,
      size: input.size,
      eventDate: input.eventDate,
      budget: input.budget,
      photos: input.photos,
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("[custom-request] insert failed", err);
    return NextResponse.json(
      { error: "Something went wrong sending your request — try WhatsApp instead." },
      { status: 500 }
    );
  }
}
