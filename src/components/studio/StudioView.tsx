"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Gift, PartyPopper, Rocket, Sparkles } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { scoreItems, type QuizAnswers } from "@/lib/quiz";
import { addLine } from "@/lib/order-draft";
import { defaultConfig, computeLinePrice } from "@/lib/pricing";
import { ItemCard } from "@/components/ItemCard";
import { cn, itemImage } from "@/lib/utils";

type Choice = { label: string; hint?: string; answers: QuizAnswers };

const STEPS: { title: string; blurb: string; choices: Choice[] }[] = [
  {
    title: "What are we pulling off?",
    blurb: "The moment you want them to walk into.",
    choices: [
      { label: "Birthday takeover", answers: { occasion: ["birthday"] } },
      { label: "Anniversary romance", answers: { occasion: ["anniversary"] } },
      { label: "The proposal", hint: "Down to the second", answers: { occasion: ["proposal"] } },
      { label: "Just because", hint: "The best reason there is", answers: { occasion: ["just because"] } },
      { label: "Graduation & milestones", answers: { occasion: ["graduation", "push gift"] } },
    ],
  },
  {
    title: "What's the spend?",
    blurb: "Everything shown stays inside it.",
    choices: [
      { label: "Under ₦60,000", answers: { budget: 60_000 } },
      { label: "₦60,000 – ₦100,000", answers: { budget: 100_000 } },
      { label: "₦100,000 – ₦180,000", answers: { budget: 180_000 } },
      { label: "Go all out", answers: { budget: Infinity } },
    ],
  },
  {
    title: "How loud should it be?",
    blurb: "From 'subtle smile' to 'whole room screams'.",
    choices: [
      { label: "Sweet & simple", hint: "A tidy little joy", answers: { vibe: ["minimalist"] } },
      { label: "Romantic & soft", hint: "Petals, candlelight, feelings", answers: { vibe: ["floral"] } },
      { label: "Extra & luxurious", hint: "Go bigger", answers: { vibe: ["luxury"] } },
      { label: "Playful & colourful", hint: "Balloons everywhere", answers: { vibe: ["balloon garden", "kids & cartoon"] } },
    ],
  },
];

const TOTAL = STEPS.length;

