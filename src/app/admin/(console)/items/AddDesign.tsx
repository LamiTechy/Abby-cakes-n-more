"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { createDesign } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "cake", label: "Cake" },
  { value: "decor", label: "Decor" },
  { value: "surprise", label: "Surprise" },
] as const;

const MOTIFS = [
  "cake", "cupcakes", "bento", "tiered", "balloons", "backdrop",
  "gift", "hamper", "flowers", "proposal", "teddy", "kids",
] as const;

const inputCls =
  "w-full rounded-xl border border-champagne-soft bg-white px-3.5 py-2 text-xs text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none";

async function uploadToR2(file: File): Promise<string> {
  // Server-side proxy upload — avoids browser→R2 CORS entirely.
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", "item");
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = (await res.json()) as { publicUrl?: string; fallback?: boolean; error?: string };
  if (!res.ok) {
    throw new Error(data.error ?? "Upload failed.");
  }
  if (data.fallback || !data.publicUrl) {
    throw new Error(
      "Image uploads need Cloudflare R2 — add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_URL to .env.local, then restart."
    );
  }
  return data.publicUrl;
}

export function AddDesign({ r2Enabled }: { r2Enabled: boolean }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setDone(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Pick a photo for the design.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Photo must be under 8MB.");
      return;
    }
    setBusy(true);
    try {
      const image = await uploadToR2(file);
      const result = await createDesign({
        name: String(fd.get("name") ?? ""),
        tagline: String(fd.get("tagline") ?? ""),
        kind: String(fd.get("kind") ?? "cake"),
        priceFrom: Number(fd.get("priceFrom")),
        leadTimeDays: Number(fd.get("leadTimeDays") ?? 2),
        sameDay: fd.get("sameDay") === "on",
        description: String(fd.get("description") ?? ""),
        includes: String(fd.get("includes") ?? "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        motif: String(fd.get("motif") ?? "cake"),
        image,
      });
      if (!result.ok) {
        setError(result.error ?? "Could not save the design.");
      } else {
        setDone(`Added “${String(fd.get("name"))}” — it's live in the catalogue.`);
        form.reset();
        if (fileRef.current) fileRef.current.value = "";
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-champagne-soft bg-white shadow-soft">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-cocoa">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-blush text-raspberry">
            <Plus size={15} strokeWidth={2.6} />
          </span>
          Add a design
        </span>
        <span className="label-caps text-cocoa-faint">{open ? "Close" : "New item + photo"}</span>
      </button>

      {open && (
        <form onSubmit={onSubmit} className="border-t border-champagne-soft px-4 pb-4 pt-3">
          {!r2Enabled && (
            <p className="mb-3 rounded-xl border border-champagne bg-champagne-soft px-3 py-2 text-xs text-gold-dark">
              <strong>R2 not configured:</strong> photo uploads activate once you add the R2 keys to
              .env.local (see README → Cloudflare R2).
            </p>
          )}
          {error && (
            <p className="mb-3 rounded-xl border border-raspberry/40 bg-blush px-3 py-2 text-xs text-raspberry">
              {error}
            </p>
          )}
          {done && (
            <p className="mb-3 rounded-xl border border-champagne bg-champagne-soft px-3 py-2 text-xs text-gold-dark">
              {done}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">Name *</span>
              <input name="name" required minLength={2} placeholder="e.g. Golden Hour Cake" className={inputCls} />
            </label>
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">Tagline *</span>
              <input name="tagline" required placeholder="e.g. Honey layers, gold drip." className={inputCls} />
            </label>
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">Kind</span>
              <select name="kind" defaultValue="cake" className={inputCls}>
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>{k.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">Motif</span>
              <select name="motif" defaultValue="cake" className={inputCls}>
                {MOTIFS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">From (₦) *</span>
              <input name="priceFrom" type="number" min={500} step={500} required placeholder="25000" className={inputCls} />
            </label>
            <label className="block">
              <span className="label-caps mb-1 block text-cocoa-faint">Lead time (days)</span>
              <input name="leadTimeDays" type="number" min={0} max={30} defaultValue={2} className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label-caps mb-1 block text-cocoa-faint">Description</span>
              <textarea name="description" rows={2} placeholder="What makes it special…" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="label-caps mb-1 block text-cocoa-faint">Includes (one per line)</span>
              <textarea
                name="includes"
                rows={3}
                placeholder={"8-inch cake\nBirthday message topper\nCandles"}
                className={inputCls}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="label-caps mb-1 block text-cocoa-faint">Photo * (JPEG/PNG/WebP, max 8MB)</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
                className={cn(inputCls, "file:mr-3 file:rounded-full file:border-0 file:bg-blush file:px-3 file:py-1 file:text-[11px] file:font-bold file:text-raspberry")}
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-cocoa-soft">
              <input name="sameDay" type="checkbox" className="h-4 w-4 accent-[#C2185B]" />
              Same-day eligible
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary mt-4 inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Upload size={15} />
            {busy ? "Uploading…" : "Publish design"}
          </button>
        </form>
      )}
    </section>
  );
}
