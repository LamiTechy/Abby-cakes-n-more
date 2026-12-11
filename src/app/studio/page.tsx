import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { StudioView } from "@/components/studio/StudioView";

export const metadata: Metadata = {
  title: "Surprise Studio",
  description:
    "Plan the perfect surprise — packages, timing and extras for birthdays, proposals and just-because moments in Lagos.",
};

export default async function StudioPage() {
  const items = await listItems();
  return <StudioView items={items} />;
}
