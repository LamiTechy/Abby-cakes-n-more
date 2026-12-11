"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Sparkles, Check } from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import { scoreItems, type QuizAnswers } from "@/lib/quiz";
import { useSweetList, toggleSweet } from "@/lib/sweet-list";
import { ItemCard } from "@/components/ItemCard";
import { naira, cn, itemImage } from "@/lib/utils";

type Choice = { label: string; hint?: string; answers: QuizAnswers };

const QUESTIONS: { title: string; blurb: string; choices: Choice[] }[] = [
  {
    title: "Who are we celebrating?",
    blurb: "Pick the closest — every shelf is editable later.",
    choices: [
      { label: "It's a birthday", hint: "Cakes, hampers, full reveals", answers: { occasion: ["birthday"] } },
      { label: "Wedding or anniversary", hint: "Tiered cakes & statement decor", answers: { occasion: ["wedding", "anniversary"] } },
      { label: "A proposal", hint: "Romance, timed to the moment", answers: { occasion: ["proposal"] } },
      { label: "Baby shower or graduation", hint: "Soft themes & proud moments", answers: { occasion: ["baby shower", "graduation", "push gift"] } },
      { label: "Corporate or just because", hint: "Desk drops & 'no reason' joy", answers: { occasion: ["corporate", "just because"] } },
    ],
  },
  {
    title: "What's their vibe?",
    blurb: "The aesthetic that makes them say 'that's so me'.",
    choices: [
      { label: "Luxe & extra", hint: "Gold, tiers, showstoppers", answers: { vibe: ["luxury"] } },
      { label: "Floral & romantic", hint: "Petals, softness, blush tones", answers: { vibe: ["floral"] } },
      { label: "Minimal & clean", hint: "Quiet luxury, simple lines", answers: { vibe: ["minimalist"] } },
      { label: "Playful & colourful", hint: "Balloons, cartoons, chaos (good chaos)", answers: { vibe: ["kids & cartoon", "balloon garden"] } },
      { label: "Rustic & natural", hint: "Warm woods, dried flowers", answers: { vibe: ["rustic"] } },
    ],
  },
  {
    title: "What's the budget?",
    blurb: "We'll keep the shortlist honest.",
    choices: [
      { label: "Under ₦30,000", answers: { budget: 30_000 } },
      { label: "₦30,000 – ₦60,000", hint: "Our sweet spot", answers: { budget: 60_000 } },
      { label: "₦60,000 – ₦120,000", answers: { budget: 120_000 } },
      { label: "The sky's the limit", answers: { budget: Infinity } },
    ],
  },
  {
    title: "When do you need it?",
    blurb: "Lead times are real — we only show what's possible.",
    choices: [
      { label: "Today, please", hint: "Same-day picks before 12pm", answers: { timing: "sameday" } },
      { label: "Within the week", answers: { timing: "week" } },
      { label: "No rush — I'm planning", answers: { timing: "flex" } },
    ],
  },
  {
    title: "What are you in the mood for?",
    blurb: "Last one — then we'll do the digging.",
    choices: [
      { label: "A cake", answers: { kind: "cake" } },
      { label: "Decor & setup", answers: { kind: "decor" } },
      { label: "A surprise package", answers: { kind: "surprise" } },
      { label: "Surprise me entirely", answers: { kind: "all" } },
    ],
  },
];

const TOTAL = QUESTIONS.length;

