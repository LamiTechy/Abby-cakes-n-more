export type ItemKind = "cake" | "decor" | "surprise";

export type Occasion =
  | "birthday"
  | "anniversary"
  | "wedding"
  | "proposal"
  | "baby shower"
  | "graduation"
  | "push gift"
  | "corporate"
  | "just because";

export type Style =
  | "minimalist"
  | "floral"
  | "luxury"
  | "kids & cartoon"
  | "balloon garden"
  | "rustic";

export type CakeType =
  | "sponge"
  | "red velvet"
  | "chocolate"
  | "fruit"
  | "cupcakes"
  | "bento"
  | "tiered"
  | "cheesecake";

export type SizeOption = { label: string; servings: number; price: number };
export type PricedOption = { label: string; price: number };
export type TierOption = { label: string; price: number; includes: string[] };

export type CakeOptions = {
  sizes: SizeOption[];
  tiers: TierOption[];
  flavours: string[];
  fillings: string[];
  frostings: string[];
  toppers: PricedOption[];
  dietary: PricedOption[];
  inscriptionMax: number;
};

export type DecorOptions = {
  tiers: TierOption[];
  addons: PricedOption[];
  venueTypes: string[];
  setupTime: string;
};

export type SurpriseOptions = {
  bases: TierOption[];
  contents: (PricedOption & { default: boolean })[];
  addons: PricedOption[];
  revealNote: string;
};

export type ItemOptions = CakeOptions | DecorOptions | SurpriseOptions;

export type ReviewSeed = {
  name: string;
  rating: number;
  text: string;
  date: string;
  photo?: string;
};

export type CatalogueItem = {
  slug: string;
  kind: ItemKind;
  name: string;
  tagline: string;
  description: string;
  includes: string[];
  priceFrom: number;
  leadTimeDays: number;
  sameDay: boolean;
  /** Admin-uploaded photo (R2 URL). Falls back to /items/<slug>-1.jpg. */
  image?: string;
  occasions: Occasion[];
  styles: Style[];
  cakeTypes?: CakeType[];
  dietaryNotes?: string[];
  tags: string[];
  options: ItemOptions;
  motif:
    | "cake"
    | "cupcakes"
    | "bento"
    | "tiered"
    | "balloons"
    | "backdrop"
    | "gift"
    | "hamper"
    | "flowers"
    | "proposal"
    | "teddy"
    | "kids";
  featured?: boolean;
  trending?: boolean;
  archived?: boolean;
  reviews: ReviewSeed[];
  pairsWith?: string[];
};

/* ───────────────────────── CAKES ───────────────────────── */

const cakeTiers = (base: number, two: number, three: number): TierOption[] => [
  { label: "Single tier", price: 0, includes: ["One flavour", "Serves 8–16"] },
  { label: "Two tiers", price: two - base, includes: ["Two flavours", "Serves 30–40", "Sturdy stacking dowels"] },
  { label: "Three tiers", price: three - base, includes: ["Three flavours", "Serves 60+", "Delivery & setup included"] },
];

const standardCakeExtras: PricedOption[] = [
  { label: "No topper", price: 0 },
  { label: "Gold acrylic name topper", price: 3500 },
  { label: "Fresh flower crown", price: 6000 },
  { label: "Candles & sparkler set", price: 1500 },
];

const dietaryOptions: PricedOption[] = [
  { label: "Standard recipe", price: 0 },
  { label: "Eggless", price: 2500 },
  { label: "Nut-free kitchen", price: 0 },
  { label: "Reduced sugar", price: 1500 },
];

const cakeReviews = (name: string, extra?: ReviewSeed[]): ReviewSeed[] => [
  {
    name: "Chidinma O.",
    rating: 5,
    text: `${name} arrived looking exactly like the photos. My sister screamed before she even opened the box.`,
    date: "2026-09-14",
  },
  {
    name: "Tunde A.",
    rating: 5,
    text: "Soft, not too sweet, and the delivery person was so careful. Abby really handles the rest.",
    date: "2026-10-02",
  },
  ...(extra ?? []),
];

