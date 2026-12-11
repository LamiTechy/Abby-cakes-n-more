/** Ideas journal — static editorial content for the blog. */

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readMins: number;
  tag: string;
  image: string;
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "how-much-cake-do-you-need",
    title: "How much cake do you actually need?",
    excerpt:
      "The Nigerian party maths — guests, seconds, and the slice that goes home with aunty.",
    date: "2026-11-02",
    readMins: 4,
    tag: "Planning",
    image: "/items/velvet-blush-cake-1.jpg",
    body: [
      "Here's the honest maths: a 6\" round feeds 8–10 people who are being polite, 8\" feeds 14–16 people who came hungry, and a 10\" feeds 22–26 people at a real Nigerian party where everyone gets a slice 'for the road'.",
      "Our rule of thumb: count your guests, add 15%, then round up to the nearest size. Cake is the one place where over-ordering is forgiven — nobody has ever complained about extra cake, but we've all seen the panic of a cake that disappears in nine minutes.",
      "If you're serving alongside other desserts (cupcakes, small chops, a dessert table), you can come down a size. If the cake is the event — and at some parties it absolutely is — size up without guilt.",
      "Tiered cakes solve the maths elegantly: two tiers serve 30–40, three tiers serve 60+, and they look like they cost three times more than they did. When in doubt, go tall.",
    ],
  },
  {
    slug: "surprise-timing-guide",
    title: "The art of timing a surprise",
    excerpt:
      "Doorbell discipline, rider signals and why 7pm hits different than 5pm.",
    date: "2026-10-18",
    readMins: 5,
    tag: "Surprises",
    image: "/items/birthday-bliss-hamper-2.jpg",
    body: [
      "A great surprise is 20% planning and 80% timing. The cake can be perfect; if it lands while they're on a call, the moment dies.",
      "First, know their routine. Surprises land hardest at transition points — walking through the door after work, coming out of a room blindfolded, or the exact minute the birthday song ends.",
      "Second, give us the signal. Our riders wait for your WhatsApp ping, then deliver with the reveal timed to the moment. For proposals, we coordinate the setup to be finished 30 minutes early so you're never rushing.",
      "Third, protect the secret. Use a separate WhatsApp thread, don't let the recipient see delivery notifications, and if you're ordering to an office, make sure reception is in on it. We've delivered behind a reception desk more than once.",
    ],
  },
  {
    slug: "keeping-cake-fresh-in-lagos-heat",
    title: "Keeping cake happy in Lagos heat",
    excerpt:
      "Buttercream, cream cheese and the 30-minute rule before serving.",
    date: "2026-09-30",
    readMins: 3,
    tag: "Care",
    image: "/items/lemon-cloud-cake-1.jpg",
    body: [
      "Lagos is not kind to frosting. The good news: our cakes travel in dowelled, boxed setups and we build them to survive the trip — but what you do at home matters too.",
      "Buttercream cakes are happiest boxed at room temperature, out of direct sun, for up to two days. Cream cheese and fruit-filled cakes go in the fridge and come out 30 minutes before serving — cold cake tastes like less cake.",
      "Never park a cake near a window or on top of a freezer that's fighting the heat. If the AC is blasting directly on it, the frosting will crust unevenly.",
      "And the golden rule: slice with a hot knife. Dip it in hot water, wipe, cut, repeat. Clean slices, no drag, very satisfying.",
    ],
  },
  {
    slug: "building-a-dessert-table",
    title: "Building a dessert table that photographs",
    excerpt:
      "Height, repetition and the one hero piece that anchors everything.",
    date: "2026-09-12",
    readMins: 4,
    tag: "Styling",
    image: "/items/confetti-cupcake-box-2.jpg",
    body: [
      "Every great dessert table has one hero — usually the cake — placed slightly off-centre and raised on a stand. Everything else orbits it.",
      "Use height: cake stand, then a medium platter of cupcakes, then flat trays of treats. Three levels keep the eye moving. One level and it looks like a buffet.",
      "Repeat two colours max from your party palette. Blush and gold, cocoa and cream, green and white — pick a pair and let the food be the colour.",
      "Leave negative space. Cramped tables photograph badly and serve slowly. If in doubt, remove one platter — the table will look twice as expensive.",
      "Our cupcake boxes and hamper treats are built for this: they arrive arranged, so you just uncover and place.",
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
