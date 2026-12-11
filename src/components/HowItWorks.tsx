import { CalendarHeart, CakeSlice, Truck } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const STEPS = [
  {
    icon: CakeSlice,
    title: "Pick your moment",
    body: "Browse cakes, decor and surprise packages — or take the “What's the Occasion?” quiz and we'll shortlist for you.",
  },
  {
    icon: CalendarHeart,
    title: "Choose the date",
    body: "Live availability shows what we can actually take. A 50% deposit locks it in — no overbooking, ever.",
  },
  {
    icon: Truck,
    title: "We handle the rest",
    body: "Baked, styled, delivered and timed to the minute. You just bring the smile — and take the credit.",
  },
] as const;

export function HowItWorks({ heading = "How it works" }: { heading?: string }) {
  return (
    <section className="px-5 py-12 sm:px-8" aria-labelledby="how-heading">
      <Reveal>
        <p className="label-caps text-gold-dark">Easy as one, two, tres</p>
        <h2 id="how-heading" className="display mt-2 text-[1.9rem] sm:text-[2.3rem]">
          {heading}
        </h2>
      </Reveal>
      <ol className="mt-8 grid gap-5 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <li className="card-soft relative h-full p-6">
              <span className="absolute right-5 top-4 font-display text-5xl font-medium text-blush-deep/70">
                {i + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-raspberry-soft text-raspberry">
                <s.icon size={22} strokeWidth={1.9} />
              </span>
              <h3 className="display mt-4 text-xl">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">{s.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
