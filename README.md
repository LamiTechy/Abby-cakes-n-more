# Abby Cakes & More

**Celebrate it. We'll handle the rest.** — an installable PWA + ordering platform for a Lagos
celebration brand: cakes, decor and surprise packages, with guided builders, a working checkout
and a studio admin console.

## Stack

- **Next.js 15** (App Router) · React 19 · TypeScript · Tailwind v4
- **Framer Motion** animations · native View Transitions for shared-element navigation
- **Neon** serverless Postgres + **Drizzle ORM**
- **Auth.js v5** (credentials, single studio admin)
- **Paystack** (deposit or full payment, webhook + confirm-page verification)
- **Cloudflare R2** (S3-compatible) for uploads · **Brevo** email · **web-push** VAPID
- PWA: manifest, service worker (offline page + push), install prompt

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000
```

### Demo mode vs live mode

| | Demo (no `DATABASE_URL`) | Live (`DATABASE_URL` set) |
|---|---|---|
| Catalogue | `src/data/items.ts` | `items` table (admin-editable) |
| Orders | in-memory (resets on restart) | Neon, with row-locked daily capacity |
| Custom requests | in-memory | `custom_requests` table |
| Payments | simulated instantly | Paystack, or simulated when no email/key |

### Going live with Neon

```bash
npx drizzle-kit push   # create tables (uses .env.local automatically)
npm run db:seed        # upsert catalogue + zones + promo codes
```

Re-run `npm run db:seed` any time — it's idempotent and refreshes the catalogue from
`src/data/items.ts`.

## Environment

Everything is documented in [`.env.local`](.env.example). Highlights:

- `DATABASE_URL` — Neon **pooled** connection string (runtime + drizzle-kit)
- `AUTH_SECRET` — `npx auth secret`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — the studio login (`/admin/login`); the password may be a
  bcrypt hash (`$2b$...`) or plaintext (compared in constant time)
- `PAYSTACK_SECRET_KEY` — test keys work; without it (or without a customer email) payments are
  simulated so the flow stays completable
- `R2_*`, `BREVO_*`, `VAPID_*` — optional; upload, email and push degrade gracefully

### Cloudflare R2 (admin photo uploads)

Admin → Catalogue → **Add a design** uploads photos to R2. To activate:

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **R2 Object Storage** → create a bucket (e.g. `abby-cakes`)
2. Bucket → **Settings** → enable **Public access** → copy the public URL (`https://pub-….r2.dev`)
3. **Manage R2 API Tokens** → *Create API token* → permissions **Object Read & Write** → copy the token values
4. Add to `.env.local`, then restart:

```ini
R2_ACCOUNT_ID=<account id on the R2 dashboard right column>
R2_ACCESS_KEY_ID=<access key id>
R2_SECRET_ACCESS_KEY=<secret access key>
R2_BUCKET=abby-cakes
R2_PUBLIC_URL=https://pub-….r2.dev
```

Without these keys the upload form shows a warning and photo uploads are blocked.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build / serve |
| `npm run lint` · `npm run typecheck` | ESLint · `tsc --noEmit` |
| `npm run db:seed` | seed catalogue, zones, promos (idempotent) |
| `npx drizzle-kit push` | sync schema to Neon |
| `npm run assets` | regenerate placeholder imagery (sharp) |

## Where things live

- **Storefront** — `/`, `/explore`, `/item/[slug]`, `/gallery`, `/reviews`, `/blog`
- **Ordering** — `/order` (6-step flow), `/order/confirm`, `/orders` (tracking by code)
- **Guided builders** — `/quiz` (occasion), `/studio` (Surprise Studio), `/sweet-list`
- **Content** — `/faq`, `/policies`, `/contact`, `/custom-cake`, `/about`, `/how-it-works`
- **Admin** — `/admin` (dashboard, orders, requests, catalogue) behind Auth.js
- **Business rules** — `src/lib/config.ts` (capacity, lead times, zones, fees)
- **Pricing** — always server-side in `src/lib/orders.ts::computeOrder`

Promo codes seeded: `SWEET10`, `ABBY5`, `WELCOME15`.

## Notes

- Order status vocabulary lives in `src/lib/order-status.ts` — tracking, admin and push
  notifications all share it.
- The daily-capacity row is locked inside the order transaction, so two customers can't take
  the last slot at once.
- Smoke tests write to the database when live — clean up test rows before showing the admin
  panel to anyone.
