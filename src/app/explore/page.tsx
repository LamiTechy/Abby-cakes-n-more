import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { ExploreView } from "@/components/explore/ExploreView";

export const metadata: Metadata = {
  title: "Explore designs",
  description:
    "Browse custom cakes, room & event decoration and surprise packages in Lagos — filter by occasion, style, budget and same-day availability.",
  alternates: { canonical: "/explore" },
};

export const revalidate = 300;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const { collection } = await searchParams;
  const items = await listItems();

  return (
    <div className="pt-4">
      <header className="mx-auto max-w-6xl px-5 pb-4 sm:px-8">
        <p className="label-caps text-gold-dark">The full catalogue</p>
        <h1 className="display mt-2 text-[2.2rem] leading-none sm:text-[2.8rem]">
          Explore designs
        </h1>
        <p className="mt-2 max-w-lg text-cocoa-soft">
          Cakes, decor and surprise packages — every one made to order in our Lagos studio.
        </p>
      </header>
      <ExploreView items={items} initialCollection={collection} />
    </div>
  );
}
