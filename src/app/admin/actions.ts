"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { demoSetStatus } from "@/lib/orders";
import { ORDER_STATUSES, statusLabel } from "@/lib/order-status";

async function requireAdmin() {
  const session = await auth();
  if (!session) throw new Error("Not authorized");
}

const ALL_STATUSES: readonly string[] = [...ORDER_STATUSES, "cancelled"];

/* ── orders ── */

export async function setOrderStatus(code: string, status: string): Promise<void> {
  await requireAdmin();
  if (!ALL_STATUSES.includes(status)) throw new Error("Unknown status");
  const clean = code.toUpperCase();

  if (!process.env.DATABASE_URL) {
    if (!demoSetStatus(clean, status)) throw new Error("Order not found");
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return;
  }

  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();

  const [row] = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.code, clean))
    .limit(1);
  if (!row) throw new Error("Order not found");

  const history = [
    ...(row.history ?? []),
    { status, at: new Date().toISOString() },
  ] as { status: string; at: string }[];

  await db
    .update(schema.orders)
    .set({ status, history, updatedAt: new Date() })
    .where(eq(schema.orders.code, clean));

  // best-effort push to every subscriber
  try {
    const { pushEnabled, sendPush } = await import("@/lib/push");
    if (pushEnabled) {
      const subs = await db.select().from(schema.pushSubscriptions);
      await sendPush(
        subs.map((s) => ({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })),
        {
          title: `Order ${clean} · ${statusLabel(status)}`,
          body:
            status === "delivered"
              ? "Handed over — go collect the hugs 🎉"
              : `Your order moved to: ${statusLabel(status)}.`,
          url: `/orders?code=${clean}`,
          tag: clean,
        }
      );
    }
  } catch (err) {
    console.error("[admin] push notify failed", err);
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

/* ── custom requests ── */

export async function setCustomRequest(
  id: string,
  patch: { status?: string; quote?: number | null; adminMessage?: string | null }
): Promise<void> {
  await requireAdmin();
  const allowed = ["new", "quoted", "approved", "declined"];
  if (patch.status && !allowed.includes(patch.status)) throw new Error("Unknown status");

  if (!process.env.DATABASE_URL) {
    const list = (globalThis.__abbyDemoRequests ?? []) as Record<string, unknown>[];
    const found = list.find((r) => r.id === id);
    if (!found) throw new Error("Request not found");
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) found[k] = v;
    }
    found.updatedAt = new Date().toISOString();
    revalidatePath("/admin/custom");
    return;
  }

  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  await db
    .update(schema.customRequests)
    .set({
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.quote !== undefined ? { quote: patch.quote } : {}),
      ...(patch.adminMessage !== undefined ? { adminMessage: patch.adminMessage } : {}),
      updatedAt: new Date(),
    })
    .where(eq(schema.customRequests.id, id));
  revalidatePath("/admin/custom");
}

/* ── catalogue flags ── */

export async function setItemFlag(
  slug: string,
  flag: "featured" | "trending" | "archived",
  value: boolean
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!process.env.DATABASE_URL) {
    return { ok: false, error: "Catalogue edits need a database (demo mode is read-only)." };
  }
  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  await db
    .update(schema.items)
    .set({ [flag]: value, updatedAt: new Date() })
    .where(eq(schema.items.slug, slug));
  revalidatePath("/admin/items");
  return { ok: true };
}

/* ── create design (admin upload flow) ── */

const MOTIFS = [
  "cake", "cupcakes", "bento", "tiered", "balloons", "backdrop",
  "gift", "hamper", "flowers", "proposal", "teddy", "kids",
] as const;
const KINDS = ["cake", "decor", "surprise"] as const;

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "design";
}

