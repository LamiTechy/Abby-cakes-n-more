import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { QuizView } from "@/components/quiz/QuizView";

export const metadata: Metadata = {
  title: "What's the Occasion? — Abby Cakes & More",
  description:
    "Five quick questions — who it's for, their vibe, budget and timing — and we'll shortlist the perfect cake, decor or surprise.",
  robots: { index: false },
};

export default async function QuizPage() {
  const items = await listItems();
  return <QuizView items={items} />;
}
