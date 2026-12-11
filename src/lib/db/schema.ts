import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  date,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

/* ───────────── Auth.js (Drizzle adapter) ───────────── */

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name"),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified", { mode: "date" }),
    image: text("image"),
    role: text("role").notNull().default("customer"), // 'customer' | 'admin'
    phone: text("phone"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)]
);

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })]
);

/* ───────────── Catalogue ───────────── */

export const items = pgTable(
  "items",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    kind: text("kind").notNull(), // cake | decor | surprise
    name: text("name").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    includes: jsonb("includes").$type<string[]>().notNull(),
    priceFrom: integer("price_from").notNull(),
    leadTimeDays: integer("lead_time_days").notNull(),
    sameDay: boolean("same_day").notNull().default(false),
    image: text("image"), // admin-uploaded photo URL (R2); null → /items/<slug>-1.jpg
    occasions: jsonb("occasions").$type<string[]>().notNull().default([]),
    styles: jsonb("styles").$type<string[]>().notNull().default([]),
    cakeTypes: jsonb("cake_types").$type<string[]>().default([]),
    dietaryNotes: jsonb("dietary_notes").$type<string[]>().default([]),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    options: jsonb("options").notNull(),
    motif: text("motif").notNull(),
    featured: boolean("featured").notNull().default(false),
    trending: boolean("trending").notNull().default(false),
    reviews: jsonb("reviews").$type<unknown[]>().notNull().default([]),
    pairsWith: jsonb("pairs_with").$type<string[]>().notNull().default([]),
    archived: boolean("archived").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("items_kind_idx").on(t.kind)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    itemSlug: text("item_slug").notNull(),
    name: text("name").notNull(),
    rating: integer("rating").notNull(),
    text: text("text").notNull(),
    photo: text("photo"),
    approved: boolean("approved").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("reviews_item_idx").on(t.itemSlug)]
);

/* ───────────── Orders & availability ───────────── */

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    code: text("code").notNull().unique(), // e.g. AC-4821
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    status: text("status").notNull().default("confirmed"),
    // confirmed | preparing | out_for_delivery | delivered | cancelled | rescheduled
    customerName: text("customer_name").notNull(),
    email: text("email"),
    phone: text("phone").notNull(),
    lines: jsonb("lines").$type<unknown[]>().notNull(),
    total: integer("total").notNull(),
    deposit: integer("deposit").notNull().default(0),
    paid: integer("paid").notNull().default(0),
    paymentStatus: text("payment_status").notNull().default("pending"),
    // pending | deposit_paid | paid | failed | refunded
    paymentRef: text("payment_ref"),
    orderDate: date("order_date").notNull(),
    timeWindow: text("time_window").notNull(),
    deliveryType: text("delivery_type").notNull(), // delivery | setup | pickup
    zone: text("zone"),
    area: text("area"),
    address: text("address").notNull(),
    contactPerson: text("contact_person"),
    recipientName: text("recipient_name"),
    message: text("message"),
    cardText: text("card_text"),
    inscription: text("inscription"),
    secretNote: text("secret_note"),
    inspirationPhotos: jsonb("inspiration_photos").$type<string[]>().default([]),
    adminNotes: text("admin_notes"),
    history: jsonb("history")
      .$type<{ status: string; at: string; note?: string }[]>()
      .notNull()
      .default([]),
    shareToken: text("share_token"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("orders_date_idx").on(t.orderDate), index("orders_user_idx").on(t.userId)]
);

/** Per-day capacity + blocked dates — the row lock that prevents overbooking. */
export const dailyCapacity = pgTable(
  "daily_capacity",
  {
    date: date("date").primaryKey(),
    capacity: integer("capacity").notNull().default(6),
    blocked: boolean("blocked").notNull().default(false),
    note: text("note"),
  },
  (t) => [index("capacity_date_idx").on(t.date)]
);

export const deliveryZones = pgTable("delivery_zones", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  fee: integer("fee").notNull(),
  areas: jsonb("areas").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
});

/* ───────────── Custom requests ───────────── */

export const customRequests = pgTable("custom_requests", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  type: text("type").notNull().default("custom-cake"), // custom-cake | decor
  description: text("description").notNull(),
  size: text("size"),
  eventDate: date("event_date"),
  budget: integer("budget"),
  photos: jsonb("photos").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("new"), // new | quoted | approved | declined
  quote: integer("quote"),
  adminMessage: text("admin_message"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ───────────── Customers ───────────── */

export const recipients = pgTable(
  "recipients",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    relationship: text("relationship"),
    phone: text("phone"),
    birthday: date("birthday"),
    anniversary: date("anniversary"),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("recipients_user_idx").on(t.userId)]
);

export const importantDates = pgTable(
  "important_dates",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    date: date("date").notNull(),
    recurrence: text("recurrence").notNull().default("yearly"), // yearly | once
    recipientId: text("recipient_id").references(() => recipients.id, {
      onDelete: "set null",
    }),
    reminded: boolean("reminded").notNull().default(false),
  },
  (t) => [index("dates_user_idx").on(t.userId)]
);

export const promos = pgTable("promos", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  percent: integer("percent").notNull(),
  active: boolean("active").notNull().default(true),
  expiresAt: timestamp("expires_at", { mode: "date" }),
  uses: integer("uses").notNull().default(0),
});

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: text("id").primaryKey(),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("push_user_idx").on(t.userId)]
);

export const newsletterContacts = pgTable(
  "newsletter_contacts",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    source: text("source").default("site"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("newsletter_email_idx").on(t.email)]
);
