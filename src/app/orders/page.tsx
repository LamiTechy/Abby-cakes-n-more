import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/orders/TrackView";

export const metadata: Metadata = {
  title: "Track an order",
  description: "Live status for your Abby Cakes order — from confirmed to delivered.",
};

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-cream text-sm font-semibold text-cocoa-faint">
          Loading…
        </div>
      }
    >
      <TrackView />
    </Suspense>
  );
}
