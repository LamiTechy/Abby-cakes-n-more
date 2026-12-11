import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CatalogueItem } from "@/data/items";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Primary photo for a catalogue item — admin-uploaded image wins, else the
 *  seeded /items/<slug>-<n>.jpg set. */
export function itemImage(
  item: Pick<CatalogueItem, "slug" | "image">,
  variant = 1
): string {
  if (item.image) return item.image;
  return `/items/${item.slug}-${variant}.jpg`;
}

const nairaFmt = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/** ₦25,000 — always whole naira */
export function naira(amount: number): string {
  return nairaFmt.format(Math.round(amount)).replace("NGN", "₦");
}

/** Compact: "₦25k" / "₦1.2m" */
export function nairaShort(amount: number): string {
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}m`;
  if (amount >= 1_000) return `₦${Math.round(amount / 1_000)}k`;
  return naira(amount);
}

export function formatDate(date: Date | string, opts?: Intl.DateTimeFormatOptions) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function whatsappLink(number: string, message: string): string {
  const clean = number.replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";
export const BRAND = {
  name: "Abby Cakes & More",
  short: "Abby Cakes",
  tagline: "Celebrate it. We'll handle the rest.",
  descriptor: "Cakes · Decor · Surprises",
} as const;
