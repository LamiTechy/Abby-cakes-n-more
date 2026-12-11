import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Mark } from "@/components/brand";

export const metadata = {
  title: "You're offline",
  robots: { index: false },
};

export default function OfflinePage() {
  return (
    <div className="grain relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-cream px-6 text-center">
      <div className="blob h-56 w-56 -left-16 top-16 bg-blush" />
      <div className="blob h-48 w-48 -right-12 bottom-20 bg-champagne-soft" />

      <div className="relative z-10 flex max-w-sm flex-col items-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-white shadow-soft ring-1 ring-champagne-soft">
          <Mark className="h-12 w-12" />
        </span>
        <WifiOff className="mt-6 text-gold-dark" size={22} />
        <h1 className="display mt-3 text-3xl">The signal stepped out</h1>
        <p className="mt-3 text-cocoa-soft">
          No network right now — but your <strong>My Sweet List</strong> is safe on this
          device, and the celebration continues the moment you&apos;re back.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Try again
          </Link>
          <Link href="/sweet-list" className="btn btn-secondary">
            My Sweet List
          </Link>
        </div>
        <p className="label-caps mt-8 text-gold-dark">Celebrate it. We&apos;ll handle the rest.</p>
      </div>
    </div>
  );
}
