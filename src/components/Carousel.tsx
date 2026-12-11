"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { ItemCard } from "@/components/ItemCard";
import { Reveal } from "@/components/Reveal";

export function Carousel({
  id,
  title,
  blurb,
  items,
  seeAllHref,
  priorityCount = 0,
}: {
  id?: string;
  title: string;
  blurb?: string;
  items: CatalogueItem[];
  seeAllHref?: string;
  priorityCount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 640), behavior: "smooth" });
  };

  return (
    <Reveal className="relative" once={false}>
      <section id={id} aria-label={title} className="relative">
        <div className="mb-4 flex items-end justify-between gap-4 px-5 sm:px-8">
          <div>
            <h2 className="display text-[1.55rem] leading-tight sm:text-[1.8rem]">{title}</h2>
            {blurb && <p className="mt-1 text-sm text-cocoa-faint">{blurb}</p>}
          </div>
          <div className="flex items-center gap-2">
            {seeAllHref && (
              <Link
                href={seeAllHref}
                className="hidden rounded-full border border-champagne-soft bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-raspberry transition hover:border-raspberry hover:bg-white sm:inline-flex"
              >
                See all
              </Link>
            )}
            <div className="hidden gap-1.5 sm:flex">
              <button
                onClick={() => scroll(-1)}
                aria-label={`Scroll ${title} left`}
                className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft transition hover:border-gold hover:text-raspberry"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                onClick={() => scroll(1)}
                aria-label={`Scroll ${title} right`}
                className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft transition hover:border-gold hover:text-raspberry"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={ref}
          className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:px-8"
        >
          {items.map((item, i) => (
            <ItemCard
              key={item.slug}
              item={item}
              priority={i < priorityCount}
              className="w-[68vw] shrink-0 snap-start sm:w-[268px]"
            />
          ))}
          {seeAllHref && (
            <Link
              href={seeAllHref}
              className="grid w-[160px] shrink-0 snap-start place-items-center rounded-[22px] border-2 border-dashed border-champagne bg-cream-deep/60 p-6 text-center transition hover:border-raspberry hover:bg-blush-soft sm:w-[200px]"
            >
              <span>
                <span className="display block text-lg text-raspberry">See more</span>
                <span className="mt-1 block text-xs text-cocoa-faint">the whole collection</span>
              </span>
            </Link>
          )}
        </div>
      </section>
    </Reveal>
  );
}
