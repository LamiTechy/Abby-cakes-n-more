"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X, PackageSearch, Truck } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { collections } from "@/lib/collections";
import { ZONES } from "@/lib/config";
import { ItemCard } from "@/components/ItemCard";
import { BottomSheet } from "@/components/BottomSheet";
import { GridSkeleton } from "@/components/Skeletons";
import { cn, naira } from "@/lib/utils";

type Cat = "all" | "cake" | "decor" | "surprise";
type Sort = "featured" | "price-asc" | "price-desc" | "lead" | "loved";

const CATEGORIES: { id: Cat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "cake", label: "Cakes" },
  { id: "decor", label: "Decoration" },
  { id: "surprise", label: "Surprises" },
];

const OCCASIONS = [
  "birthday",
  "anniversary",
  "wedding",
  "proposal",
  "baby shower",
  "graduation",
  "push gift",
  "corporate",
  "just because",
] as const;

const CAKE_TYPES = ["sponge", "red velvet", "chocolate", "fruit", "cupcakes", "bento", "tiered", "cheesecake"] as const;

const STYLES = ["minimalist", "floral", "luxury", "kids & cartoon", "balloon garden", "rustic"] as const;

const BUDGETS = [
  { id: "u30", label: "Under ₦30k", test: (i: CatalogueItem) => i.priceFrom < 30000 },
  { id: "30-60", label: "₦30k – ₦60k", test: (i: CatalogueItem) => i.priceFrom >= 30000 && i.priceFrom < 60000 },
  { id: "60-100", label: "₦60k – ₦100k", test: (i: CatalogueItem) => i.priceFrom >= 60000 && i.priceFrom < 100000 },
  { id: "o100", label: "₦100k+", test: (i: CatalogueItem) => i.priceFrom >= 100000 },
];

const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "lead", label: "Fastest lead time" },
  { id: "loved", label: "Most loved" },
];

const PAGE = 12;

