import { existsSync, readFileSync } from "node:fs";

if (!process.env.DATABASE_URL) {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  }
}

import { getDb, schema } from "../src/lib/db";
import { eq } from "drizzle-orm";

async function main() {
  const db = getDb();

  const cancelled = await db
    .update(schema.orders)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(eq(schema.orders.customerName, "Smoke Test"))
    .returning({ code: schema.orders.code });
  console.log(
    "cancelled smoke orders:",
    cancelled.map((r) => r.code).join(", ") || "(none)"
  );

  const removed = await db
    .delete(schema.customRequests)
    .where(eq(schema.customRequests.name, "Smoke Tester"))
    .returning({ id: schema.customRequests.id });
  console.log("removed smoke requests:", removed.length);

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
