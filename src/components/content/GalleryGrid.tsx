"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CatalogueItem } from "@/data/items";
import { ItemImg } from "@/components/ItemImg";
import { sharedNavigate, vtStyle } from "@/lib/transition";
import { cn, itemImage } from "@/lib/utils";

type Shot = { src: string; slug: string; name: string; kind: string; tall: boolean };

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "cake", label: "Cakes" },
  { id: "decor", label: "Decor" },
  { id: "surprise", label: "Surprises" },
] as const;

export function GalleryGrid({ items }: { items: CatalogueItem[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const shots = useMemo<Shot[]>(() => {
    const out: Shot[] = [];
    for (const item of items) {
      out.push({
        src: itemImage(item, 1),
        slug: item.slug,
        name: item.name,
        kind: item.kind,
        tall: true,
      });
      out.push({
        src: itemImage(item, 2),
        slug: item.slug,
        name: item.name,
        kind: item.kind,
        tall: false,
      });
    }
    return out;
  }, [items]);

  const visible = filter === "all" ? shots : shots.filter((s) => s.kind === filter);

  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -right-16 top-20 h-48 w-48 bg-champagne-soft" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="label-caps text-gold-dark">The shelf</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">Gallery</h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            Real orders, real parties. Tap any shot to see the design, price and how to make it
            yours.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-bold transition",
                  filter === f.id
                    ? "border-raspberry bg-raspberry text-white shadow-soft"
                    : "border-champagne-soft bg-white/80 text-cocoa-soft hover:border-raspberry/40"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-6 max-w-6xl px-5 sm:px-8">
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {visible.map((shot, i) => {
            const href = `/item/${shot.slug}`;
            return (
              <Link
                key={`${shot.src}-${i}`}
                href={href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  sharedNavigate(router, href, shot.slug);
                }}
                className="group mb-3 block break-inside-avoid overflow-hidden rounded-[20px] bg-blush-soft ring-1 ring-champagne-soft/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
                style={shot.tall ? vtStyle(shot.slug) : undefined}
              >
                <span
                  className={cn(
                    "relative block overflow-hidden",
                    shot.tall ? "aspect-[4/5]" : "aspect-square"
                  )}
                >
                  <ItemImg
                    src={shot.src}
                    alt={`${shot.name} by Abby Cakes & More`}
                    sizes="(max-width: 640px) 45vw, 240px"
                    className="h-full w-full"
                    priority={i < 4}
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/60 via-cocoa/0 to-transparent opacity-0 transition group-hover:opacity-100" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3 text-sm font-bold text-cream opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                    {shot.name}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {visible.length === 0 && (
          <p className="py-16 text-center text-sm text-cocoa-faint">Nothing here yet.</p>
        )}
      </div>
    </div>
  );
}
