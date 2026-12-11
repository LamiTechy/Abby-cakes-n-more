"use client";

import { Check, Minus, Plus } from "lucide-react";
import type {
  CakeOptions,
  CatalogueItem,
  DecorOptions,
  SurpriseOptions,
  TierOption,
} from "@/data/items";
import type { CakeConfig, DecorConfig, ItemConfig, SurpriseConfig } from "@/lib/pricing";
import { cn, naira } from "@/lib/utils";

/* ── shared bits ─────────────────────────────────────── */

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-champagne-soft/70 pt-5 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="label-caps text-cocoa-soft">{title}</h3>
        {hint && <span className="text-[0.7rem] text-cocoa-faint">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function Chips({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            "rounded-full border px-3.5 py-2 text-[0.82rem] font-semibold transition-all duration-200",
            value === opt
              ? "border-raspberry bg-raspberry text-white shadow-soft"
              : "border-champagne-soft bg-white/80 text-cocoa-soft hover:border-raspberry/50 hover:bg-blush-soft"
          )}
          aria-pressed={value === opt}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function PricedList<T extends { label: string; price: number }>({
  options,
  value,
  onChange,
  checkable = false,
}: {
  options: T[];
  value: number | number[];
  onChange: (v: number) => void;
  checkable?: boolean;
}) {
  const selected = Array.isArray(value) ? value : [value];
  return (
    <div className="space-y-2">
      {options.map((opt, i) => {
        const on = selected.includes(i);
        return (
          <button
            key={opt.label}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={on}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200",
              on
                ? "border-raspberry bg-blush-soft shadow-soft"
                : "border-champagne-soft bg-white/70 hover:border-raspberry/40 hover:bg-white"
            )}
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-cocoa">
              <span
                className={cn(
                  "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition",
                  on ? "border-raspberry bg-raspberry text-white" : "border-champagne bg-white",
                  checkable && "rounded-md"
                )}
              >
                {on && <Check size={12} strokeWidth={3.2} />}
              </span>
              {opt.label}
            </span>
            <span
              className={cn(
                "shrink-0 text-[0.78rem] font-bold",
                opt.price > 0 ? "text-raspberry" : "text-cocoa-faint"
              )}
            >
              {opt.price > 0 ? `+${naira(opt.price)}` : "Included"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TierCards({
  options,
  value,
  onChange,
}: {
  options: TierOption[];
  value: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {options.map((t, i) => {
        const on = value === i;
        return (
          <button
            key={t.label}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={on}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-all duration-200",
              on
                ? "border-raspberry bg-blush-soft shadow-soft ring-1 ring-raspberry/30"
                : "border-champagne-soft bg-white/70 hover:border-raspberry/40"
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-cocoa">{t.label}</span>
              <span
                className={cn(
                  "text-[0.72rem] font-bold",
                  t.price > 0 ? "text-raspberry" : "text-cocoa-faint"
                )}
              >
                {t.price > 0 ? `+${naira(t.price)}` : "Included"}
              </span>
            </div>
            <ul className="mt-2 space-y-1">
              {t.includes.map((line) => (
                <li key={line} className="flex items-start gap-1.5 text-[0.72rem] text-cocoa-faint">
                  <Check size={11} className="mt-0.5 shrink-0 text-gold-dark" />
                  {line}
                </li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  );
}

export function Qty({
  value,
  onChange,
  max = 10,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-champagne-soft bg-white p-1 shadow-soft">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="grid h-8 w-8 place-items-center rounded-full text-cocoa-soft transition hover:bg-blush disabled:opacity-30"
      >
        <Minus size={15} />
      </button>
      <span className="w-7 text-center text-sm font-bold text-cocoa" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="grid h-8 w-8 place-items-center rounded-full text-cocoa-soft transition hover:bg-blush disabled:opacity-30"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}

/* ── the configurator ────────────────────────────────── */

export function Configurator({
  item,
  config,
  onChange,
}: {
  item: CatalogueItem;
  config: ItemConfig;
  onChange: (c: ItemConfig) => void;
}) {
  if (item.kind === "cake" && config.kind === "cake") {
    const o = item.options as CakeOptions;
    const c = config;
    const patch = (p: Partial<CakeConfig>) => onChange({ ...c, ...p });
    return (
      <div className="space-y-5">
        <Section title="Size" hint="Serves">
          <Chips
            options={o.sizes.map((s) => s.label)}
            value={o.sizes[c.size]?.label ?? ""}
            onChange={(label) => patch({ size: Math.max(0, o.sizes.findIndex((s) => s.label === label)) })}
          />
        </Section>
        <Section title="Tiers">
          <TierCards options={o.tiers} value={c.tier} onChange={(tier) => patch({ tier })} />
        </Section>
        <Section title="Flavour">
          <Chips options={o.flavours} value={c.flavour} onChange={(flavour) => patch({ flavour })} />
        </Section>
        <Section title="Filling">
          <Chips options={o.fillings} value={c.filling} onChange={(filling) => patch({ filling })} />
        </Section>
        <Section title="Frosting">
          <Chips options={o.frostings} value={c.frosting} onChange={(frosting) => patch({ frosting })} />
        </Section>
        <Section title="Topper">
          <PricedList options={o.toppers} value={c.topper} onChange={(topper) => patch({ topper })} />
        </Section>
        <Section title="Dietary">
          <PricedList options={o.dietary} value={c.dietary} onChange={(dietary) => patch({ dietary })} />
        </Section>
        <Section
          title="Inscription"
          hint={`${c.inscription.length}/${o.inscriptionMax}`}
        >
          <input
            type="text"
            value={c.inscription}
            maxLength={o.inscriptionMax}
            onChange={(e) => patch({ inscription: e.target.value })}
            placeholder="Happy birthday, Amara!"
            className="w-full rounded-xl border border-champagne-soft bg-white/85 px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20"
          />
          <p className="mt-1.5 text-[0.7rem] text-cocoa-faint">Hand-piped free on cakes up to 10&quot;</p>
        </Section>
        <Section title="Quantity">
          <Qty value={c.qty} onChange={(qty) => patch({ qty })} />
        </Section>
      </div>
    );
  }

  if (item.kind === "decor" && config.kind === "decor") {
    const o = item.options as DecorOptions;
    const c = config;
    const patch = (p: Partial<DecorConfig>) => onChange({ ...c, ...p });
    return (
      <div className="space-y-5">
        <Section title="Package size">
          <TierCards options={o.tiers} value={c.tier} onChange={(tier) => patch({ tier })} />
        </Section>
        <Section title="Add-ons" hint="Pick any">
          <PricedList
            checkable
            options={o.addons}
            value={c.addons}
            onChange={(i) =>
              patch({
                addons: c.addons.includes(i)
                  ? c.addons.filter((x) => x !== i)
                  : [...c.addons, i].sort((a, b) => a - b),
              })
            }
          />
        </Section>
        <Section title="Venue">
          <Chips options={o.venueTypes} value={c.venue} onChange={(venue) => patch({ venue })} />
          <p className="mt-2 text-[0.7rem] text-cocoa-faint">Setup takes about {o.setupTime} — access from then, please.</p>
        </Section>
        <Section title="Quantity">
          <Qty value={c.qty} onChange={(qty) => patch({ qty })} />
        </Section>
      </div>
    );
  }

  if (item.kind === "surprise" && config.kind === "surprise") {
    const o = item.options as SurpriseOptions;
    const c = config;
    const patch = (p: Partial<SurpriseConfig>) => onChange({ ...c, ...p });
    return (
      <div className="space-y-5">
        <Section title="Package">
          <TierCards options={o.bases} value={c.base} onChange={(base) => patch({ base })} />
        </Section>
        <Section title="What's inside" hint="Tap to add">
          <PricedList
            checkable
            options={o.contents}
            value={c.contents
              .map((label) => o.contents.findIndex((x) => x.label === label))
              .filter((i) => i >= 0)}
            onChange={(i) => {
              const label = o.contents[i].label;
              patch({
                contents: c.contents.includes(label)
                  ? c.contents.filter((x) => x !== label)
                  : [...c.contents, label],
              });
            }}
          />
        </Section>
        <Section title="Extras">
          <PricedList
            checkable
            options={o.addons}
            value={c.addons}
            onChange={(i) =>
              patch({
                addons: c.addons.includes(i)
                  ? c.addons.filter((x) => x !== i)
                  : [...c.addons, i].sort((a, b) => a - b),
              })
            }
          />
        </Section>
        <Section title="Secret message" hint="Printed on the card">
          <textarea
            value={c.message}
            rows={3}
            maxLength={240}
            onChange={(e) => patch({ message: e.target.value })}
            placeholder="You have no idea what's waiting at home…"
            className="w-full resize-none rounded-xl border border-champagne-soft bg-white/85 px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20"
          />
          <p className="mt-2 flex items-start gap-1.5 text-[0.72rem] text-cocoa-faint">
            <span className="text-gold-dark">✦</span> {o.revealNote}
          </p>
        </Section>
        <Section title="Quantity">
          <Qty value={c.qty} onChange={(qty) => patch({ qty })} />
        </Section>
      </div>
    );
  }

  return null;
}
