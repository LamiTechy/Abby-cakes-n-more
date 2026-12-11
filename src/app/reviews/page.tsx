import type { Metadata } from "next";
import Link from "next/link";
import { Star, Quote } from "lucide-react";
import { listItems } from "@/lib/catalogue";
import { ItemImg } from "@/components/ItemImg";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "What people say about Abby Cakes & More — real reviews from Lagos birthdays, proposals and weddings.",
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={13}
          className={i <= rating ? "fill-gold text-gold" : "text-champagne"}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

export default async function ReviewsPage() {
  const items = await listItems();
  const all = items.flatMap((item) =>
    item.reviews.map((r) => ({ ...r, itemName: item.name, slug: item.slug }))
  );
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
  const fiveStar = all.filter((r) => r.rating === 5).length;
  const fivePct = all.length ? Math.round((fiveStar / all.length) * 100) : 0;

  const sorted = [...all].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -right-16 top-16 h-48 w-48 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Sweet words</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            What Lagos says
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-5 rounded-sheet border border-champagne-soft bg-white/80 p-5 shadow-soft">
            <div className="text-center">
              <p className="display text-[2.4rem] leading-none text-raspberry">
                {avg.toFixed(1)}
              </p>
              <span className="mt-1 flex justify-center">
                <Stars rating={Math.round(avg)} />
              </span>
            </div>
            <div className="h-14 w-px bg-champagne-soft" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-cocoa">
                {all.length} reviews across the catalogue
              </p>
              <p className="mt-0.5 text-xs text-cocoa-faint">
                {fivePct}% are five stars — the rest are also five stars, just shorter.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-6 max-w-2xl px-5 sm:px-8">
        <div className="columns-1 gap-4 sm:columns-2">
          {sorted.map((r, i) => (
            <figure
              key={`${r.slug}-${i}`}
              className="mb-4 break-inside-avoid rounded-sheet border border-champagne-soft bg-white/85 p-5 shadow-soft"
            >
              <div className="flex items-center justify-between gap-3">
                <figcaption className="text-sm font-bold text-cocoa">{r.name}</figcaption>
                <span className="text-[0.66rem] text-cocoa-faint">
                  {formatDate(r.date, { year: undefined })}
                </span>
              </div>
              <div className="mt-1.5">
                <Stars rating={r.rating} />
              </div>
              <blockquote className="relative mt-3 text-sm leading-relaxed text-cocoa-soft">
                <Quote
                  size={18}
                  className="absolute -left-0.5 -top-1 text-blush-deep"
                  aria-hidden
                />
                <span className="pl-5">“{r.text}”</span>
              </blockquote>
              <Link
                href={`/item/${r.slug}`}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-blush-soft px-3 py-1.5 text-[0.7rem] font-bold text-raspberry transition hover:bg-blush"
              >
                {r.photo && (
                  <span className="h-6 w-6 overflow-hidden rounded-full">
                    <ItemImg src={r.photo} alt="" sizes="24px" className="h-full w-full" />
                  </span>
                )}
                on {r.itemName}
              </Link>
            </figure>
          ))}
        </div>

        <div className="mt-8 rounded-sheet bg-cocoa p-6 text-center text-cream">
          <h2 className="display text-[1.5rem] text-cream">Your turn to celebrate</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-blush">
            Every review above started with someone taking a chance on a WhatsApp message.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/explore" className="btn btn-primary">
              Find your design
            </Link>
            <Link href="/order" className="btn btn-secondary">
              Make It Abby
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
