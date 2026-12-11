"use client";

import { useSyncExternalStore } from "react";

/** Codes of orders placed on this device — powers the "track my order" list. */

const KEY = "abby-my-orders";
const EVENT = "abby-my-orders-changed";
const MAX = 20;

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(parsed) ? parsed.filter((c) => typeof c === "string") : [];
  } catch {
    return [];
  }
}

let cache: string[] = [];
let init = false;

function emit() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function addMyOrder(code: string) {
  const upper = code.toUpperCase();
  const next = [upper, ...getMyOrders().filter((c) => c !== upper)].slice(0, MAX);
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  emit();
}

export function getMyOrders(): string[] {
  if (!init && typeof window !== "undefined") {
    init = true;
    cache = read();
  }
  return cache;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const EMPTY: string[] = [];

export function useMyOrders(): string[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (!init && typeof window !== "undefined") {
        init = true;
        cache = read();
      }
      return cache;
    },
    () => EMPTY
  );
}