export function StudioView({ items }: { items: CatalogueItem[] }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [picked, setPicked] = useState<number | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const { mains, pairs } = useMemo(() => {
    if (step < TOTAL) return { mains: [], pairs: [] };
    const base = scoreItems(items, { ...answers, kind: "surprise" });
    const mains = base.filter((x) => x.item.kind === "surprise" && x.score > 0).slice(0, 3);
    const seen = new Set(mains.map((x) => x.item.slug));
    const pairs = scoreItems(items, { ...answers, kind: "all" })
      .filter((x) => !seen.has(x.item.slug) && x.item.kind !== "surprise")
      .slice(0, 4);
    return { mains, pairs };
  }, [step, items, answers]);

  const pick = (i: number, choice: Choice) => {
    if (picked !== null) return;
    setPicked(i);
    setTimeout(
      () => {
        setAnswers((prev) => ({ ...prev, ...choice.answers }));
        setPicked(null);
        setStep((s) => s + 1);
      },
      reduce ? 0 : 280
    );
  };

  const selectItem = (item: CatalogueItem) => {
    const config = defaultConfig(item);
    addLine({
      slug: item.slug,
      name: item.name,
      kind: item.kind,
      image: itemImage(item),
      qty: 1,
      unitPrice: computeLinePrice(item, config),
      config,
    });
    setAdded(item.slug);
    setTimeout(() => router.push("/order"), 650);
  };

  return (
    <div className="grain relative min-h-dvh bg-cream pb-24">
      <div className="blob -right-16 top-12 h-52 w-52 bg-blush" />
      <div className="blob -left-16 bottom-24 h-48 w-48 bg-champagne-soft" />

      {/* top bar */}
      <div className="relative z-10 px-5 pt-[max(env(safe-area-inset-top),1rem)] sm:px-8">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          {step > -1 && (
            <button
              onClick={() => {
                setPicked(null);
                setStep((s) => Math.max(-1, s - 1));
              }}
              aria-label="Back"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-blush-soft">
              <motion.div
                className="h-full rounded-full bg-raspberry"
                animate={{ width: `${step < 0 ? 0 : Math.min(1, (step + 1) / TOTAL) * 100}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
              />
            </div>
          </div>
          <span className="shrink-0 label-caps text-cocoa-faint">Surprise Studio</span>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-6 max-w-2xl px-5 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          {/* intro */}
          {step === -1 && (
            <motion.div
              key="intro"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-raspberry text-white shadow-glow">
                <Gift size={28} />
              </span>
              <p className="label-caps mt-6 text-gold-dark">Plot something lovely</p>
              <h1 className="display mt-2 text-[2.4rem] leading-[1.05] sm:text-[3rem]">
                Surprise Studio
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-[0.95rem] leading-relaxed text-cocoa-soft">
                Answer three questions and we&apos;ll build the surprise — package, timing and
                the extras that make it land. You take the credit; we handle the rest.
              </p>
              <button onClick={() => setStep(0)} className="btn btn-primary mt-7">
                Start plotting <ArrowRight size={16} />
              </button>
              <p className="mt-4 text-[0.7rem] text-cocoa-faint">
                Takes about 20 seconds · nothing is booked until you say so
              </p>
            </motion.div>
          )}

          {/* questions */}
          {step >= 0 && step < TOTAL && (
            <motion.div
              key={`s${step}`}
              initial={reduce ? false : { opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -32 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="label-caps text-gold-dark">
                Question {step + 1} of {TOTAL}
              </p>
              <h1 className="display mt-2 text-[1.9rem] leading-tight sm:text-[2.3rem]">
                {STEPS[step].title}
              </h1>
              <p className="mt-1.5 text-sm text-cocoa-faint">{STEPS[step].blurb}</p>

              <div className="mt-6 space-y-2.5">
                {STEPS[step].choices.map((choice, i) => (
                  <button
                    key={choice.label}
                    onClick={() => pick(i, choice)}
                    aria-pressed={picked === i}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-200",
                      picked === i
                        ? "border-raspberry bg-blush-soft shadow-soft"
                        : "border-champagne-soft bg-white/75 hover:-translate-y-0.5 hover:border-raspberry/40 hover:bg-white hover:shadow-soft"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block text-[0.98rem] font-bold text-cocoa">
                        {choice.label}
                      </span>
                      {choice.hint && (
                        <span className="mt-0.5 block text-[0.75rem] text-cocoa-faint">
                          {choice.hint}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full border transition",
                        picked === i
                          ? "border-raspberry bg-raspberry text-white"
                          : "border-champagne bg-white"
                      )}
                    >
                      {picked === i && <Check size={13} strokeWidth={3} />}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* results */}
          {step === TOTAL && (
            <motion.div
              key="results"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="label-caps text-gold-dark">The plan</p>
              <h1 className="display mt-2 text-[2rem] leading-tight sm:text-[2.4rem]">
                Ready to spring it
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">
                Pick a package below — we&apos;ll drop it into your order with sensible
                defaults, and you can fine-tune before paying the deposit.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                {mains.map(({ item }) => (
                  <div key={item.slug} className="flex flex-col">
                    <ItemCard item={item} className="w-full flex-1" />
                    <button
                      onClick={() => selectItem(item)}
                      className="btn btn-primary mt-2 w-full !py-2.5 !text-xs"
                    >
                      {added === item.slug ? (
                        <>
                          <Check size={13} /> Added — opening…
                        </>
                      ) : (
                        <>
                          <Rocket size={13} /> Use this
                        </>
                      )}
                    </button>
                  </div>
                ))}
                {mains.length === 0 && (
                  <div className="col-span-full rounded-sheet border border-dashed border-champagne bg-white/60 px-5 py-10 text-center">
                    <Sparkles className="mx-auto text-raspberry" size={26} />
                    <p className="display mt-2 text-lg">Tight filters, brave soul</p>
                    <p className="mx-auto mt-1 max-w-xs text-sm text-cocoa-faint">
                      Nothing matched every answer — try widening the budget, or browse
                      everything.
                    </p>
                    <Link href="/explore" className="btn btn-secondary mt-4">
                      Explore all
                    </Link>
                  </div>
                )}
              </div>

              {pairs.length > 0 && (
                <>
                  <h2 className="display mt-9 text-[1.5rem]">Make it bigger</h2>
                  <p className="mt-1 text-sm text-cocoa-faint">
                    Cakes and decor that pair perfectly with your pick.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
                    {pairs.map(({ item }) => (
                      <div key={item.slug} className="flex flex-col">
                        <ItemCard item={item} className="w-full flex-1" />
                        <button
                          onClick={() => selectItem(item)}
                          className="btn btn-secondary mt-2 w-full !py-2.5 !text-xs"
                        >
                          {added === item.slug ? "Added ✓" : "+ Add to order"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="mt-9 flex flex-col gap-3">
                <Link href="/order" className="btn btn-primary w-full">
                  Review my order <ArrowRight size={16} />
                </Link>
                <button
                  onClick={() => {
                    setAnswers({});
                    setStep(-1);
                  }}
                  className="btn btn-ghost w-full"
                >
                  <PartyPopper size={15} /> Plan another surprise
                </button>
              </div>

              <p className="mt-6 text-center text-[0.72rem] text-cocoa-faint">
                Reveal timing, secret notes and gift wrap live in the next steps of checkout.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
