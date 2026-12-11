"use client";

import { Heart } from "lucide-react";
import { toggleSweet, useSweetList } from "@/lib/sweet-list";
import { cn } from "@/lib/utils";
import type { CatalogueItem } from "@/data/items";

export function SaveButton({
  item,
  className,
  size = 18,
}: {
  item: Pick<CatalogueItem, "slug" | "name" | "kind" | "priceFrom"> & { image: string };
  className?: string;
  size?: number;
}) {
  const list = useSweetList();
  const saved = list.some((i) => i.slug === item.slug);

  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${item.name} from My Sweet List` : `Save ${item.name} to My Sweet List`}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSweet({
          slug: item.slug,
          name: item.name,
          kind: item.kind,
          image: item.image,
          priceFrom: item.priceFrom,
        });
      }}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full frosted shadow-soft transition-all duration-300 hover:scale-110 active:scale-90",
        saved && "bg-raspberry text-white ring-2 ring-white/70",
        className
      )}
    >
      <Heart size={size} fill={saved ? "currentColor" : "none"} strokeWidth={2} />
    </button>
  );
}