export const items: CatalogueItem[] = [
  {
    slug: "velvet-blush-cake",
    kind: "cake",
    name: "Velvet Blush Cake",
    tagline: "Red velvet, rose petals, all the feels.",
    description:
      "Our most-loved birthday classic: deep red velvet layers with silky cream cheese frosting, dressed in blush buttercream and a scatter of dried rose petals. It tastes like a hug and photographs like a dream.",
    includes: [
      "Choice of 6\", 8\" or 10\" round cake",
      "Cream cheese frosting, crumb-coated & smoothed",
      "Free inscription up to 30 characters",
      "Cake box, knife & candle set",
      "Care card so it travels happy",
    ],
    priceFrom: 28000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday", "anniversary", "just because"],
    styles: ["floral", "minimalist", "luxury"],
    cakeTypes: ["red velvet", "sponge"],
    dietaryNotes: ["Eggless option", "Nut-free option"],
    tags: ["bestseller", "rose", "cream cheese"],
    options: {
      sizes: [
        { label: '6" — feeds 8–10', servings: 10, price: 0 },
        { label: '8" — feeds 14–16', servings: 16, price: 9000 },
        { label: '10" — feeds 22–26', servings: 26, price: 18000 },
      ],
      tiers: cakeTiers(28000, 62000, 98000),
      flavours: ["Red velvet", "Vanilla sponge", "Chocolate fudge", "Lemon"],
      fillings: ["Cream cheese", "Chocolate ganache", "Strawberry compote", "Custard & cream"],
      frostings: ["Blush buttercream", "Ivory buttercream", "White chocolate", "Naked finish"],
      toppers: standardCakeExtras,
      dietary: dietaryOptions,
      inscriptionMax: 30,
    },
    motif: "cake",
    featured: true,
    trending: true,
    reviews: cakeReviews("Velvet Blush Cake"),
    pairsWith: ["floral-birthday-corner", "birthday-bliss-hamper"],
  },
  {
    slug: "chocolate-lava-tower",
    kind: "cake",
    name: "Chocolate Lava Tower",
    tagline: "For the one who likes it extra.",
    description:
      "Three storeys of dark chocolate sponge, ganache drips and a molten centre that actually flows. This is the cake people film. Add a gold drip and let the room do the rest.",
    includes: [
      "Chocolate sponge with real ganache layers",
      "Drip finish with chocolate shards",
      "Serves 30–40 as shown",
      "Free inscription up to 30 characters",
      "Delivery & careful transport in Lagos",
    ],
    priceFrom: 45000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["birthday", "wedding", "corporate"],
    styles: ["luxury", "minimalist"],
    cakeTypes: ["chocolate", "tiered"],
    dietaryNotes: ["Nut-free option"],
    tags: ["drip cake", "showstopper", "chocolate"],
    options: {
      sizes: [
        { label: '8" — feeds 14–16', servings: 16, price: 0 },
        { label: '10" — feeds 22–26', servings: 26, price: 12000 },
        { label: '12" — feeds 34–40', servings: 40, price: 24000 },
      ],
      tiers: cakeTiers(45000, 85000, 135000),
      flavours: ["Dark chocolate", "Chocolate fudge", "Red velvet", "Cookies & cream"],
      fillings: ["Molten ganache", "Salted caramel", "Chocolate mousse", "Nutella cream"],
      frostings: ["Dark chocolate ganache", "Milk chocolate buttercream", "Ivory buttercream"],
      toppers: standardCakeExtras,
      dietary: dietaryOptions,
      inscriptionMax: 30,
    },
    motif: "tiered",
    trending: true,
    reviews: cakeReviews("Chocolate Lava Tower", [
      {
        name: "Emeka & Ify",
        rating: 5,
        text: "Ordered for his 30th. The lava actually flowed at the party — instant standing ovation.",
        date: "2026-08-21",
      },
    ]),
    pairsWith: ["balloon-glow-backdrop", "office-surprise-desk-drop"],
  },
  {
    slug: "lemon-cloud-cake",
    kind: "cake",
    name: "Lemon Cloud Cake",
    tagline: "Light, bright, barely there — in the best way.",
    description:
      "Feather-light lemon sponge soaked in citrus syrup, whipped cream filling and a cloud-soft finish. The cake for people who say 'I don't really like cake' — then ask for seconds.",
    includes: [
      "Choice of 6\" or 8\" round",
      "Whipped cream & lemon curd filling",
      "Fresh berries on top (season permitting)",
      "Free inscription up to 30 characters",
      "Chilled transport box",
    ],
    priceFrom: 22000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday", "just because", "baby shower"],
    styles: ["minimalist", "floral"],
    cakeTypes: ["sponge"],
    dietaryNotes: ["Eggless option", "Reduced sugar option"],
    tags: ["light", "citrus", "fresh"],
    options: {
      sizes: [
        { label: '6" — feeds 8–10', servings: 10, price: 0 },
        { label: '8" — feeds 14–16', servings: 16, price: 8000 },
      ],
      tiers: cakeTiers(22000, 52000, 88000),
      flavours: ["Lemon", "Vanilla sponge", "Orange", "Coconut"],
      fillings: ["Lemon curd & cream", "Strawberry & cream", "Custard", "Vanilla mousse"],
      frostings: ["Whipped cream", "Ivory buttercream", "Meringue kiss"],
      toppers: standardCakeExtras,
      dietary: dietaryOptions,
      inscriptionMax: 30,
    },
    motif: "cake",
    reviews: cakeReviews("Lemon Cloud Cake"),
    pairsWith: ["garden-birthday-picnic", "just-because-balloons"],
  },
  {
    slug: "tropical-fruit-fantasy",
    kind: "cake",
    name: "Tropical Fruit Fantasy",
    tagline: "Mango, pineapple and a little sunshine.",
    description:
      "Soft vanilla sponge layered with mango cream and pineapple compote, crowned with a glossy crown of fresh tropical fruit. Feels like a sunny Lagos afternoon on a cake stand.",
    includes: [
      "Choice of 8\" or 10\" round",
      "Mango cream & pineapple compote layers",
      "Fresh fruit crown, glazed to shine",
      "Free inscription up to 30 characters",
      "Fruit sourced fresh the morning of delivery",
    ],
    priceFrom: 32000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["wedding", "birthday", "corporate"],
    styles: ["floral", "luxury"],
    cakeTypes: ["fruit", "sponge"],
    dietaryNotes: ["Nut-free option"],
    tags: ["fresh fruit", "summer", "bright"],
    options: {
      sizes: [
        { label: '8" — feeds 14–16', servings: 16, price: 0 },
        { label: '10" — feeds 22–26', servings: 26, price: 11000 },
        { label: '12" — feeds 34–40', servings: 40, price: 22000 },
      ],
      tiers: cakeTiers(32000, 68000, 105000),
      flavours: ["Vanilla sponge", "Coconut sponge", "Lemon sponge", "Fruit cake (rich)"],
      fillings: ["Mango cream", "Pineapple compote", "Passion fruit curd", "Custard & cream"],
      frostings: ["Whipped cream", "Ivory buttercream", "Coconut flakes finish"],
      toppers: standardCakeExtras,
      dietary: dietaryOptions,
      inscriptionMax: 30,
    },
    motif: "cake",
    reviews: cakeReviews("Tropical Fruit Fantasy"),
    pairsWith: ["baby-shower-dream-arch", "hotel-room-flower-fantasy"],
  },
  {
    slug: "bento-love-box",
    kind: "cake",
    name: "Bento Love Box",
    tagline: "Small box. Big message.",
    description:
      "A little bento cake in a takeaway box with your words piped right on top. Perfect for desk drops, 'just because' Tuesdays and apologies that need frosting.",
    includes: [
      '4" bento cake in a window box',
      "One flavour of your choice",
      "Inscription piped by hand (up to 40 characters)",
      "Candle & mini card",
      "Same-day option when ordered before 12pm",
    ],
    priceFrom: 12000,
    leadTimeDays: 0,
    sameDay: true,
    occasions: ["just because", "birthday", "anniversary", "proposal"],
    styles: ["minimalist"],
    cakeTypes: ["bento", "sponge"],
    dietaryNotes: ["Eggless option"],
    tags: ["same day", "quick gift", "personal message"],
    options: {
      sizes: [
        { label: '4" bento — feeds 2–4', servings: 4, price: 0 },
        { label: 'Bento duo (2 boxes)', servings: 8, price: 9000 },
      ],
      tiers: [
        { label: "Single box", price: 0, includes: ["One flavour", "Hand-piped message"] },
        { label: "Box + mini balloons", price: 4000, includes: ["One flavour", "Message", "Mini balloon bunch"] },
      ],
      flavours: ["Vanilla sponge", "Chocolate fudge", "Red velvet", "Lemon"],
      fillings: ["Buttercream", "Nutella cream", "Strawberry", "Custard"],
      frostings: ["Smooth buttercream", "Piped rosettes", "Naked finish"],
      toppers: [
        { label: "Piped message only", price: 0 },
        { label: "Mini gold candle", price: 500 },
        { label: "Dried flower pick", price: 2000 },
      ],
      dietary: dietaryOptions,
      inscriptionMax: 40,
    },
    motif: "bento",
    trending: true,
    reviews: cakeReviews("Bento Love Box"),
    pairsWith: ["just-because-balloons", "teddy-and-treats-drop"],
  },
  {
    slug: "kids-dino-delight",
    kind: "cake",
    name: "Kids' Dino Delight",
    tagline: "Roars guaranteed.",
    description:
      "A jungle-green chocolate cake with fondant dinosaurs, palm leaves and a chocolate 'rock' pile. Built for little hands and big reactions — sturdy enough for the candle moment.",
    includes: [
      '8" round chocolate cake',
      "Hand-modelled fondant dinosaurs (3)",
      "Chocolate rocks & palm leaves",
      "Free name in fondant letters",
      "Allergy note card for parents",
    ],
    priceFrom: 25000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["birthday"],
    styles: ["kids & cartoon"],
    cakeTypes: ["chocolate"],
    dietaryNotes: ["Nut-free option", "Eggless option"],
    tags: ["kids", "dinosaur", "fondant"],
    options: {
      sizes: [
        { label: '8" — feeds 14–16', servings: 16, price: 0 },
        { label: '10" — feeds 22–26', servings: 26, price: 10000 },
        { label: '12" — feeds 34–40', servings: 40, price: 20000 },
      ],
      tiers: cakeTiers(25000, 58000, 95000),
      flavours: ["Chocolate", "Vanilla sponge", "Red velvet"],
      fillings: ["Chocolate mousse", "Strawberry", "Custard & cream"],
      frostings: ["Green buttercream", "Sky blue buttercream", "White buttercream"],
      toppers: [
        { label: "3 fondant dinos", price: 0 },
        { label: "5 fondant dinos + volcano", price: 5000 },
        { label: "Number candle + sparklers", price: 1500 },
      ],
      dietary: dietaryOptions,
      inscriptionMax: 20,
    },
    motif: "kids",
    reviews: cakeReviews("Kids' Dino Delight", [
      {
        name: "Ngozi U.",
        rating: 5,
    text: "The dinosaurs were so detailed and the cake fed every child at the party. Zero crumbs left.",
        date: "2026-07-30",
      },
    ]),
    pairsWith: ["kids-carnival-party", "confetti-cupcake-box"],
  },
  {
    slug: "three-tier-ivory",
    kind: "cake",
    name: "Three-Tier Ivory Grace",
    tagline: "The aisle, in cake form.",
    description:
      "Three hand-smoothed tiers in ivory buttercream with delicate sugar flowers and a gold leaf whisper. Elegant enough for the reception, quiet enough to let the couple shine.",
    includes: [
      "Three tiers, three flavours of your choice",
      "Sugar flower arrangement (seasonal blooms)",
      "Gold leaf detail & cake topper slot",
      "Delivery & on-site setup in Lagos",
      "Cutting set for two",
    ],
    priceFrom: 120000,
    leadTimeDays: 5,
    sameDay: false,
    occasions: ["wedding", "anniversary"],
    styles: ["luxury", "floral", "minimalist"],
    cakeTypes: ["tiered", "sponge"],
    dietaryNotes: ["Eggless option", "Nut-free option"],
    tags: ["wedding", "tiered", "sugar flowers"],
    options: {
      sizes: [
        { label: '4" + 6" + 8" — serves 50', servings: 50, price: 0 },
        { label: '6" + 8" + 10" — serves 80', servings: 80, price: 45000 },
        { label: '6" + 8" + 10" + 12" — serves 120', servings: 120, price: 95000 },
      ],
      tiers: [
        { label: "Ivory smooth", price: 0, includes: ["Buttercream finish", "Sugar flowers"] },
        { label: "Ivory + gold leaf", price: 15000, includes: ["Buttercream finish", "Gold leaf", "Sugar flowers"] },
        { label: "Textured palette-knife", price: 10000, includes: ["Artisan texture", "Sugar flowers"] },
      ],
      flavours: ["Vanilla bean", "Red velvet", "Lemon", "Chocolate fudge", "Fruit cake (rich)"],
      fillings: ["Strawberry & cream", "Chocolate ganache", "Custard", "Fruit & nut (rich)"],
      frostings: ["Ivory buttercream", "White chocolate", "Meringue finish"],
      toppers: [
        { label: "Fresh flower cascade", price: 0 },
        { label: "Gold acrylic couple topper", price: 8000 },
        { label: "Cascading sugar pearls", price: 6000 },
      ],
      dietary: dietaryOptions,
      inscriptionMax: 40,
    },
    motif: "tiered",
    featured: true,
    reviews: cakeReviews("Three-Tier Ivory Grace", [
      {
        name: "Blessing & Kola",
        rating: 5,
        text: "Setup was flawless and the cake tasted even better the next day. Guests are still talking about it.",
        date: "2026-06-11",
        photo: "/items/three-tier-ivory-2.jpg",
      },
    ]),
    pairsWith: ["floral-birthday-corner", "proposal-under-the-stars"],
  },
  {
    slug: "burnt-basque-cheesecake",
    kind: "cake",
    name: "Burnt Basque Cheesecake",
    tagline: "Caramelised top, cloud centre.",
    description:
      "Deeply bronzed on top, custardy in the middle, barely sweet. The grown-up dessert that disappears first at every dinner table — boxed with a candle for the quiet celebrations.",
    includes: [
      '7" round cheesecake, serves 8–10',
      "Burnt top, creamy centre",
      "Boxed with knife & candle",
      "Keep chilled — care card included",
      "Best enjoyed within 48 hours",
    ],
    priceFrom: 24000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["anniversary", "birthday", "just because", "corporate"],
    styles: ["minimalist", "luxury"],
    cakeTypes: ["cheesecake"],
    dietaryNotes: ["Nut-free option"],
    tags: ["cheesecake", "grown-up", "dinner party"],
    options: {
      sizes: [
        { label: '7" — feeds 8–10', servings: 10, price: 0 },
        { label: '9" — feeds 14–16', servings: 16, price: 9000 },
        { label: "Mini trio box", servings: 6, price: 6000 },
      ],
      tiers: [
        { label: "Classic burnt", price: 0, includes: ["Original recipe"] },
        { label: "Salted caramel swirl", price: 3500, includes: ["Caramel ribbon"] },
        { label: "Berry compote top", price: 4500, includes: ["Seasonal berries"] },
      ],
      flavours: ["Classic vanilla", "Salted caramel", "White chocolate", "Matcha"],
      fillings: ["Plain centre", "Berry ripple", "Caramel ribbon"],
      frostings: ["No frosting — burnt top", "Berry drizzle"],
      toppers: [
        { label: "Cocoa dust stencil", price: 0 },
        { label: "Gold leaf flakes", price: 2500 },
        { label: "Fresh figs & berries", price: 5000 },
      ],
      dietary: dietaryOptions,
      inscriptionMax: 24,
    },
    motif: "cake",
    reviews: cakeReviews("Burnt Basque Cheesecake"),
    pairsWith: ["hotel-room-flower-fantasy", "office-surprise-desk-drop"],
  },
  {
    slug: "confetti-cupcake-box",
    kind: "cake",
    name: "Confetti Cupcake Box",
    tagline: "A party in a box of twelve.",
    description:
      "Twelve funfetti cupcakes with swirled buttercream and rainbow sprinkles — the fastest way to make an office, a classroom or a small flat feel like an event.",
    includes: [
      "Box of 12 cupcakes",
      "Two frosting colours of your choice",
      "Sprinkles + paper toppers",
      "Inscription plaque on the centre cupcake",
      "Same-day option when ordered before 11am",
    ],
    priceFrom: 9500,
    leadTimeDays: 1,
    sameDay: true,
    occasions: ["birthday", "graduation", "corporate", "just because"],
    styles: ["kids & cartoon", "minimalist"],
    cakeTypes: ["cupcakes", "sponge"],
    dietaryNotes: ["Nut-free option", "Eggless option"],
    tags: ["same day", "party box", "shareable"],
    options: {
      sizes: [
        { label: "Box of 6", servings: 6, price: 0 },
        { label: "Box of 12", servings: 12, price: 6500 },
        { label: "Box of 24", servings: 24, price: 14500 },
      ],
      tiers: [
        { label: "Classic swirl", price: 0, includes: ["Buttercream swirl", "Sprinkles"] },
        { label: "Gold drizzle", price: 2500, includes: ["Gold drizzle", "Sprinkles", "Gold toppers"] },
        { label: "Character toppers", price: 3500, includes: ["Printed toppers", "Buttercream swirl"] },
      ],
      flavours: ["Funfetti vanilla", "Chocolate", "Red velvet", "Lemon"],
      fillings: ["Buttercream core", "Nutella core", "Strawberry core"],
      frostings: ["Vanilla buttercream", "Chocolate buttercream", "Blush buttercream"],
      toppers: [
        { label: "Sprinkles only", price: 0 },
        { label: "Number candle set", price: 1000 },
        { label: "Gold toppers", price: 2000 },
      ],
      dietary: dietaryOptions,
      inscriptionMax: 24,
    },
    motif: "cupcakes",
    trending: true,
    reviews: cakeReviews("Confetti Cupcake Box"),
    pairsWith: ["office-surprise-desk-drop", "kids-carnival-party"],
  },

  /* ───────────────────────── DECOR ───────────────────────── */

  {
    slug: "balloon-glow-backdrop",
    kind: "decor",
    name: "Balloon Glow Backdrop",
    tagline: "Organic garlands, warm lights, instant wow.",
    description:
      "An organic balloon garland in blush, cream and gold wrapping a clean backdrop panel, finished with warm fairy lights. Our most-booked setup — it turns any wall into a celebration.",
    includes: [
      "Organic balloon garland (150+ balloons)",
      "Backdrop panel, 6ft × 6ft",
      "Warm fairy lights & gold confetti balloons",
      "Floor balloon cluster & rug styling",
      "Teardown after the event",
    ],
    priceFrom: 45000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday", "anniversary", "graduation"],
    styles: ["balloon garden", "luxury"],
    tags: ["balloons", "backdrop", "most booked"],
    options: {
      tiers: [
        {
          label: "Basic",
          price: 0,
          includes: ["80-balloon garland", "4ft backdrop", "Floor cluster", "Teardown"],
        },
        {
          label: "Premium",
          price: 25000,
          includes: ["150-balloon garland", "6ft backdrop", "Fairy lights", "Rug & side table styling", "Teardown"],
        },
        {
          label: "Luxury",
          price: 60000,
          includes: ["250-balloon garland with foil accents", "8ft backdrop", "LED lights", "Full corner styling", "Fresh flower accents", "Teardown"],
        },
      ],
      addons: [
        { label: "LED marquee letters (name)", price: 20000 },
        { label: "Fresh flower upgrade", price: 15000 },
        { label: "Photo printout strand", price: 5000 },
        { label: "Extra hour of setup access", price: 8000 },
      ],
      venueTypes: ["Home", "Hotel", "Hall", "Outdoor"],
      setupTime: "2–3 hours",
    },
    motif: "backdrop",
    featured: true,
    trending: true,
    reviews: [
      {
        name: "Amaka E.",
        rating: 5,
        text: "They came early, set up quietly, and my husband walked into a whole other world. Worth every naira.",
        date: "2026-10-18",
        photo: "/items/balloon-glow-backdrop-2.jpg",
      },
      { name: "Segun B.", rating: 5, text: "Premium tier is the sweet spot. Photos came out gorgeous.", date: "2026-09-05" },
    ],
    pairsWith: ["velvet-blush-cake", "birthday-bliss-hamper"],
  },
  {
    slug: "floral-birthday-corner",
    kind: "decor",
    name: "Floral Birthday Corner",
    tagline: "Fresh blooms where she'll stand.",
    description:
      "A flower-forward corner: a blush panel dressed with fresh and premium silk blooms, a styled cake table and petals underfoot. Made for the birthday girl who deserves a moment.",
    includes: [
      "6ft floral backdrop panel",
      "Fresh & premium silk flower arrangement",
      "Styled cake table with linen",
      "Petals, candles & table props",
      "Setup and teardown",
    ],
    priceFrom: 65000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday", "anniversary", "baby shower"],
    styles: ["floral", "luxury"],
    tags: ["flowers", "photo corner", "cake table"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["4ft floral panel", "Cake table", "Candles & props", "Teardown"] },
        { label: "Premium", price: 30000, includes: ["6ft floral panel", "Fresh flowers", "Cake table with linen", "Petal floor styling", "Teardown"] },
        { label: "Luxury", price: 75000, includes: ["8ft floral installation", "Fresh premium blooms", "Full corner styling", "LED sign", "Champagne table", "Teardown"] },
      ],
      addons: [
        { label: "LED marquee letters", price: 20000 },
        { label: "Additional fresh bouquet", price: 12000 },
        { label: "Balloon accents", price: 8000 },
        { label: "Guest book & pen styling", price: 4000 },
      ],
      venueTypes: ["Home", "Hotel", "Hall", "Outdoor"],
      setupTime: "3 hours",
    },
    motif: "flowers",
    featured: true,
    reviews: [
      { name: "Rachel A.", rating: 5, text: "The flowers smelled incredible and the setup matched the inspo photo exactly.", date: "2026-08-12" },
      { name: "Ifeoma N.", rating: 5, text: "Premium tier. My mum thought we hired a whole event company.", date: "2026-09-27" },
    ],
    pairsWith: ["velvet-blush-cake", "anniversary-rose-and-cake"],
  },
  {
    slug: "proposal-under-the-stars",
    kind: "decor",
    name: "Proposal Under the Stars",
    tagline: "She says yes. We set the scene.",
    description:
      "A private setup with a rose-petal aisle, a canopy of fairy lights, floating lanterns and a ring box waiting at the end. We coordinate with you down to the minute — including the getaway.",
    includes: [
      "Rose petal aisle & heart layout",
      "Fairy-light canopy (indoor or outdoor)",
      "Champagne table with two glasses",
      "Ring box & banner lettering of your choice",
      "Discreet setup crew & teardown",
    ],
    priceFrom: 120000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["proposal"],
    styles: ["luxury", "floral"],
    tags: ["proposal", "romantic", "canopy"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Petal heart", "Fairy light backdrop", "Ring box", "Banner", "Teardown"] },
        { label: "Premium", price: 45000, includes: ["Petal aisle", "Light canopy", "Champagne table", "Banner & polaroid strand", "Photographer coordination", "Teardown"] },
        { label: "Luxury", price: 110000, includes: ["Full canopy installation", "Fresh flower petals", "Champagne & charcuterie", "Hidden photographer (1hr)", "Car decoration", "Teardown"] },
      ],
      addons: [
        { label: "Hidden photographer (1hr)", price: 35000 },
        { label: "String quartet / guitarist hour", price: 40000 },
        { label: "Confetti moment", price: 7000 },
        { label: "Post-proposal cake delivery", price: 0 },
      ],
      venueTypes: ["Home", "Hotel", "Hall", "Outdoor"],
      setupTime: "3–4 hours",
    },
    motif: "proposal",
    featured: true,
    reviews: [
      { name: "David O.", rating: 5, text: "I only had one chance at this. Abby's team handled the timing perfectly — she had no idea.", date: "2026-07-19", photo: "/items/proposal-under-the-stars-2.jpg" },
    ],
    pairsWith: ["proposal-ring-reveal", "bento-love-box"],
  },
  {
    slug: "kids-carnival-party",
    kind: "decor",
    name: "Kids' Carnival Corner",
    tagline: "Balloons, banners, zero stress.",
    description:
      "A bright balloon arch, cartoon banner, treat table and a play zone mat — everything a children's party needs, packed in, set up and cleaned up before you can count the candles.",
    includes: [
      "Balloon arch in party colours",
      "Character banner & cake table",
      "Treat table styling with props",
      "Play mat & floor cushions",
      "Setup & full teardown",
    ],
    priceFrom: 55000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday"],
    styles: ["kids & cartoon", "balloon garden"],
    tags: ["kids", "arch", "party"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Balloon arch", "Banner", "Cake table", "Teardown"] },
        { label: "Premium", price: 25000, includes: ["Balloon arch + column", "Banner", "Treat table", "Play mat", "Teardown"] },
        { label: "Luxury", price: 55000, includes: ["Full balloon installation", "Character props", "Treat & gift table", "Play zone", "Mini entertainer coordination", "Teardown"] },
      ],
      addons: [
        { label: "Character cutout standee", price: 9000 },
        { label: "Balloon drop moment", price: 12000 },
        { label: "Goodie bag table styling", price: 6000 },
        { label: "Face painter (2hrs)", price: 25000 },
      ],
      venueTypes: ["Home", "Hall", "Outdoor"],
      setupTime: "2–3 hours",
    },
    motif: "kids",
    reviews: [
      { name: "Chiamaka M.", rating: 5, text: "The kids refused to leave the play zone. Setup was done before the guests arrived.", date: "2026-09-16" },
    ],
    pairsWith: ["kids-dino-delight", "confetti-cupcake-box"],
  },
  {
    slug: "hotel-room-flower-fantasy",
    kind: "decor",
    name: "Hotel Room Flower Fantasy",
    tagline: "Walk into petals, not paperwork.",
    description:
      "We sneak into the hotel room while she's at dinner and transform it: petal paths, a flower wall, balloons behind the bed and a cake waiting on the table. Check-in has never been this good.",
    includes: [
      "Petal path & bed heart",
      "Flower wall or headboard arrangement",
      "Balloon cluster behind bed",
      "Cake & card on the table",
      "Discreet setup while guest is out",
      "Teardown the next morning (optional)",
    ],
    priceFrom: 85000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["anniversary", "push gift", "birthday", "proposal"],
    styles: ["luxury", "floral"],
    tags: ["hotel", "surprise", "petals"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Petal path", "Balloon cluster", "Card setup", "Teardown"] },
        { label: "Premium", price: 35000, includes: ["Petal path & bed heart", "Flower headboard", "Balloons", "Cake table styling", "Teardown"] },
        { label: "Luxury", price: 80000, includes: ["Full flower wall", "Petal bath styling", "Premium balloons", "Cake + champagne", "Rose bouquet", "Teardown"] },
      ],
      addons: [
        { label: "Champagne & glasses", price: 15000 },
        { label: "Fresh rose bouquet", price: 12000 },
        { label: "Cake upgrade (bento → 8\")", price: 16000 },
        { label: "Late checkout coordination", price: 5000 },
      ],
      venueTypes: ["Hotel"],
      setupTime: "90 minutes",
    },
    motif: "flowers",
    reviews: [
      { name: "Uche & Ada", rating: 5, text: "Came back from dinner to what looked like a movie set. The room smelled like a garden.", date: "2026-08-30" },
    ],
    pairsWith: ["burnt-basque-cheesecake", "push-gift-mama-hamper"],
  },
  {
    slug: "garden-birthday-picnic",
    kind: "decor",
    name: "Garden Birthday Picnic",
    tagline: "Blankets, low tables, golden hour.",
    description:
      "A boho picnic setup for two or ten: woven rugs, low tables, floor cushions, florals and a grazing spread. We arrive early, style the spot, and leave you to the compliments.",
    includes: [
      "Woven rugs, cushions & low tables",
      "Floral centrepieces & candles",
      "Tableware for up to 6 guests",
      "Picnic hamper styling",
      "Setup & teardown",
    ],
    priceFrom: 70000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["birthday", "anniversary", "just because"],
    styles: ["rustic", "floral"],
    tags: ["picnic", "outdoor", "boho"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Rugs & cushions", "Low table", "Candles", "Teardown"] },
        { label: "Premium", price: 30000, includes: ["Full seating for 6", "Florals", "Tableware", "Grazing board styling", "Teardown"] },
        { label: "Luxury", price: 70000, includes: ["Seating for 10", "Floral arch accent", "Grazing + dessert table", "Champagne styling", "Server for 2hrs", "Teardown"] },
      ],
      addons: [
        { label: "Grazing board (feeds 6)", price: 25000 },
        { label: "Fresh flower arch", price: 30000 },
        { label: "Bluetooth speaker & playlist", price: 3000 },
        { label: "Photographer (1hr)", price: 35000 },
      ],
      venueTypes: ["Home", "Outdoor"],
      setupTime: "2 hours",
    },
    motif: "flowers",
    reviews: [
      { name: "Tolu S.", rating: 5, text: "Golden hour hit differently at this setup. Every single person asked who did it.", date: "2026-06-22" },
    ],
    pairsWith: ["lemon-cloud-cake", "just-because-balloons"],
  },
  {
    slug: "baby-shower-dream-arch",
    kind: "decor",
    name: "Baby Shower Dream Arch",
    tagline: "Soft pinks, tiny shoes, big wishes.",
    description:
      "A dreamy arch of balloons and blooms in neutral or pastel tones, a wishes wall for guests, and a styled gift table. Everything mum-to-be needs for her softest day.",
    includes: [
      "Balloon & floral arch (6ft)",
      "Wishes wall with cards & pens",
      "Gift table styling",
      "Guest seating accents",
      "Setup & teardown",
    ],
    priceFrom: 60000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["baby shower"],
    styles: ["floral", "balloon garden", "minimalist"],
    tags: ["baby shower", "arch", "wishes wall"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Balloon arch", "Wishes wall", "Gift table", "Teardown"] },
        { label: "Premium", price: 28000, includes: ["Balloon + floral arch", "Wishes wall", "Styled gift table", "Cake table", "Teardown"] },
        { label: "Luxury", price: 65000, includes: ["Full arch installation", "Fresh flowers", "Seating styling", "Grazing table", "Guest book", "Teardown"] },
      ],
      addons: [
        { label: "Fresh flower upgrade", price: 15000 },
        { label: "Custom name banner", price: 7000 },
        { label: "Photo printout strand", price: 5000 },
        { label: "Mom-to-be flower crown", price: 8000 },
      ],
      venueTypes: ["Home", "Hotel", "Hall", "Outdoor"],
      setupTime: "2–3 hours",
    },
    motif: "balloons",
    reviews: [
      { name: "Zainab K.", rating: 5, text: "The colour palette was so tasteful and the wishes wall made everyone cry. In a good way.", date: "2026-05-14" },
    ],
    pairsWith: ["tropical-fruit-fantasy", "birthday-bliss-hamper"],
  },
  {
    slug: "office-surprise-desk-drop",
    kind: "decor",
    name: "Office Surprise Desk Drop",
    tagline: "His desk, but make it a celebration.",
    description:
      "We arrive before he does and turn a plain desk into a balloon-and-bloom moment with a cake box waiting. Colleagues will talk about it for weeks — in the best way.",
    includes: [
      "Desk balloon cluster (12–15 balloons)",
      "Mini backdrop or banner",
      "Cake box & card placement",
      "Photo printout strand option",
      "Setup before 8am, teardown after 6pm",
    ],
    priceFrom: 35000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday", "graduation", "corporate", "just because"],
    styles: ["balloon garden", "minimalist"],
    tags: ["office", "morning surprise", "desk"],
    options: {
      tiers: [
        { label: "Basic", price: 0, includes: ["Balloon cluster", "Banner", "Card placement", "Teardown"] },
        { label: "Premium", price: 15000, includes: ["Balloon cluster", "Banner", "Photo strand", "Cake box styling", "Teardown"] },
        { label: "Luxury", price: 35000, includes: ["Full desk installation", "Flower vase", "Photo strand", "Cake + treats box", "Colleague treat tray", "Teardown"] },
      ],
      addons: [
        { label: "Treat tray for the team", price: 12000 },
        { label: "Fresh flower vase", price: 9000 },
        { label: "Confetti cannon moment", price: 5000 },
        { label: "Add a bento cake", price: 13000 },
      ],
      venueTypes: ["Home", "Hall"],
      setupTime: "45 minutes",
    },
    motif: "backdrop",
    reviews: [
      { name: "Femi R.", rating: 5, text: "They were in and out before the cleaners arrived. The whole office was jealous.", date: "2026-10-01" },
    ],
    pairsWith: ["bento-love-box", "confetti-cupcake-box"],
  },

  /* ───────────────────── SURPRISE PACKAGES ───────────────────── */

  {
    slug: "birthday-bliss-hamper",
    kind: "surprise",
    name: "Birthday Bliss Hamper",
    tagline: "Cake, balloons, treats — the full birthday in a box.",
    description:
      "Our signature birthday drop: a cake, a balloon bunch, a bear, a personalised card and a treat hamper, timed to land the moment the birthday person walks in. You just pick the address.",
    includes: [
      "6\" cake (flavour of your choice)",
      "Balloon bunch (5 balloons)",
      "Soft teddy bear",
      "Personalised card with your message",
      "Treat hamper (cookies, chocolates, juice)",
      "Timed delivery with reveal option",
    ],
    priceFrom: 55000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["birthday"],
    styles: ["luxury", "balloon garden"],
    tags: ["hamper", "birthday", "delivery"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["6\" cake", "5 balloons", "Card", "Treat box"] },
        { label: "Deluxe", price: 18000, includes: ["6\" cake", "Balloon bunch", "Teddy", "Card", "Treat hamper"] },
        { label: "Showstopper", price: 42000, includes: ["8\" cake", "Balloon bunch + foil number", "Teddy", "Card", "Premium hamper", "Flowers"] },
      ],
      contents: [
        { label: "Cake", price: 0, default: true },
        { label: "Balloons", price: 0, default: true },
        { label: "Teddy bear", price: 8000, default: false },
        { label: "Fresh flowers", price: 12000, default: false },
        { label: "Treat hamper", price: 10000, default: true },
        { label: "Photo frame with your picture", price: 7000, default: false },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Champagne", price: 18000, default: false },
      ],
      addons: [
        { label: "Delivery-with-reveal (rider times the surprise)", price: 5000 },
        { label: "Extra balloon bunch", price: 6000 },
        { label: "Upgrade to 8\" cake", price: 16000 },
      ],
      revealNote: "Our rider waits for your signal, then delivers with the reveal timed to the moment.",
    },
    motif: "hamper",
    featured: true,
    trending: true,
    reviews: [
      { name: "Kemi B.", rating: 5, text: "Everything arrived on time and the hamper was packed beautifully. She called me crying.", date: "2026-09-20", photo: "/items/birthday-bliss-hamper-2.jpg" },
      { name: "Ahmed S.", rating: 5, text: "The reveal timing was perfect — she walked in right as the rider knocked.", date: "2026-10-06" },
    ],
    pairsWith: ["balloon-glow-backdrop", "bento-love-box"],
  },
  {
    slug: "anniversary-rose-and-cake",
    kind: "surprise",
    name: "Anniversary Rose & Cake",
    tagline: "Roses, cake, and a note she'll keep.",
    description:
      "A dozen roses, a small celebration cake and a handwritten-style card with your words — delivered to her door or waiting at dinner. Romance, handled.",
    includes: [
      "A dozen roses (red, blush or white)",
      "6\" celebration cake",
      "Personalised card with your message",
      "Candle set",
      "Timed delivery",
    ],
    priceFrom: 48000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["anniversary", "just because"],
    styles: ["floral", "luxury"],
    tags: ["roses", "romantic", "cake"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["12 roses", "6\" cake", "Card"] },
        { label: "Deluxe", price: 15000, includes: ["18 roses", "6\" cake", "Card", "Chocolates", "Candles"] },
        { label: "Showstopper", price: 38000, includes: ["24 roses + vase", "8\" cake", "Card", "Champagne", "Teddy"] },
      ],
      contents: [
        { label: "Roses", price: 0, default: true },
        { label: "Cake", price: 0, default: true },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Champagne", price: 18000, default: false },
        { label: "Chocolates", price: 6000, default: false },
        { label: "Teddy bear", price: 8000, default: false },
        { label: "Photo frame with your picture", price: 7000, default: false },
        { label: "Balloons", price: 6000, default: false },
      ],
      addons: [
        { label: "Delivery-with-reveal", price: 5000 },
        { label: "Extra rose bunch", price: 9000 },
        { label: "Upgrade to 8\" cake", price: 16000 },
      ],
      revealNote: "Tell us when she leaves the house — our rider moves fast.",
    },
    motif: "flowers",
    trending: true,
    reviews: [
      { name: "Obi & Lolo", rating: 5, text: "Ten years married and she still gasped. The card was the best part.", date: "2026-08-08" },
    ],
    pairsWith: ["hotel-room-flower-fantasy", "burnt-basque-cheesecake"],
  },
  {
    slug: "proposal-ring-reveal",
    kind: "surprise",
    name: "Proposal Ring Reveal",
    tagline: "The box, the balloons, the moment.",
    description:
      "A ring box styled inside a balloon-and-flower display, with your message on a banner — either delivered to her or set up at the venue while she's distracted. Deep breath. You've got this.",
    includes: [
      "Ring box display with velvet tray",
      "Balloon & flower arrangement",
      "Personalised banner with your words",
      "Card for the big question",
      "Timed delivery or on-site setup",
    ],
    priceFrom: 95000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["proposal"],
    styles: ["luxury", "floral"],
    tags: ["proposal", "ring", "banner"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["Ring box display", "Balloon bunch", "Banner", "Card"] },
        { label: "Deluxe", price: 30000, includes: ["Ring box display", "Balloon installation", "Flower arrangement", "Banner", "Card", "Reveal timing"] },
        { label: "Showstopper", price: 75000, includes: ["Full display setup", "Petal aisle", "Flower installation", "Light canopy", "Banner", "Hidden photographer coordination"] },
      ],
      contents: [
        { label: "Ring box display", price: 0, default: true },
        { label: "Balloons", price: 0, default: true },
        { label: "Fresh flowers", price: 15000, default: false },
        { label: "Personalised banner", price: 8000, default: true },
        { label: "Photo frame strand", price: 6000, default: false },
        { label: "Champagne", price: 18000, default: false },
        { label: "Cake for after", price: 14000, default: false },
        { label: "Personalised card", price: 2000, default: true },
      ],
      addons: [
        { label: "Delivery-with-reveal", price: 5000 },
        { label: "Hidden photographer (1hr)", price: 35000 },
        { label: "Petal path setup", price: 12000 },
      ],
      revealNote: "We plan the timing down to the minute — you just bring the question.",
    },
    motif: "proposal",
    featured: true,
    reviews: [
      { name: "Yusuf A.", rating: 5, text: "She said yes before I even finished the sentence. The setup made me look like a genius.", date: "2026-07-11", photo: "/items/proposal-ring-reveal-2.jpg" },
    ],
    pairsWith: ["proposal-under-the-stars", "anniversary-rose-and-cake"],
  },
  {
    slug: "push-gift-mama-hamper",
    kind: "surprise",
    name: "Push Gift Mama Hamper",
    tagline: "For the woman who did the most.",
    description:
      "A soft, spoil-her hamper for new mums: a congratulate cake, florals, a cosy teddy, and little luxuries she'd never buy herself. Delivered to the hospital or home — you choose.",
    includes: [
      "Celebration cake (6\" or bento)",
      "Fresh flower mini bunch",
      "Soft teddy bear",
      "Self-care treats (lip balm, tea, chocolate)",
      "Personalised 'welcome baby' card",
      "Timed hospital or home delivery",
    ],
    priceFrom: 60000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["push gift"],
    styles: ["floral", "luxury"],
    tags: ["push gift", "new mum", "hamper"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["Bento cake", "Flower mini bunch", "Card", "Tea & chocolate"] },
        { label: "Deluxe", price: 20000, includes: ["6\" cake", "Fresh flowers", "Teddy", "Self-care set", "Card"] },
        { label: "Showstopper", price: 48000, includes: ["8\" cake", "Premium flowers", "Teddy", "Luxury self-care set", "Champagne (for dad!)", "Card", "Photo frame"] },
      ],
      contents: [
        { label: "Cake", price: 0, default: true },
        { label: "Fresh flowers", price: 12000, default: true },
        { label: "Teddy bear", price: 8000, default: true },
        { label: "Self-care treats", price: 9000, default: true },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Champagne", price: 18000, default: false },
        { label: "Photo frame with your picture", price: 7000, default: false },
        { label: "Balloons", price: 6000, default: false },
      ],
      addons: [
        { label: "Hospital delivery-with-reveal", price: 5000 },
        { label: "Upgrade to 8\" cake", price: 16000 },
        { label: "Extra flower bunch", price: 9000 },
      ],
      revealNote: "We coordinate with the ward desk so the surprise lands at visiting hours.",
    },
    motif: "gift",
    reviews: [
      { name: "Dr. Amara C.", rating: 5, text: "Arrived at the hospital exactly when promised. The self-care box was so thoughtful.", date: "2026-06-03" },
    ],
    pairsWith: ["hotel-room-flower-fantasy", "tropical-fruit-fantasy"],
  },
  {
    slug: "just-because-balloons",
    kind: "surprise",
    name: "Just Because Balloons",
    tagline: "No reason needed. That's the reason.",
    description:
      "A helium balloon bunch, a mini treat box and a card with your note — the smallest order we take and the one people say made the whole week. Same-day when you order before noon.",
    includes: [
      "Helium balloon bunch (5 balloons)",
      "Mini treat box (cookies & chocolate)",
      "Card with your message",
      "Same-day delivery available",
      "Rider photo confirmation after drop",
    ],
    priceFrom: 25000,
    leadTimeDays: 0,
    sameDay: true,
    occasions: ["just because", "birthday", "anniversary"],
    styles: ["balloon garden", "minimalist"],
    tags: ["same day", "quick", "balloons"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["5 balloons", "Treat box", "Card"] },
        { label: "Deluxe", price: 10000, includes: ["8 balloons + foil heart", "Treat box", "Card", "Mini bear"] },
        { label: "Showstopper", price: 25000, includes: ["Balloon tower", "Premium treats", "Card", "Teddy", "Bento cake"] },
      ],
      contents: [
        { label: "Balloons", price: 0, default: true },
        { label: "Treat box", price: 0, default: true },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Mini bear", price: 5000, default: false },
        { label: "Bento cake", price: 13000, default: false },
        { label: "Fresh flowers", price: 12000, default: false },
        { label: "Chocolates", price: 6000, default: false },
        { label: "Photo frame", price: 7000, default: false },
      ],
      addons: [
        { label: "Delivery-with-reveal", price: 5000 },
        { label: "Extra balloons", price: 4000 },
        { label: "Rider photo + call to recipient", price: 0 },
      ],
      revealNote: "Order before 12pm and it lands today — rider confirms the drop with a photo.",
    },
    motif: "balloons",
    trending: true,
    reviews: [
      { name: "Sade P.", rating: 5, text: "Ordered at 10am, delivered by 2pm. Her status update made my day.", date: "2026-10-12" },
      { name: "Kene N.", rating: 4, text: "Simple but so well packed. Card handwriting was lovely.", date: "2026-09-29" },
    ],
    pairsWith: ["bento-love-box", "garden-birthday-picnic"],
  },
  {
    slug: "graduation-glory-hamper",
    kind: "surprise",
    name: "Graduation Glory Hamper",
    tagline: "They did the hard part. You do the sweet part.",
    description:
      "A congratulatory drop with a cake, balloons, a treat hamper and a card that brags about them properly. Campus gate, office or home — we'll find them.",
    includes: [
      "6\" congratulations cake",
      "Graduation balloon bunch",
      "Treat hamper with snacks & juice",
      "Personalised proud-of-you card",
      "Timed delivery to campus, office or home",
    ],
    priceFrom: 42000,
    leadTimeDays: 2,
    sameDay: false,
    occasions: ["graduation", "birthday"],
    styles: ["balloon garden", "luxury"],
    tags: ["graduation", "hamper", "proud"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["6\" cake", "4 balloons", "Card", "Snack box"] },
        { label: "Deluxe", price: 15000, includes: ["6\" cake", "Balloon bunch", "Card", "Treat hamper"] },
        { label: "Showstopper", price: 35000, includes: ["8\" cake", "Balloon tower", "Card", "Premium hamper", "Teddy"] },
      ],
      contents: [
        { label: "Cake", price: 0, default: true },
        { label: "Balloons", price: 0, default: true },
        { label: "Treat hamper", price: 10000, default: true },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Teddy bear", price: 8000, default: false },
        { label: "Fresh flowers", price: 12000, default: false },
        { label: "Photo frame", price: 7000, default: false },
        { label: "Chocolates", price: 6000, default: false },
      ],
      addons: [
        { label: "Delivery-with-reveal", price: 5000 },
        { label: "Upgrade to 8\" cake", price: 16000 },
        { label: "Campus gate meetup delivery", price: 3000 },
      ],
      revealNote: "Send us the ceremony time — we time the drop for right after.",
    },
    motif: "gift",
    reviews: [
      { name: "Bola & Femi", rating: 5, text: "Met him right at the gate. The card made his whole squad emotional.", date: "2026-07-25" },
    ],
    pairsWith: ["confetti-cupcake-box", "office-surprise-desk-drop"],
  },
  {
    slug: "teddy-and-treats-drop",
    kind: "surprise",
    name: "Teddy & Treats Drop",
    tagline: "Cuddly, chocolatey, impossible to resist.",
    description:
      "A plush teddy with a box of treats and a note from you — the perfect 'thinking of you' for someone far away or a soft apology that needs frosting alongside it.",
    includes: [
      "Plush teddy bear (12\")",
      "Box of assorted treats",
      "Personalised card",
      "Balloon (foil or latex)",
      "Timed delivery",
    ],
    priceFrom: 30000,
    leadTimeDays: 1,
    sameDay: false,
    occasions: ["just because", "birthday", "anniversary"],
    styles: ["minimalist", "balloon garden"],
    tags: ["teddy", "treats", "soft"],
    options: {
      bases: [
        { label: "Classic", price: 0, includes: ["Teddy", "Treat box", "Card"] },
        { label: "Deluxe", price: 10000, includes: ["Teddy", "Treat box", "Card", "Balloons", "Bento cake"] },
        { label: "Showstopper", price: 24000, includes: ["Large teddy", "Premium treats", "Card", "Balloon bunch", "6\" cake"] },
      ],
      contents: [
        { label: "Teddy bear", price: 0, default: true },
        { label: "Treat box", price: 0, default: true },
        { label: "Personalised card", price: 2000, default: true },
        { label: "Balloons", price: 6000, default: false },
        { label: "Bento cake", price: 13000, default: false },
        { label: "Fresh flowers", price: 12000, default: false },
        { label: "Chocolates", price: 6000, default: false },
        { label: "Photo frame", price: 7000, default: false },
      ],
      addons: [
        { label: "Delivery-with-reveal", price: 5000 },
        { label: "Add a 6\" cake", price: 26000 },
        { label: "Extra treat box", price: 6000 },
      ],
      revealNote: "We'll call when we're two streets away so the timing is yours.",
    },
    motif: "teddy",
    reviews: [
      { name: "Iyanu O.", rating: 5, text: "Sent to my sister in Yaba while I'm abroad. She said it felt like a hug from home.", date: "2026-09-08" },
    ],
    pairsWith: ["bento-love-box", "just-because-balloons"],
  },
  {
    slug: "corporate-thank-you-hampers",
    kind: "surprise",
    name: "Corporate Thank-You Hampers",
    tagline: "Client gifts that actually get remembered.",
    description:
      "Branded thank-you hampers for clients, staff and partners — treats, a handwritten card and your logo on the ribbon. From 10 boxes, delivered across Lagos in one sweep.",
    includes: [
      "Curated treat hamper (min. 10 boxes)",
      "Custom ribbon with your brand colours",
      "Printed cards with your message",
      "Volume pricing from 10 boxes",
      "Single-sweep delivery across Lagos",
    ],
    priceFrom: 75000,
    leadTimeDays: 3,
    sameDay: false,
    occasions: ["corporate", "graduation"],
    styles: ["luxury", "minimalist"],
    tags: ["corporate", "bulk", "client gifts"],
    options: {
      bases: [
        { label: "Classic (10 boxes)", price: 0, includes: ["10 treat boxes", "Custom ribbon", "Printed cards"] },
        { label: "Deluxe (20 boxes)", price: 65000, includes: ["20 boxes", "Custom ribbon", "Cards", "Volume discount"] },
        { label: "Showstopper (50 boxes)", price: 150000, includes: ["50 boxes", "Branded packaging", "Cards", "Best unit price", "Dedicated coordinator"] },
      ],
      contents: [
        { label: "Treat box", price: 0, default: true },
        { label: "Printed card", price: 2000, default: true },
        { label: "Custom ribbon", price: 3000, default: true },
        { label: "Mini cake per box", price: 9000, default: false },
        { label: "Fresh flower sprig", price: 4000, default: false },
        { label: "Branded notebook", price: 6000, default: false },
        { label: "Fruit & nut pack", price: 5000, default: false },
        { label: "Chocolate box", price: 6000, default: false },
      ],
      addons: [
        { label: "Split delivery (2 addresses)", price: 8000 },
        { label: "Rush production", price: 15000 },
        { label: "Setup of display at venue", price: 20000 },
      ],
      revealNote: "One coordinator, one delivery window, zero stress for your team.",
    },
    motif: "hamper",
    reviews: [
      { name: "Lara D., Ops Lead", rating: 5, text: "50 boxes, one invoice, every client thanked on the same day. Seamless.", date: "2026-04-19" },
    ],
    pairsWith: ["office-surprise-desk-drop", "burnt-basque-cheesecake"],
  },
];

export const itemBySlug = (slug: string): CatalogueItem | undefined =>
  items.find((i) => i.slug === slug);
