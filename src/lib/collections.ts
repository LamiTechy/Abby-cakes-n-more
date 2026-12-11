import type { CatalogueItem } from "@/data/items";

/** The home feed carousels — same order as the design brief. */
export type Collection = {
  id: string;
  title: string;
  blurb?: string;
  filter: (i: CatalogueItem) => boolean;
};

export const collections: Collection[] = [
  { id: "trending-cakes", title: "Trending Cakes", filter: (i) => i.kind === "cake" && Boolean(i.trending || i.featured) },
  { id: "birthday-cakes", title: "Birthday Cakes", filter: (i) => i.kind === "cake" && i.occasions.includes("birthday") },
  { id: "wedding-engagement", title: "Wedding & Engagement", filter: (i) => i.occasions.includes("wedding") },
  { id: "anniversary", title: "Anniversary", filter: (i) => i.occasions.includes("anniversary") },
  { id: "surprise-packages", title: "Surprise Packages", filter: (i) => i.kind === "surprise" },
  { id: "room-event-decor", title: "Room & Event Decor", filter: (i) => i.kind === "decor" },
  { id: "proposal-setups", title: "Proposal Setups", filter: (i) => i.occasions.includes("proposal") },
  {
    id: "kids-parties",
    title: "Kids' Parties",
    filter: (i) => i.styles.includes("kids & cartoon") || (i.occasions.includes("birthday") && i.tags.includes("kids")),
  },
  {
    id: "gift-hampers",
    title: "Gift Hampers",
    filter: (i) => i.kind === "surprise" && (i.tags.includes("hamper") || i.name.toLowerCase().includes("hamper")),
  },
  {
    id: "last-minute",
    title: "Last-Minute (Same Day)",
    blurb: "Order before noon, celebrate today",
    filter: (i) => i.sameDay,
  },
];
