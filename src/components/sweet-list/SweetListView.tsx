"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Plus, Trash2, Sparkles } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { useSweetList, removeSweet, clearSweet, type SweetItem } from "@/lib/sweet-list";
import { addLine } from "@/lib/order-draft";
import { defaultConfig, computeLinePrice } from "@/lib/pricing";
import { ItemImg } from "@/components/ItemImg";
import { naira, itemImage } from "@/lib/utils";

const KIND_LABEL: Record<string, string> = { cake: "Cake", decor: "Decor", surprise: "Surprise" };

export function SweetListView({ items }: { items: CatalogueItem[] }) {
  const router = useRouter();
  const list = useSweetList();

  const resolved = list
    .map((s) => ({ saved: s, item: items.find((i) => i.slug === s.slug) }))
    .filter((x): x is { saved: SweetItem; item: CatalogueItem } => Boolean(x.item));

  const totalFrom = resolved.reduce((sum, x) => sum + x.item.priceFrom, 0);

  const addAllToOrder = () => {
    for (const { item } of resolved) {
      const config = defaultConfig(item);
      addLine({
        slug: item.slug,
        name: item.name,
        kind: item.kind,
        image: itemImage(item),
        qty: 1,
        unitPrice: computeLinePrice(item, config),
        config,
      });
    }
    router.push("/order");
  };

  return (
    <div className="grain relative min-h-dvh bg-cream pb-32">
      <div className="blob -right-14 top-24 h-48 w-48 bg-blush" />

      <header className="relative z-10 px-5 pt-6 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Saved for later</p>
          <div className="mt-1.5 flex items-end justify-between gap-3">
            <h1 className="display text-[2rem] leading-tight sm:text-[2.4rem]">My Sweet List</h1>
            {list.length > 0 && (
              <button
                onClick={() => clearSweet()}
                className="mb-1 text-xs font-semibold text-cocoa-faint transition hover:text-raspberry"
              >
                Clear all
              </button>
            )}
          </div>
          <p className="mt-1 text-sm text-cocoa-faint">
            {list.length === 0
              ? "Your shortlist of crush-worthy cakes, decor and surprises."
              : `${list.length} item${list.length > 1 ? "s" : ""} saved — tap one to configure it.`}
          </p>
        </div>
      </header>

      {resolved.length === 0 ? (
        <div className="relative z-10 mx-auto mt-10 max-w-md px-5 text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-blush-soft ring-1 ring-champagne-soft">
            <Heart size={40} className="text-raspberry/70" strokeWidth={1.6} />
          </div>
          <h2 className="display mt-5 text-[1.5rem]">Nothing saved yet</h2>
          <p className="mt-2 text-sm leading-relaxed text-cocoa-faint">
            Tap the heart on anything you love while you browse — it&apos;ll wait right here
            while you decide.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Link href="/explore" className="btn btn-primary">
              Explore the collection
            </Link>
            <Link href="/quiz" className="btn btn-ghost">
              <Sparkles size={15} /> Or take the occasion quiz
            </Link>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto mt-6 max-w-2xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {resolved.map(({ saved, item }) => (
              <div key={saved.slug} className="group relative">
                <Link
                  href={`/item/${item.slug}`}
                  className="block rounded-[22px] focus-visible:outline-offset-4"
                >
                  <article>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-blush-soft shadow-card ring-1 ring-champagne-soft/60 transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-lift">
                      <ItemImg
                        src={itemImage(item)}
                        alt={item.name}
                        sizes="(max-width: 640px) 45vw, 240px"
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-cocoa-soft backdrop-blur">
                        {KIND_LABEL[item.kind]}
                      </span>
                    </div>
                    <div className="px-1 pt-2.5">
                      <h3 className="display line-clamp-1 text-[1rem] leading-snug">{item.name}</h3>
                      <p className="mt-1 text-sm font-bold text-raspberry">
                        from {naira(item.priceFrom)}
                      </p>
                    </div>
                  </article>
                </Link>
                <button
                  onClick={() => removeSweet(saved.slug)}
                  aria-label={`Remove ${item.name} from My Sweet List`}
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full frosted text-cocoa-soft shadow-soft transition hover:text-raspberry active:scale-90"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {resolved.length > 0 && (
        <div className="fixed inset-x-0 z-40 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom,0px))] px-4 pb-2">
          <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-champagne-soft bg-white/92 px-3 py-2.5 shadow-lift backdrop-blur-xl">
            <div className="min-w-0 flex-1 pl-1">
              <p className="truncate text-[0.68rem] font-bold uppercase tracking-wider text-cocoa-faint">
                {resolved.length} saved · from {naira(totalFrom)}
              </p>
              <p className="text-[0.8rem] font-bold text-cocoa">Ready when you are</p>
            </div>
            <button onClick={addAllToOrder} className="btn btn-primary shrink-0 !px-5">
              <Plus size={15} /> Order them
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
