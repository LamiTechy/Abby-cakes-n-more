import { NextRequest, NextResponse } from "next/server";
import { lookupPromo } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code") ?? "";
  const percent = await lookupPromo(code);
  if (!percent) return NextResponse.json({ valid: false, percent: 0 });
  return NextResponse.json({ valid: true, percent, code: code.toUpperCase() });
}
