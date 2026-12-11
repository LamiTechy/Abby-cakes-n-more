"use client";

import { useEffect } from "react";
import { clearDraft } from "@/lib/order-draft";
import { addMyOrder } from "@/lib/my-orders";

/** Wipes the order draft and remembers the code so /orders can track it. */
export function DraftReset({ code }: { code?: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      if (code) addMyOrder(code);
      clearDraft();
    }, 600);
    return () => clearTimeout(t);
  }, [code]);
  return null;
}
