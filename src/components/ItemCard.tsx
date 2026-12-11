"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Zap } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { ItemImg } from "@/components/ItemImg";
import { SaveButton } from "@/components/SaveButton";
import { naira, cn, itemImage } from "@/lib/utils";
import { sharedNavigate, vtStyle } from "@/lib/transition";

const KIND_LABEL: Record<string, string> = {
  cake: "Cake",
  decor: "Decor",
  surprise: "Surprise",
};

export function ItemCard({
  item,
  priority = false,
  className,
  compact = false,
  aspect = "aspect-[4/5]",
}: {
  item: CatalogueItem;
  priority?: boolean;
  className?: string;
  compact?: boolean;
  aspect?: string;
}) {
  const router = useRouter();
  const href = `/item/${item.slug}`;
  const image = itemImage(item);

  return (
    <div className={cn("relative group", className)}>
      <Link
        href={href}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          sharedNavigate(router, href, item.slug);
        }}
        className="block rounded-[22px] focus-visible:outline-offset-4"
      >
        <article className="h-full">
          <div
            className={`relative overflow-hidden rounded-[22px] bg-blush-soft shadow-card ring-1 ring-champagne-soft/60 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:shadow-lift ${aspect}`}
            style={vtStyle(item.slug)}
          >
            <ItemImg
              src={image}
              alt={`${item.name} — ${item.tagline}`}
              sizes={compact ? "(max-width: 640px) 45vw, 240px" : "(max-width: 640px) 60vw, 300px"}
              priority={priority}
              imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-cocoa-soft backdrop-blur">
              {KIND_LABEL[item.kind]}
            </span>
            {item.sameDay && (
              <span className="absolute left-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-raspberry px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-soft">
                <Zap size={10} fill="currentColor" /> Same day
              </span>
            )}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/0 via-cocoa/0 to-transparent transition group-hover:from-cocoa/5" />
          </div>

          <div className="px-1 pt-3">
            <h3 className="display line-clamp-1 text-[1.05rem] leading-snug">{item.name}</h3>
            <p className="mt-0.5 line-clamp-1 text-[0.8rem] text-cocoa-faint">{item.tagline}</p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <p className="text-sm font-bold text-raspberry">
                from <span className="text-[0.95rem]">{naira(item.priceFrom)}</span>
              </p>
              {!item.sameDay && (
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-cocoa-faint">
                  <Clock size={11} /> {item.leadTimeDays}d lead
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>

      <SaveButton
        item={{ slug: item.slug, name: item.name, kind: item.kind, priceFrom: item.priceFrom, image }}
        className="absolute right-2.5 top-2.5 z-10"
      />
    </div>
  );
}
