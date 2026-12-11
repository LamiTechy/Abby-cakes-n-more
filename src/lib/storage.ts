import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";

/**
 * Cloudflare R2 uploads (S3-compatible). The server hands out presigned PUT
 * URLs; the browser uploads directly to R2 and the CDN serves the file.
 * Without R2 credentials the API rejects — the client then falls back to
 * inline (downscaled) photos, which is fine for demo mode.
 */

export const r2Enabled = Boolean(
  process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY
);

let client: S3Client | undefined;

function getClient(): S3Client {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    });
  }
  return client;
}

export const uploadRequestSchema = z.object({
  filename: z.string().min(1).max(160),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  size: z.number().int().positive().max(8 * 1024 * 1024), // 8 MB cap
});

export async function presignUpload(opts: {
  filename: string;
  contentType: string;
  kind: "inspiration" | "gallery" | "avatar" | "item";
}): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  if (!r2Enabled) throw new Error("R2 is not configured");

  const safe = opts.filename.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-80);
  const key = `${opts.kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET ?? "abby-cakes",
    Key: key,
    ContentType: opts.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(getClient(), command, { expiresIn: 600 });
  const base = process.env.R2_PUBLIC_URL ?? "";
  const publicUrl = base ? `${base.replace(/\/$/, "")}/${key}` : key;
  return { uploadUrl, publicUrl, key };
}

/** Server-side upload (no browser CORS involved). Returns the public URL. */
export async function putObject(opts: {
  filename: string;
  contentType: string;
  body: Buffer;
  kind: "inspiration" | "gallery" | "avatar" | "item";
}): Promise<{ publicUrl: string; key: string }> {
  if (!r2Enabled) throw new Error("R2 is not configured");
  const base = process.env.R2_PUBLIC_URL ?? "";
  if (!base) throw new Error("R2_PUBLIC_URL is not set");

  const safe = opts.filename.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-80);
  const key = `${opts.kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;

  await getClient().send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET ?? "abby-cakes",
      Key: key,
      Body: opts.body,
      ContentType: opts.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return { publicUrl: `${base.replace(/\/$/, "")}/${key}`, key };
}