export function ExploreView({
  items,
  initialCollection,
}: {
  items: CatalogueItem[];
  initialCollection?: string;
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Cat>("all");
  const [collection, setCollection] = useState<string | null>(
    initialCollection && collections.some((c) => c.id === initialCollection)
      ? initialCollection
      : null
  );
  const [occasions, setOccasions] = useState<string[]>([]);
  const [cakeTypes, setCakeTypes] = useState<string[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  const [budget, setBudget] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [sameDay, setSameDay] = useState(false);
  const [sort, setSort] = useState<Sort>("featured");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const activeCount =
    occasions.length +
    cakeTypes.length +
    styles.length +
    (budget ? 1 : 0) +
    (area ? 1 : 0) +
    (sameDay ? 1 : 0) +
    (collection ? 1 : 0) +
    (cat !== "all" ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const col = collection ? collections.find((c) => c.id === collection) : undefined;
    const budgetTest = budget ? BUDGETS.find((b) => b.id === budget)?.test : undefined;

    let list = items.filter((i) => {
      if (cat !== "all" && i.kind !== cat) return false;
      if (col && !col.filter(i)) return false;
      if (occasions.length && !occasions.some((o) => i.occasions.includes(o as never))) return false;
      if (cakeTypes.length && !cakeTypes.some((t) => i.cakeTypes?.includes(t as never))) return false;
      if (styles.length && !styles.some((s) => i.styles.includes(s as never))) return false;
      if (budgetTest && !budgetTest(i)) return false;
      if (sameDay && !i.sameDay) return false;
      if (q) {
        const hay = [i.name, i.tagline, i.description, ...i.tags, ...i.occasions, ...i.styles]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const loved = (i: CatalogueItem) =>
      i.reviews.reduce((sum, r) => sum + r.rating, 0) + i.reviews.length * 2;

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.priceFrom - b.priceFrom);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.priceFrom - a.priceFrom);
        break;
      case "lead":
        list = [...list].sort((a, b) => a.leadTimeDays - b.leadTimeDays);
        break;
      case "loved":
        list = [...list].sort((a, b) => loved(b) - loved(a));
        break;
      default:
        list = [...list].sort(
          (a, b) => Number(!!b.featured) - Number(!!a.featured) || Number(!!b.trending) - Number(!!a.trending)
        );
    }
    return list;
  }, [items, query, cat, collection, occasions, cakeTypes, styles, budget, sameDay, sort]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  // reset paging when filters change
  useEffect(() => {
    setVisible(PAGE);
  }, [query, cat, collection, occasions, cakeTypes, styles, budget, sameDay, sort]);

  // infinite scroll
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore) {
          setLoadingMore(true);
          setTimeout(() => {
            setVisible((v) => v + PAGE);
            setLoadingMore(false);
          }, 450);
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadingMore, filtered.length]);

  const clearAll = () => {
    setCat("all");
    setCollection(null);
    setOccasions([]);
    setCakeTypes([]);
    setStyles([]);
    setBudget(null);
    setSameDay(false);
    setArea(null);
    setQuery("");
  };

  const zone = ZONES.find((z) => z.id === area);

  const quickChips: { key: string; label: string; active: boolean; onClick: () => void }[] = [
    ...CATEGORIES.map((c) => ({
      key: `cat-${c.id}`,
      label: c.label,
      active: cat === c.id,
      onClick: () => setCat(c.id),
    })),
    {
      key: "same-day",
      label: "⚡ Same day",
      active: sameDay,
      onClick: () => setSameDay((v) => !v),
    },
    {
      key: "birthday",
      label: "Birthday",
      active: occasions.includes("birthday"),
      onClick: () => toggle(occasions, setOccasions, "birthday"),
    },
    {
      key: "wedding",
      label: "Wedding",
      active: occasions.includes("wedding"),
      onClick: () => toggle(occasions, setOccasions, "wedding"),
    },
    {
      key: "proposal",
      label: "Proposal",
      active: occasions.includes("proposal"),
      onClick: () => toggle(occasions, setOccasions, "proposal"),
    },
    {
      key: "kids",
      label: "Kids",
      active: styles.includes("kids & cartoon"),
      onClick: () => toggle(styles, setStyles, "kids & cartoon"),
    },
  ];

  return (
    <div>
      {/* sticky search + chips */}
      <div className="sticky top-0 z-30 -mx-0 border-b border-champagne-soft/70 bg-cream/85 px-5 pt-3 backdrop-blur-xl sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex gap-2.5">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-faint"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cakes, decor, surprises…"
                aria-label="Search the catalogue"
                className="w-full rounded-full border border-champagne-soft bg-white/85 py-3 pl-11 pr-10 text-sm text-cocoa placeholder:text-cocoa-faint/80 focus:border-raspberry focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-blush text-cocoa-soft hover:text-raspberry"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <button
              onClick={() => setSheetOpen(true)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-full border px-4 text-sm font-bold transition",
                activeCount
                  ? "border-raspberry bg-raspberry text-white shadow-glow"
                  : "border-champagne-soft bg-white/85 text-cocoa-soft hover:border-gold"
              )}
              aria-label={`Filters${activeCount ? `, ${activeCount} active` : ""}`}
            >
              <SlidersHorizontal size={16} />
              <span className="hidden sm:inline">Filters</span>
              {activeCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-black text-raspberry">
                  {activeCount}
                </span>
              )}
            </button>
          </div>

          <div className="hide-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8">
            {collection && (
              <button
                onClick={() => setCollection(null)}
                className="chip shrink-0 !border-raspberry !bg-raspberry !text-white"
                data-active="true"
              >
                {collections.find((c) => c.id === collection)?.title}
                <X size={12} />
              </button>
            )}
            {quickChips.map((c) => (
              <button
                key={c.key}
                className="chip shrink-0"
                data-active={c.active}
                onClick={c.onClick}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* results */}
      <div className="mx-auto max-w-6xl px-5 pt-5 sm:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-cocoa-soft" aria-live="polite">
            <strong className="text-cocoa">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "design" : "designs"}
            {query && <> for “{query}”</>}
          </p>
          {activeCount > 0 && (
            <button
              onClick={clearAll}
              className="text-xs font-bold uppercase tracking-wider text-raspberry hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        {zone && (
          <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-champagne-soft bg-blush-soft px-4 py-3 text-sm text-cocoa-soft">
            <Truck size={16} className="text-raspberry" />
            Delivery to <strong className="text-cocoa">{zone.name.split(" (")[0]}</strong> from{" "}
            <strong className="text-raspberry">{naira(zone.fee)}</strong>
            <button
              onClick={() => setArea(null)}
              aria-label="Clear delivery area"
              className="ml-auto text-cocoa-faint hover:text-raspberry"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mx-auto max-w-md rounded-sheet border border-dashed border-champagne bg-white/60 px-6 py-14 text-center">
            <PackageSearch className="mx-auto text-gold-dark" size={30} />
            <h2 className="display mt-4 text-xl">Nothing matches that yet</h2>
            <p className="mt-2 text-sm text-cocoa-soft">
              Try loosening a filter — or tell us what you&apos;re imagining and we&apos;ll build it.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button onClick={clearAll} className="btn btn-primary">
                Clear filters
              </button>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000"}?text=${encodeURIComponent("Hi Abby! I'm looking for something you don't have listed yet.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-5">
            {shown.map((item, i) => (
              <div key={item.slug} className="break-inside-avoid">
                <ItemCard
                  item={item}
                  priority={i < 4}
                  aspect={i % 5 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        )}

        {loadingMore && (
          <div className="mt-2">
            <GridSkeleton count={4} />
          </div>
        )}
        <div ref={sentinel} className="h-8" aria-hidden />
        {!hasMore && filtered.length > 0 && (
          <p className="pb-6 text-center text-xs uppercase tracking-[0.18em] text-cocoa-faint">
            That&apos;s all, sweet one
          </p>
        )}
      </div>

      {/* filter sheet */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        eyebrow="Narrow it down"
        title="Filters"
        footer={
          <div className="flex gap-3">
            <button onClick={clearAll} className="btn btn-secondary flex-1">
              Clear all
            </button>
            <button onClick={() => setSheetOpen(false)} className="btn btn-primary flex-[2]">
              Show {filtered.length} designs
            </button>
          </div>
        }
      >
        <FilterGroup label="Occasion">
          {OCCASIONS.map((o) => (
            <button
              key={o}
              className="chip"
              data-active={occasions.includes(o)}
              onClick={() => toggle(occasions, setOccasions, o)}
            >
              {o}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup label="Cake type">
          {CAKE_TYPES.map((t) => (
            <button
              key={t}
              className="chip"
              data-active={cakeTypes.includes(t)}
              onClick={() => toggle(cakeTypes, setCakeTypes, t)}
            >
              {t}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup label="Style & theme">
          {STYLES.map((s) => (
            <button
              key={s}
              className="chip"
              data-active={styles.includes(s)}
              onClick={() => toggle(styles, setStyles, s)}
            >
              {s}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup label="Budget">
          {BUDGETS.map((b) => (
            <button
              key={b.id}
              className="chip"
              data-active={budget === b.id}
              onClick={() => setBudget(budget === b.id ? null : b.id)}
            >
              {b.label}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup label="Sort by">
          {SORTS.map((s) => (
            <button
              key={s.id}
              className="chip"
              data-active={sort === s.id}
              onClick={() => setSort(s.id)}
            >
              {s.label}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup label="Delivery area">
          {ZONES.map((z) => (
            <button
              key={z.id}
              className="chip"
              data-active={area === z.id}
              onClick={() => setArea(area === z.id ? null : z.id)}
            >
              {z.name.split(" (")[0]} · {naira(z.fee)}
            </button>
          ))}
        </FilterGroup>
      </BottomSheet>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mb-5">
      <legend className="label-caps mb-2.5 text-gold-dark">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** Small entrance animation for the results block (exported for page use) */
export function ExploreEntrance({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
