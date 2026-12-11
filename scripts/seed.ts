/**
 * Seed the Neon catalogue + delivery zones + promo codes from the
 * source-of-truth files in src/data + src/lib/config.
 * Idempotent: re-running upserts everything by slug/id/code.
 *
 *   npm run db:seed
 */
import { existsSync, readFileSync } from "node:fs";

// tsx doesn't load .env.local — do it manually before anything reads it.
if (!process.env.DATABASE_URL) {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  }
}

import { items as seedItems } from "../src/data/items";
import { ZONES } from "../src/lib/config";
import { getDb, schema } from "../src/lib/db";
import { sql } from "drizzle-orm";

async function main() {
  const db = getDb();

  // ── Catalogue ──────────────────────────────────────────────
  for (const item of seedItems) {
    await db
      .insert(schema.items)
      .values({
        id: item.slug,
        slug: item.slug,
        kind: item.kind,
        name: item.name,
        tagline: item.tagline,
        description: item.description,
        includes: item.includes,
        priceFrom: item.priceFrom,
        leadTimeDays: item.leadTimeDays,
        sameDay: item.sameDay,
        occasions: item.occasions,
        styles: item.styles,
        cakeTypes: item.cakeTypes ?? [],
        dietaryNotes: item.dietaryNotes ?? [],
        tags: item.tags,
        options: item.options,
        motif: item.motif,
        featured: Boolean(item.featured),
        trending: Boolean(item.trending),
        reviews: item.reviews,
        pairsWith: item.pairsWith,
        archived: false,
      })
      .onConflictDoUpdate({
        target: schema.items.slug,
        set: {
          kind: item.kind,
          name: item.name,
          tagline: item.tagline,
          description: item.description,
          includes: item.includes,
          priceFrom: item.priceFrom,
          leadTimeDays: item.leadTimeDays,
          sameDay: item.sameDay,
          occasions: item.occasions,
          styles: item.styles,
          cakeTypes: item.cakeTypes ?? [],
          dietaryNotes: item.dietaryNotes ?? [],
          tags: item.tags,
          options: item.options,
          motif: item.motif,
          featured: Boolean(item.featured),
          trending: Boolean(item.trending),
          reviews: item.reviews,
          pairsWith: item.pairsWith,
          updatedAt: sql`now()`,
        },
      });
  }
  console.log(`items: ${seedItems.length} upserted`);

  // ── Delivery zones ─────────────────────────────────────────
  for (const zone of ZONES) {
    await db
      .insert(schema.deliveryZones)
      .values({ id: zone.id, name: zone.name, fee: zone.fee, areas: zone.areas, active: true })
      .onConflictDoUpdate({
        target: schema.deliveryZones.id,
        set: { name: zone.name, fee: zone.fee, areas: zone.areas, active: true },
      });
  }
  console.log(`zones: ${ZONES.length} upserted`);

  // ── Promo codes ────────────────────────────────────────────
  const promos = [
    { code: "SWEET10", percent: 10 },
    { code: "ABBY5", percent: 5 },
    { code: "WELCOME15", percent: 15 },
  ];
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000);
  for (const p of promos) {
    await db
      .insert(schema.promos)
      .values({ id: p.code, code: p.code, percent: p.percent, active: true, expiresAt: expires })
      .onConflictDoUpdate({
        target: schema.promos.code,
        set: { percent: p.percent, active: true, expiresAt: expires },
      });
  }
  console.log(`promos: ${promos.length} upserted`);

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
