"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  ShieldCheck,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { ItemImg } from "@/components/ItemImg";
import { SaveButton } from "@/components/SaveButton";
import { Configurator } from "@/components/item/Configurator";
import { BottomSheet } from "@/components/BottomSheet";
import { OrderFlow } from "@/components/order/OrderFlow";
import { Carousel } from "@/components/Carousel";
import { Reveal } from "@/components/Reveal";
import { computeLinePrice, defaultConfig } from "@/lib/pricing";
import { earliestDate, todayISO } from "@/lib/availability";
import { ZONES, BUSINESS } from "@/lib/config";
import { naira, cn, formatDate as fmt, itemImage } from "@/lib/utils";
import { vtStyle } from "@/lib/transition";

const KIND_LABEL: Record<string, string> = { cake: "Cake", decor: "Decor", surprise: "Surprise" };

function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(rating) ? "fill-gold text-gold" : "text-champagne"}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

export function ItemDetail({
  item,
  pairs,
  items,
}: {
  item: CatalogueItem;
  pairs: CatalogueItem[];
  items: CatalogueItem[];
}) {
  const router = useRouter();
  const [config, setConfig] = useState(() => defaultConfig(item));
  const [active, setActive] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  const gallery = item.image ? [item.image] : [1, 2, 3].map((n) => itemImage(item, n));
  const price = computeLinePrice(item, config);

  const { avgRating, reviewCount } = useMemo(() => {
    if (item.reviews.length === 0) return { avgRating: 0, reviewCount: 0 };
    const sum = item.reviews.reduce((s, r) => s + r.rating, 0);
    return { avgRating: sum / item.reviews.length, reviewCount: item.reviews.length };
  }, [item.reviews]);

  const minDeliveryFee = Math.min(...ZONES.map((z) => z.fee));
  const readyBy = earliestDate(item.leadTimeDays);

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/explore");
  };

  return (
    <div className="grain relative min-h-dvh bg-cream pb-36">
      {/* ── gallery ── */}
      <div className="relative">
        <div
          className="relative aspect-[4/5] w-full overflow-hidden bg-blush-soft sm:aspect-[16/11]"
          style={vtStyle(item.slug)}
        >
          <ItemImg
            key={active}
            src={gallery[active]}
            alt={`${item.name} — ${item.tagline}`}
            sizes="(max-width: 640px) 100vw, 900px"
            priority
            className="h-full w-full"
            imgClassName="animate-[fadein_0.4s_ease]"
          />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cocoa/25 to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cream to-transparent" />
        </div>

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),0.9rem)]">
          <button
            onClick={goBack}
            aria-label="Go back"
            className="grid h-10 w-10 place-items-center rounded-full frosted text-cocoa shadow-soft transition hover:text-raspberry"
          >
            <ArrowLeft size={18} />
          </button>
          <SaveButton
            item={{
              slug: item.slug,
              name: item.name,
              kind: item.kind,
              priceFrom: item.priceFrom,
              image: gallery[0],
            }}
          />
        </div>

        {gallery.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {gallery.map((g, i) => (
              <button
                key={g}
                onClick={() => setActive(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === active ? "w-6 bg-raspberry" : "w-1.5 bg-white/80"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── header ── */}
      <div className="relative z-10 -mt-6 rounded-t-[28px] bg-cream px-5 pt-6 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-raspberry px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white">
              {KIND_LABEL[item.kind]}
            </span>
            {item.trending && (
              <span className="inline-flex items-center gap-1 rounded-full bg-champagne-soft px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-gold-dark">
                <Zap size={10} fill="currentColor" /> Trending
              </span>
            )}
            {item.sameDay && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blush px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-raspberry">
                <Clock size={10} /> Same day
              </span>
            )}
          </div>

          <h1 className="display mt-3 text-[2rem] leading-[1.08] sm:text-[2.6rem]">{item.name}</h1>
          <p className="mt-1.5 font-script text-[1.35rem] leading-snug text-raspberry">
            {item.tagline}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {reviewCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Stars rating={avgRating} />
                <span className="font-bold text-cocoa">{avgRating.toFixed(1)}</span>
                <span className="text-cocoa-faint">({reviewCount})</span>
              </span>
            )}
            <span className="flex items-center gap-1.5 font-semibold text-cocoa-soft">
              <Clock size={14} className="text-gold-dark" />
              {item.sameDay && todayISO() === readyBy
                ? "Same day, order before 12pm"
                : `Ready ${fmt(readyBy)}`}
            </span>
          </div>

          <p className="mt-4 text-[0.95rem] leading-relaxed text-cocoa-soft">{item.description}</p>

          {/* includes */}
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {item.includes.map((line) => (
              <li key={line} className="flex items-start gap-2 text-sm text-cocoa-soft">
                <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-blush text-raspberry">
                  <Check size={11} strokeWidth={3} />
                </span>
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {[...item.occasions, ...item.styles].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-champagne-soft bg-white/70 px-3 py-1 text-[0.7rem] font-semibold capitalize text-cocoa-faint"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* ── configurator ── */}
          <div className="mt-7 rounded-sheet border border-champagne-soft bg-white/70 p-5 shadow-soft">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="display text-[1.3rem]">Make it yours</h2>
              <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-cocoa-faint">
                Live pricing
              </p>
            </div>
            <Configurator item={item} config={config} onChange={setConfig} />
          </div>

          {/* ── trust strip ── */}
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Truck, label: "Delivery", sub: `from ${naira(minDeliveryFee)}` },
              { icon: ShieldCheck, label: "Deposit", sub: `${BUSINESS.depositPercent}% to book` },
              { icon: Clock, label: "Lead time", sub: item.sameDay ? "same day" : `${item.leadTimeDays} days` },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="rounded-xl border border-champagne-soft bg-blush-soft/50 px-2 py-3">
                <Icon size={16} className="mx-auto text-raspberry" />
                <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-wider text-cocoa-faint">
                  {label}
                </p>
                <p className="text-[0.72rem] font-bold text-cocoa">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── reviews ── */}
      {reviewCount > 0 && (
        <Reveal className="mt-8 px-5 sm:px-8">
          <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="display text-[1.55rem] leading-tight">Sweet words</h2>
                <p className="mt-1 flex items-center gap-2 text-sm text-cocoa-faint">
                  <Stars rating={avgRating} size={14} />
                  {avgRating.toFixed(1)} · {reviewCount} review{reviewCount > 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="hide-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
              {item.reviews.map((r, i) => (
                <figure
                  key={i}
                  className="w-[78vw] shrink-0 snap-start rounded-sheet border border-champagne-soft bg-white/80 p-4 shadow-soft sm:w-[320px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <figcaption className="text-sm font-bold text-cocoa">{r.name}</figcaption>
                    <span className="text-[0.68rem] text-cocoa-faint">
                      {fmt(r.date, { year: undefined })}
                    </span>
                  </div>
                  <div className="mt-1">
                    <Stars rating={r.rating} size={12} />
                  </div>
                  {r.photo && (
                    <span className="mt-3 block aspect-[16/10] overflow-hidden rounded-xl">
                      <ItemImg src={r.photo} alt="" sizes="300px" className="h-full w-full" />
                    </span>
                  )}
                  <blockquote className="mt-3 text-sm leading-relaxed text-cocoa-soft">
                    “{r.text}”
                  </blockquote>
                </figure>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* ── pairs well with ── */}
      {pairs.length > 0 && (
        <div className="mt-8">
          <Carousel
            title="Pairs well with"
            blurb="Complete the moment — these go together like jollof and chicken."
            items={pairs}
            seeAllHref="/explore"
          />
        </div>
      )}

      {/* ── sticky action bar ── */}
      <div className="fixed inset-x-0 z-40 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom,0px))] px-4 pb-2">
        <div className="mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-champagne-soft bg-white/92 px-3 py-2.5 shadow-lift backdrop-blur-xl">
          <div className="min-w-0 flex-1 pl-1">
            <p className="truncate text-[0.68rem] font-bold uppercase tracking-wider text-cocoa-faint">
              {config.qty > 1 ? `${config.qty} × ` : ""}
              {item.name}
            </p>
            <p className="text-lg font-extrabold leading-tight text-raspberry">
              {naira(price)}
              <span className="ml-1.5 text-[0.66rem] font-semibold text-cocoa-faint">
                +{naira(Math.min(...ZONES.map((z) => z.fee)))} delivery
              </span>
            </p>
          </div>
          <button
            onClick={() => setSheetOpen(true)}
            className="btn btn-primary shrink-0 !px-5"
          >
            Make It Abby
          </button>
        </div>
      </div>

      {/* ── order sheet ── */}
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} full bare>
        <OrderFlow
          items={items}
          mode="sheet"
          initialItem={item}
          initialConfig={config}
          onClose={() => setSheetOpen(false)}
          title="Make It Abby"
        />
      </BottomSheet>
    </div>
  );
}
