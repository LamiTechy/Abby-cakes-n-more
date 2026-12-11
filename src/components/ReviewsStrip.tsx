import { Star } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export type ReviewBit = {
  name: string;
  rating: number;
  text: string;
  date: string;
  item?: string;
};

export function ReviewsStrip({ reviews }: { reviews: ReviewBit[] }) {
  if (reviews.length === 0) return null;
  return (
    <section className="px-5 py-12 sm:px-8" aria-labelledby="reviews-heading">
      <Reveal>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="label-caps text-gold-dark">The reviews wall</p>
            <h2 id="reviews-heading" className="display mt-2 text-[1.9rem] sm:text-[2.3rem]">
              Love, in their words
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-champagne-soft bg-white/70 px-4 py-2 text-sm font-bold text-cocoa sm:inline-flex">
            <Star size={14} className="fill-gold text-gold" /> 4.9 average
          </span>
        </div>
      </Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {reviews.map((r, i) => (
          <Reveal key={r.name + i} delay={i * 0.08}>
            <figure className="card-soft flex h-full flex-col p-6">
              <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    size={14}
                    className={s < r.rating ? "fill-gold text-gold" : "text-champagne-soft"}
                  />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-cocoa-soft">
                “{r.text}”
              </blockquote>
              <figcaption className="mt-4 border-t border-champagne-soft pt-3 text-sm">
                <span className="font-bold text-cocoa">{r.name}</span>
                {r.item && <span className="block text-xs text-cocoa-faint">{r.item}</span>}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
