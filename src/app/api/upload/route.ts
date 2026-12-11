import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { putObject, r2Enabled } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 8 * 1024 * 1024;

/**
 * Admin photo upload → R2 (server-side PUT, so no browser CORS involved).
 * Requires an admin session. Multipart form field: "file".
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  if (!r2Enabled) {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = form.get("file");
  const kind = String(form.get("kind") ?? "item");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "Use a JPEG, PNG, WebP or AVIF." }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "Photo must be under 8MB." }, { status: 400 });
  }
  const uploadKind =
    kind === "gallery" || kind === "avatar" || kind === "inspiration" ? kind : "item";

  try {
    const body = Buffer.from(await file.arrayBuffer());
    const result = await putObject({
      filename: file.name || "photo.jpg",
      contentType: file.type,
      body,
      kind: uploadKind,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[upload] r2 put failed", err);
    return NextResponse.json({ error: "Upload failed — check R2_* env values." }, { status: 500 });
  }
}
