import { NextRequest, NextResponse } from "next/server";
import { getOrderByCode } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ code: string }> }
) {
  const { code } = await ctx.params;
  const clean = code.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const order = await getOrderByCode(clean);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json(order, {
    headers: { "Cache-Control": "private, max-age=15" },
  });
}
