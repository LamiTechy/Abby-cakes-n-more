import type { CatalogueItem, CakeOptions, DecorOptions, SurpriseOptions } from "@/data/items";

/* Live price engine — every picker on the detail page feeds this. */

export type CakeConfig = {
  kind: "cake";
  size: number;
  tier: number;
  flavour: string;
  filling: string;
  frosting: string;
  topper: number;
  dietary: number;
  inscription: string;
  qty: number;
};

export type DecorConfig = {
  kind: "decor";
  tier: number;
  addons: number[];
  venue: string;
  qty: number;
};

export type SurpriseConfig = {
  kind: "surprise";
  base: number;
  contents: string[];
  addons: number[];
  message: string;
  qty: number;
};

export type ItemConfig = CakeConfig | DecorConfig | SurpriseConfig;

export function defaultConfig(item: CatalogueItem): ItemConfig {
  if (item.kind === "cake") {
    const o = item.options as CakeOptions;
    return {
      kind: "cake",
      size: 0,
      tier: 0,
      flavour: o.flavours[0],
      filling: o.fillings[0],
      frosting: o.frostings[0],
      topper: 0,
      dietary: 0,
      inscription: "",
      qty: 1,
    };
  }
  if (item.kind === "decor") {
    const o = item.options as DecorOptions;
    return { kind: "decor", tier: 0, addons: [], venue: o.venueTypes[0], qty: 1 };
  }
  const o = item.options as SurpriseOptions;
  return {
    kind: "surprise",
    base: 0,
    contents: o.contents.filter((c) => c.default).map((c) => c.label),
    addons: [],
    message: "",
    qty: 1,
  };
}

/** Unit price for one line item at its current configuration. */
export function computeLinePrice(item: CatalogueItem, config: ItemConfig): number {
  let price = item.priceFrom;

  if (config.kind === "cake" && item.kind === "cake") {
    const o = item.options as CakeOptions;
    price += o.sizes[config.size]?.price ?? 0;
    price += o.tiers[config.tier]?.price ?? 0;
    price += o.toppers[config.topper]?.price ?? 0;
    price += o.dietary[config.dietary]?.price ?? 0;
  } else if (config.kind === "decor" && item.kind === "decor") {
    const o = item.options as DecorOptions;
    price += o.tiers[config.tier]?.price ?? 0;
    for (const idx of config.addons) price += o.addons[idx]?.price ?? 0;
  } else if (config.kind === "surprise" && item.kind === "surprise") {
    const o = item.options as SurpriseOptions;
    price += o.bases[config.base]?.price ?? 0;
    for (const label of config.contents) {
      const c = o.contents.find((x) => x.label === label);
      if (c) price += c.price;
    }
    for (const idx of config.addons) price += o.addons[idx]?.price ?? 0;
  }

  return price * Math.max(1, config.qty);
}

/** Human-readable summary of the choices, used on review + admin screens. */
export function configSummary(item: CatalogueItem, config: ItemConfig): string[] {
  const out: string[] = [];
  if (config.kind === "cake" && item.kind === "cake") {
    const o = item.options as CakeOptions;
    out.push(o.sizes[config.size]?.label ?? "");
    out.push(o.tiers[config.tier]?.label ?? "");
    out.push(config.flavour, config.filling, config.frosting);
    if (o.toppers[config.topper]?.price || config.topper > 0) out.push(o.toppers[config.topper]?.label ?? "");
    if (config.inscription.trim()) out.push(`Inscription: “${config.inscription.trim()}”`);
    if (config.dietary > 0) out.push(o.dietary[config.dietary]?.label ?? "");
  } else if (config.kind === "decor" && item.kind === "decor") {
    const o = item.options as DecorOptions;
    out.push(`${o.tiers[config.tier]?.label ?? ""} tier`);
    out.push(`Venue: ${config.venue}`);
    for (const idx of config.addons) out.push(`+ ${o.addons[idx]?.label ?? ""}`);
  } else if (config.kind === "surprise" && item.kind === "surprise") {
    const o = item.options as SurpriseOptions;
    out.push(`${o.bases[config.base]?.label ?? ""} package`);
    out.push(config.contents.join(", "));
    for (const idx of config.addons) out.push(`+ ${o.addons[idx]?.label ?? ""}`);
    if (config.message.trim()) out.push(`Message: “${config.message.trim()}”`);
  }
  return out.filter(Boolean);
}
