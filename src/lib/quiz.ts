import type { CatalogueItem } from "@/data/items";

/** Quiz answers → ranked shortlist. Pure scoring, no I/O. */

export type QuizAnswers = {
  occasion?: string[]; // matched against item.occasions
  vibe?: string[]; // matched against item.styles
  budget?: number; // max naira (Infinity = no cap)
  timing?: "sameday" | "week" | "flex";
  kind?: "cake" | "decor" | "surprise" | "all";
};

export function scoreItems(
  items: CatalogueItem[],
  answers: QuizAnswers
): { item: CatalogueItem; score: number }[] {
  const budget = answers.budget ?? Infinity;

  const scored = items.map((item) => {
    let score = 0;

    // occasion — the strongest signal
    if (answers.occasion?.length) {
      const hit = answers.occasion.some((o) => item.occasions.includes(o as never));
      score += hit ? 5 : -1;
    }

    // vibe / style
    if (answers.vibe?.length) {
      const hit = answers.vibe.some((v) => item.styles.includes(v as never));
      score += hit ? 3 : 0;
    }

    // budget — reward staying under, softly penalise overshooting
    if (Number.isFinite(budget)) {
      if (item.priceFrom <= budget) score += 3;
      else if (item.priceFrom <= budget * 1.6) score += 1;
      else score -= 2;
    }

    // timing / lead time
    if (answers.timing === "sameday") {
      score += item.sameDay ? 5 : -2;
    } else if (answers.timing === "week") {
      score += item.leadTimeDays <= 3 ? 3 : item.leadTimeDays <= 5 ? 0 : -2;
    } else if (answers.timing === "flex") {
      score += item.leadTimeDays <= 5 ? 1 : 0;
    }

    // what they're in the mood for
    if (answers.kind && answers.kind !== "all") {
      score += item.kind === answers.kind ? 4 : -1;
    }

    // gentle nudges for crowd favourites
    if (item.featured) score += 1;
    if (item.trending) score += 1;

    return { item, score };
  });

  const ranked = scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.item.priceFrom - b.item.priceFrom);

  // always show a full shelf — top up with favourites if filters were strict
  if (ranked.length < 6) {
    const seen = new Set(ranked.map((x) => x.item.slug));
    const fillers = items
      .filter((i) => !seen.has(i.slug))
      .sort((a, b) => Number(b.trending ?? 0) + Number(b.featured ?? 0) - (Number(a.trending ?? 0) + Number(a.featured ?? 0)) || a.priceFrom - b.priceFrom)
      .slice(0, 6 - ranked.length)
      .map((item) => ({ item, score: 0 }));
    return [...ranked, ...fillers];
  }

  return ranked.slice(0, 8);
}
