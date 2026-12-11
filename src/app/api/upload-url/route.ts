import { NextRequest, NextResponse } from "next/server";
import { presignUpload, uploadRequestSchema, r2Enabled } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Presigned R2 upload URL. The browser PUTs the file straight to R2 —
 * we only validate type + size here. Without R2 configured we return
 * { fallback: true } and the client sends a downscaled inline photo instead.
 */
export async function POST(req: NextRequest) {
  if (!r2Enabled) {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, WebP or AVIF under 8MB." },
      { status: 400 }
    );
  }

  try {
    const kindField = (body as { kind?: string }).kind;
    const kind =
      kindField === "gallery" || kindField === "avatar" || kindField === "item"
        ? kindField
        : "inspiration";
    const result = await presignUpload({ ...parsed.data, contentType: parsed.data.contentType, kind });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[upload] presign failed", err);
    return NextResponse.json({ error: "Upload unavailable right now." }, { status: 500 });
  }
}
