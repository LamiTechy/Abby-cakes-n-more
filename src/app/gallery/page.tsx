import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { GalleryGrid } from "@/components/content/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Cakes, decor and surprise setups from the Abby Cakes & More studio — every photo shot on a real order.",
};

export default async function GalleryPage() {
  const items = await listItems();
  return <GalleryGrid items={items} />;
}
