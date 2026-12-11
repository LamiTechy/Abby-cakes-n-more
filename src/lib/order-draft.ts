"use client";

import { useSyncExternalStore } from "react";
import type { ItemConfig } from "@/lib/pricing";

/** A single configured line in the current order draft. */
export type DraftLine = {
  slug: string;
  name: string;
  kind: "cake" | "decor" | "surprise";
  image: string;
  qty: number;
  unitPrice: number;
  config: ItemConfig;
};

export type OrderDraft = {
  lines: DraftLine[];
  date?: string;
  timeWindow?: string;
  deliveryType?: "delivery" | "setup" | "pickup";
  zone?: string;
  area?: string;
  address?: string;
  contactPerson?: string;
  recipientName?: string;
  message?: string;
  cardText?: string;
  inscription?: string;
  secretNote?: string;
  inspirationPhotos?: string[];
  promoCode?: string;
  savedAt: number;
};

const KEY = "abby-order-draft";
const EVENT = "abby-draft-changed";
const MAX_AGE = 24 * 60 * 60 * 1000;

const EMPTY: OrderDraft = { lines: [], savedAt: 0 };

function read(): OrderDraft {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as OrderDraft;
    if (!parsed.savedAt || Date.now() - parsed.savedAt > MAX_AGE) {
      window.localStorage.removeItem(KEY);
      return EMPTY;
    }
    return parsed;
  } catch {
    return EMPTY;
  }
}

let cache: OrderDraft = EMPTY;
let init = false;

function emit() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function setDraft(next: OrderDraft) {
  cache = { ...next, savedAt: Date.now() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
  emit();
}

export function patchDraft(patch: Partial<OrderDraft>) {
  setDraft({ ...getDraft(), ...patch });
}

export function getDraft(): OrderDraft {
  if (!init && typeof window !== "undefined") {
    init = true;
    cache = read();
  }
  return cache;
}

export function addLine(line: DraftLine) {
  const draft = getDraft();
  const idx = draft.lines.findIndex((l) => l.slug === line.slug);
  if (idx >= 0) {
    const lines = [...draft.lines];
    lines[idx] = line;
    setDraft({ ...draft, lines });
  } else {
    setDraft({ ...draft, lines: [...draft.lines, line] });
  }
}

export function updateLine(slug: string, patch: Partial<DraftLine>) {
  const draft = getDraft();
  setDraft({
    ...draft,
    lines: draft.lines.map((l) => (l.slug === slug ? { ...l, ...patch } : l)),
  });
}

export function removeLine(slug: string) {
  const draft = getDraft();
  setDraft({ ...draft, lines: draft.lines.filter((l) => l.slug !== slug) });
}

export function clearDraft() {
  setDraft({ lines: [], savedAt: Date.now() });
}

export function draftTotal(draft: OrderDraft): number {
  return draft.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
}

function subscribe(cb: () => void) {
  if (!init && typeof window !== "undefined") {
    init = true;
    cache = read();
  }
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useDraft(): OrderDraft {
  return useSyncExternalStore(subscribe, getDraft, () => EMPTY);
}
