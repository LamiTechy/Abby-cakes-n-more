"use client";

import { useSyncExternalStore } from "react";

export type SweetItem = {
  slug: string;
  name: string;
  kind: "cake" | "decor" | "surprise";
  image: string;
  priceFrom: number;
  addedAt: number;
};

const STORAGE_KEY = "abby-sweet-list";
const EVENT = "abby-sweet-list-changed";

function read(): SweetItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SweetItem[]) : [];
  } catch {
    return [];
  }
}

let cache: SweetItem[] = [];
let initialized = false;

function emit() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

function write(items: SweetItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* private mode — keep in-memory */
  }
  emit();
}

function subscribe(cb: () => void) {
  if (!initialized && typeof window !== "undefined") {
    initialized = true;
    cache = read();
    window.addEventListener(EVENT, cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener(EVENT, cb);
      window.removeEventListener("storage", cb);
    };
  }
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): SweetItem[] {
  if (!initialized && typeof window !== "undefined") {
    initialized = true;
    cache = read();
  }
  return cache;
}

function getServerSnapshot(): SweetItem[] {
  return EMPTY;
}

const EMPTY: SweetItem[] = [];

export function useSweetList(): SweetItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function isSaved(slug: string): boolean {
  return getSnapshot().some((i) => i.slug === slug);
}

export function toggleSweet(item: Omit<SweetItem, "addedAt">): boolean {
  const items = getSnapshot();
  const exists = items.some((i) => i.slug === item.slug);
  if (exists) {
    write(items.filter((i) => i.slug !== item.slug));
    return false;
  }
  write([{ ...item, addedAt: Date.now() }, ...items]);
  return true;
}

export function removeSweet(slug: string) {
  write(getSnapshot().filter((i) => i.slug !== slug));
}

export function clearSweet() {
  write([]);
}
