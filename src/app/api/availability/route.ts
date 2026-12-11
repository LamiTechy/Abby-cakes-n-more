import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAvailabilityRange, todayISO, addDays } from "@/lib/availability";

export const dynamic = "force-dynamic";

const schema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  days: z.coerce.number().int().min(1).max(92).default(45),
  lead: z.coerce.number().int().min(0).max(60).default(2),
});

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { days, lead } = parsed.data;
  const from = parsed.data.from ?? todayISO();
  const to = addDays(from, days - 1);

  const availability = await getAvailabilityRange(from, to, lead);
  return NextResponse.json(
    { from, to, lead, availability },
    { headers: { "Cache-Control": "public, max-age=60" } }
  );
}
