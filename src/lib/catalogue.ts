import { items as seedItems, type CatalogueItem } from "@/data/items";

/** True when a Neon DATABASE_URL is configured (server-side check). */
const dbEnabled = Boolean(process.env.DATABASE_URL);

/**
 * Catalogue repository.
 * - DEMO MODE (no DATABASE_URL): serves the seeded showcase from src/data/items.ts
 * - LIVE MODE: reads the `items` table (admin edits show up immediately)
 *
 * This module is server-only in practice — import it from server components,
 * server actions and API routes.
 */
export async function listItems(opts?: { includeArchived?: boolean }): Promise<CatalogueItem[]> {
  if (!dbEnabled) return seedItems;
  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.items)
    .where(opts?.includeArchived ? undefined : eq(schema.items.archived, false));
  return rows.map(rowToItem);
}

export async function getItem(slug: string): Promise<CatalogueItem | undefined> {
  if (!dbEnabled) return seedItems.find((i) => i.slug === slug);
  const { getDb, schema } = await import("@/lib/db");
  const { eq } = await import("drizzle-orm");
  const db = getDb();
  const [row] = await db.select().from(schema.items).where(eq(schema.items.slug, slug)).limit(1);
  return row ? rowToItem(row) : undefined;
}

export async function getItemsBySlugs(slugs: string[]): Promise<CatalogueItem[]> {
  const all = await listItems();
  return slugs.map((s) => all.find((i) => i.slug === s)).filter(Boolean) as CatalogueItem[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function rowToItem(row: any): CatalogueItem {
  return {
    slug: row.slug,
    kind: row.kind,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    includes: row.includes ?? [],
    priceFrom: row.priceFrom,
    leadTimeDays: row.leadTimeDays,
    sameDay: row.sameDay,
    image: row.image ?? undefined,
    occasions: (row.occasions ?? []) as CatalogueItem["occasions"],
    styles: (row.styles ?? []) as CatalogueItem["styles"],
    cakeTypes: (row.cakeTypes ?? []) as CatalogueItem["cakeTypes"],
    dietaryNotes: row.dietaryNotes ?? undefined,
    tags: row.tags ?? [],
    options: row.options,
    motif: row.motif,
    featured: row.featured,
    trending: row.trending,
    archived: row.archived ?? false,
    reviews: (row.reviews ?? []) as CatalogueItem["reviews"],
    pairsWith: row.pairsWith ?? [],
  };
}

