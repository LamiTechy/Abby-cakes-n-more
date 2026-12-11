/** Business rules: capacity, lead times, zones, fees, policies. */

export const BUSINESS = {
  name: "Abby Cakes & More",
  phone: "+234 800 000 0000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000",
  instagram: "@abbycakes.ng",
  tiktok: "@abbycakes.ng",
  email: "hello@abbycakes.ng",
  studio: "12 Admiralty Way, Lekki Phase 1, Lagos",
  hours: [
    { days: "Mon – Fri", time: "9am – 7pm" },
    { days: "Saturday", time: "10am – 6pm" },
    { days: "Sunday", time: "By appointment" },
  ],
  /** Default orders we can take per day (admin can override per date). */
  defaultDailyCapacity: 6,
  /** Deposit percentage to confirm an order. */
  depositPercent: 50,
  /** Minimum lead time (days) enforced at checkout by item kind. */
  minLeadDays: { cake: 2, decor: 2, surprise: 1 } as Record<string, number>,
  /** Tiered/wedding cakes need longer — enforced per item via leadTimeDays. */
  sameDayCutoffHour: 12, // orders before 12pm can go same day when item.sameDay
} as const;

export type Zone = { id: string; name: string; fee: number; areas: string[] };

export const ZONES: Zone[] = [
  { id: "island", name: "Island (Ikoyi, Victoria Island, Lekki Phase 1)", fee: 5000, areas: ["Ikoyi", "Victoria Island", "Lekki Phase 1", "Oniru"] },
  { id: "mainland-lagos", name: "Lagos Mainland (Yaba, Surulere, Ikeja)", fee: 7000, areas: ["Yaba", "Surulere", "Ikeja", "Maryland", "Gbagada", "Anthony"] },
  { id: "graffage", name: "Grassland & Environs (Ajah, Sangotedo, Ibeju)", fee: 9000, areas: ["Ajah", "Sangotedo", "Abraham Adesanya", "Ibeju-Lekki"] },
  { id: "ekpe", name: "Ekpe & Beyond (Magodo, Festac, Okota)", fee: 8000, areas: ["Magodo", "Festac", "Okota", "Ojota", "Ketu"] },
];

export function zoneFee(zoneId: string | undefined): number {
  if (!zoneId) return 0;
  return ZONES.find((z) => z.id === zoneId)?.fee ?? 0;
}

export function zoneByArea(area: string): Zone | undefined {
  const a = area.trim().toLowerCase();
  return ZONES.find((z) => z.areas.some((x) => x.toLowerCase() === a || a.includes(x.toLowerCase())));
}

export const POLICIES = [
  {
    title: "Lead times",
    body: "Cakes need at least 2 days (3+ for tiered or fondant work), decor setups 2 days, surprise packages 1–3 days. Same-day is available on selected items until 12pm.",
  },
  {
    title: "Deposits",
    body: "50% deposit confirms your date. The balance is due before delivery or setup. Full payment is welcome too — whichever keeps it easy.",
  },
  {
    title: "Cancellations & refunds",
    body: "Full refund if you cancel 72 hours before your date. Inside 72 hours the deposit covers ingredients and reserved capacity. Reschedules are free once, subject to availability.",
  },
  {
    title: "Delivery & setup",
    body: "Delivery fees depend on your area (₦5,000–₦9,000 within Lagos). Decor setups include teardown. Cakes travel in dowelled, boxed setups with a care card.",
  },
  {
    title: "Capacity",
    body: "We take a limited number of orders a day so every one gets studio attention. Your date is only locked when the deposit clears.",
  },
] as const;

export const FAQS = [
  {
    q: "Do you cater for allergies?",
    a: "Yes — eggless, nut-free and reduced-sugar options are available on most cakes. Tell us in the order notes and we'll flag ingredients on the care card.",
  },
  {
    q: "How many servings do I need?",
    a: "A rough guide: 6\" feeds 8–10, 8\" feeds 14–16, 10\" feeds 22–26. Nigerian parties run generous — when in doubt, size up. Our size picker shows servings live.",
  },
  {
    q: "How should the cake be stored?",
    a: "Keep it boxed, in a cool spot away from direct sun. Buttercream cakes are happiest at room temperature for up to 2 days; cream cheese and fruit-filled cakes go in the fridge and come out 30 minutes before serving.",
  },
  {
    q: "How do you transport the cake?",
    a: "In a non-slip box with dowels for tiers, in an air-conditioned car. We deliver setup-side where possible so it never travels on a lap or a bike.",
  },
  {
    q: "How long does decor setup take?",
    a: "Most setups take 2–3 hours. We arrive early, work quietly, and tear down after the event (or the next morning for hotel rooms).",
  },
  {
    q: "What access do you need at the venue?",
    a: "A power point for lights (if used), a table for cake delivery, and ideally a contact who can let us in. For hotels we coordinate with the front desk so the surprise stays a surprise.",
  },
] as const;
