import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { SweetListView } from "@/components/sweet-list/SweetListView";

export const metadata: Metadata = {
  title: "My Sweet List",
  description: "Everything you've saved from Abby Cakes & More — your shortlist of cakes, decor and surprises.",
};

export default async function SweetListPage() {
  const items = await listItems();
  return <SweetListView items={items} />;
}