export function QuizView({ items }: { items: CatalogueItem[] }) {
  const reduce = useReducedMotion();
  const sweet = useSweetList();
  const [step, setStep] = useState(-1); // -1 intro, 0..4 questions, 5 results
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [picked, setPicked] = useState<number | null>(null);

  const results = useMemo(
    () => (step >= TOTAL ? scoreItems(items, answers) : []),
    [step, items, answers]
  );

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

  const back = () => {
    setPicked(null);
    setStep((s) => Math.max(-1, s - 1));
  };

  const restart = () => {
    setAnswers({});
    setPicked(null);
    setStep(-1);
  };

  const saveAll = () => {
    for (const { item } of results) {
      const already = sweet.some((s) => s.slug === item.slug);
      if (!already) {
        toggleSweet({
          slug: item.slug,
          name: item.name,
          kind: item.kind,
          priceFrom: item.priceFrom,
          image: itemImage(item),
        });
      }
    }
  };

  const progress = step < 0 ? 0 : Math.min(1, (step + 1) / TOTAL);

  return (
    <div className="grain relative min-h-dvh bg-cream pb-28">
      <div className="blob -left-16 top-10 h-52 w-52 bg-blush" />
      <div className="blob -right-16 bottom-32 h-52 w-52 bg-champagne-soft" />

      {/* top bar */}
      <div className="relative z-10 px-5 pt-[max(env(safe-area-inset-top),1rem)] sm:px-8">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          {step > -1 && (
            <button
              onClick={back}
              aria-label="Previous question"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-blush-soft">
              <motion.div
                className="h-full rounded-full bg-raspberry"
                animate={{ width: `${progress * 100}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
              />
            </div>
          </div>
          {step >= 0 && step < TOTAL && (
            <span className="shrink-0 text-[0.68rem] font-bold uppercase tracking-widest text-cocoa-faint">
              {step + 1}/{TOTAL}
            </span>
          )}
          {step === -1 && (
            <Link href="/" className="shrink-0 text-xs font-semibold text-cocoa-faint hover:text-raspberry">
              Skip
            </Link>
          )}
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-6 max-w-2xl px-5 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          {/* ── intro ── */}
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
                <Sparkles size={28} />
              </span>
              <p className="label-caps mt-6 text-gold-dark">30 seconds, we promise</p>
              <h1 className="display mt-2 text-[2.4rem] leading-[1.05] sm:text-[3rem]">
                What&apos;s the
                <br />
                Occasion?
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-[0.95rem] leading-relaxed text-cocoa-soft">
                Answer five quick questions and we&apos;ll shortlist the cakes, decor and
                surprises that actually fit — budget, vibe and timing included.
              </p>
              <button onClick={() => setStep(0)} className="btn btn-primary mt-7">
                Let&apos;s go <ArrowRight size={16} />
              </button>
            </motion.div>
          )}

          {/* ── questions ── */}
          {step >= 0 && step < TOTAL && (
            <motion.div
              key={`q${step}`}
              initial={reduce ? false : { opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -32 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="display text-[1.8rem] leading-tight sm:text-[2.2rem]">
                {QUESTIONS[step].title}
              </h1>
              <p className="mt-1.5 text-sm text-cocoa-faint">{QUESTIONS[step].blurb}</p>

              <div className="mt-6 space-y-2.5">
                {QUESTIONS[step].choices.map((choice, i) => (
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

          {/* ── results ── */}
          {step === TOTAL && (
            <motion.div
              key="results"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="label-caps text-gold-dark">Read the room, handled</p>
              <h1 className="display mt-2 text-[2rem] leading-tight sm:text-[2.4rem]">
                Your shortlist
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">
                {results.length} picks matched your answers. Tap any to configure it — or save
                the whole shelf for later.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {results.map(({ item }) => (
                  <ItemCard key={item.slug} item={item} className="w-full" />
                ))}
              </div>

              <div className="mt-7 flex flex-col gap-3">
                <button onClick={saveAll} className="btn btn-primary w-full">
                  <Heart size={16} /> Save all to My Sweet List
                </button>
                <div className="flex gap-3">
                  <button onClick={restart} className="btn btn-secondary flex-1">
                    <RotateCcw size={15} /> Retake
                  </button>
                  <Link href="/explore" className="btn btn-ghost flex-1">
                    Explore all
                  </Link>
                </div>
              </div>

              <p className="mt-6 text-center text-[0.72rem] text-cocoa-faint">
                Shortlist from {items.length} designs · prices from{" "}
                {naira(Math.min(...items.map((i) => i.priceFrom)))}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
