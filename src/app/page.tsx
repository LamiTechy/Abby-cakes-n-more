import Link from "next/link";
import { ArrowRight, PartyPopper } from "lucide-react";
import { listItems } from "@/lib/catalogue";
import { collections } from "@/lib/collections";
import { Hero } from "@/components/home/Hero";
import { Ticker } from "@/components/home/Ticker";
import { Carousel } from "@/components/Carousel";
import { HowItWorks } from "@/components/HowItWorks";
import { ReviewsStrip, type ReviewBit } from "@/components/ReviewsStrip";
import { Reveal } from "@/components/Reveal";
import { naira } from "@/lib/utils";

export const revalidate = 300;

export default async function HomePage() {
  const items = await listItems();

  const reviews: ReviewBit[] = items
    .flatMap((i) => i.reviews.map((r) => ({ ...r, item: i.name })))
    .filter((r) => r.rating >= 5)
    .slice(0, 3);

  return (
    <>
      <Hero items={items} />
      <Ticker />

      {/* carousels */}
      <div className="space-y-12">
        {collections.map((c, idx) => (
          <Carousel
            key={c.id}
            id={c.id}
            title={c.title}
            blurb={c.blurb}
            items={items.filter(c.filter)}
            seeAllHref={`/explore?collection=${c.id}`}
            priorityCount={idx === 0 ? 3 : 0}
          />
        ))}
      </div>

      {/* quiz nudge */}
      <Reveal className="px-5 pt-14 sm:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-sheet bg-gradient-to-br from-blush via-blush-soft to-cream p-8 ring-1 ring-champagne-soft sm:p-12">
          <div className="blob -right-10 -top-10 h-44 w-44 bg-white/70" />
          <div className="relative z-10 max-w-lg">
            <p className="label-caps text-gold-dark">Not sure what to send?</p>
            <h2 className="display mt-2 text-[1.8rem] leading-tight sm:text-[2.4rem]">
              Answer four little questions. Meet three perfect picks.
            </h2>
            <p className="mt-3 text-cocoa-soft">
              Our &ldquo;What&apos;s the Occasion?&rdquo; quiz reads the room — who it&apos;s for, their vibe, your
              budget — and shortlists packages with a note on why each one suits them.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/quiz" className="btn btn-primary">
                Take the quiz <ArrowRight size={16} />
              </Link>
              <Link href="/studio" className="btn btn-secondary">
                Build a surprise
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      <HowItWorks />
      <ReviewsStrip reviews={reviews} />

      {/* final CTA */}
      <Reveal className="px-5 pb-6 sm:px-8">
        <div className="grain relative mx-auto max-w-6xl overflow-hidden rounded-sheet bg-cocoa px-7 py-10 text-center text-cream sm:px-14 sm:py-14">
          <div className="blob -left-12 -bottom-16 h-52 w-52 bg-raspberry/40" />
          <div className="blob -right-12 -top-16 h-52 w-52 bg-gold/25" />
          <div className="relative z-10 mx-auto max-w-xl">
            <PartyPopper className="mx-auto text-gold" size={26} />
            <h2 className="display mt-4 text-[1.9rem] text-cream sm:text-[2.5rem]">
              Ready when you are.
            </h2>
            <p className="mt-3 text-blush">
              Same-day cakes from {naira(9500)}. Decor from {naira(35000)}. Deposits from 50%.
              Your date is one tap from locked.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/order" className="btn btn-primary">
                Make It Abby <ArrowRight size={16} />
              </Link>
              <Link
                href="/contact"
                className="btn border border-cream/30 bg-cream/10 text-cream hover:bg-cream/20"
              >
                Talk to us first
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </>
  );
}