function defaultOptions(kind: string) {
  if (kind === "cake") {
    return {
      sizes: [{ label: "Standard", servings: 8, price: 0 }],
      tiers: [{ label: "Single tier", price: 0, includes: ["Serves 8–16"] }],
      flavours: ["Vanilla"],
      fillings: ["Cream"],
      frostings: ["Buttercream"],
      toppers: [{ label: "No topper", price: 0 }],
      dietary: [],
      inscriptionMax: 40,
    };
  }
  if (kind === "decor") {
    return {
      tiers: [{ label: "Standard setup", price: 0, includes: ["Setup & teardown"] }],
      addons: [],
      venueTypes: ["Indoor"],
      setupTime: "2 hours",
    };
  }
  return {
    bases: [{ label: "Standard", price: 0, includes: ["Curated surprise box"] }],
    contents: [],
    addons: [],
    revealNote: "Surprise inside!",
  };
}

export async function createDesign(input: {
  name: string;
  tagline: string;
  kind: string;
  priceFrom: number;
  leadTimeDays: number;
  sameDay: boolean;
  description?: string;
  includes: string[];
  motif: string;
  image: string;
}): Promise<{ ok: boolean; error?: string; slug?: string }> {
  await requireAdmin();
  if (!process.env.DATABASE_URL) {
    return { ok: false, error: "Adding designs needs a database (demo mode is read-only)." };
  }
  const name = input.name.trim();
  const tagline = input.tagline.trim();
  if (name.length < 2) return { ok: false, error: "Name is too short." };
  if (!tagline) return { ok: false, error: "Tagline is required." };
  if (!KINDS.includes(input.kind as (typeof KINDS)[number])) return { ok: false, error: "Unknown kind." };
  if (!MOTIFS.includes(input.motif as (typeof MOTIFS)[number])) return { ok: false, error: "Unknown motif." };
  if (!Number.isFinite(input.priceFrom) || input.priceFrom <= 0) return { ok: false, error: "Price must be above ₦0." };
  if (!input.image?.startsWith("http")) return { ok: false, error: "Upload a photo first." };

  const { getDb, schema } = await import("@/lib/db");
  const { eq, like, or } = await import("drizzle-orm");
  const db = getDb();

  const base = slugify(name);
  let slug = base;
  for (let i = 2; i <= 50; i++) {
    const clash = await db
      .select({ slug: schema.items.slug })
      .from(schema.items)
      .where(or(eq(schema.items.slug, slug), like(schema.items.slug, `${base}-%`)))
      .limit(60);
    const taken = new Set(clash.map((r) => r.slug));
    if (!taken.has(slug)) break;
    slug = `${base}-${i}`;
  }

  await db.insert(schema.items).values({
    id: crypto.randomUUID(),
    slug,
    kind: input.kind,
    name,
    tagline,
    description: input.description?.trim() || tagline,
    includes: input.includes.length ? input.includes : ["Made to order"],
    priceFrom: Math.round(input.priceFrom),
    leadTimeDays: Math.max(0, Math.round(input.leadTimeDays)),
    sameDay: input.sameDay,
    image: input.image,
    occasions: [],
    styles: [],
    tags: [],
    options: defaultOptions(input.kind),
    motif: input.motif,
    featured: false,
    trending: false,
    reviews: [],
    pairsWith: [],
    archived: false,
  });

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/admin/items");
  return { ok: true, slug };
}

/* ── form wrappers (bind-friendly) ── */

export async function setOrderStatusForm(formData: FormData): Promise<void> {
  await setOrderStatus(
    String(formData.get("code") ?? ""),
    String(formData.get("status") ?? "")
  );
}

export async function setCustomRequestForm(formData: FormData): Promise<void> {
  const quoteRaw = String(formData.get("quote") ?? "").trim();
  const messageRaw = String(formData.get("adminMessage") ?? "").trim();
  await setCustomRequest(String(formData.get("id") ?? ""), {
    status: String(formData.get("status") ?? ""),
    quote: quoteRaw ? Number(quoteRaw) : undefined,
    adminMessage: messageRaw || undefined,
  });
}

export async function setItemFlagForm(formData: FormData): Promise<void> {
  await setItemFlag(
    String(formData.get("slug") ?? ""),
    String(formData.get("flag")) as "featured" | "trending" | "archived",
    String(formData.get("value")) === "true"
  );
}
