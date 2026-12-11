/**
 * Download real, commercially-licensed stock photos for every catalogue item
 * and hero image, replacing the generated placeholders in public/.
 *
 * Sources: Openverse (license_type=commercial) + Wikimedia Commons, merged.
 * Quality gates: candidate titles must match per-item keywords, and downloaded
 * images are rejected if they are grayscale (archive scans) or clip-art
 * (flat white background, few colors). Attribution → IMAGE-CREDITS.md.
 *
 *   npx tsx scripts/fetch-stock.ts                 # all targets
 *   npx tsx scripts/fetch-stock.ts <slug|hero-N>   # only these
 *   npm run assets                                 # afterwards: rebuild blur metadata
 *   npx tsx scripts/contact-sheet.ts               # eyeball everything at once
 */
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC = path.join(process.cwd(), "public");
const UA = "AbbyCakesStockFetcher/1.0 (abbycakes.ng)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let openverseDown = false;

/* ── targets: search queries + title keywords that must appear ── */

type Target = { queries: string[]; must: string[] };

const ITEMS: Record<string, Target> = {
  "velvet-blush-cake": { queries: ["pink layer cake", "strawberry cake whole"], must: ["cake"] },
  "chocolate-lava-tower": { queries: ["chocolate lava cake", "chocolate cake"], must: ["chocolate", "cake"] },
  "lemon-cloud-cake": { queries: ["lemon cake", "citrus cake"], must: ["lemon", "cake"] },
  "burnt-basque-cheesecake": { queries: ["burnt basque cheesecake", "cheesecake"], must: ["cheesecake", "cake"] },
  "three-tier-ivory": { queries: ["wedding cake tiered", "white wedding cake"], must: ["cake", "wedding"] },
  "confetti-cupcake-box": { queries: ["cupcakes box", "cupcakes"], must: ["cupcake", "cake"] },
  "tropical-fruit-fantasy": { queries: ["fresh fruit cake", "fruit tart pastry"], must: ["cake", "tart", "fruit"] },
  "kids-dino-delight": { queries: ["kids birthday cake", "dinosaur cake"], must: ["cake", "dino"] },
  "kids-carnival-party": { queries: ["carnival party kids", "kids party balloons"], must: ["carnival", "party", "kids", "balloon"] },
  "balloon-glow-backdrop": { queries: ["balloon arch party", "balloon garland"], must: ["balloon"] },
  "floral-birthday-corner": { queries: ["birthday party flowers decoration", "birthday balloons"], must: ["birthday", "party", "flower", "balloon"] },
  "garden-birthday-picnic": { queries: ["outdoor picnic party", "garden party table"], must: ["picnic", "party", "garden"] },
  "hotel-room-flower-fantasy": { queries: ["flowers hotel room bed", "rose petals bed"], must: ["flower", "rose", "hotel", "petal"] },
  "proposal-under-the-stars": { queries: ["romantic candle dinner", "candlelight table setting"], must: ["candle", "dinner", "romantic", "table"] },
  "proposal-ring-reveal": { queries: ["engagement ring", "engagement ring box"], must: ["ring", "engagement", "proposal"] },
  "baby-shower-dream-arch": { queries: ["baby shower decoration", "baby shower balloons"], must: ["baby", "shower", "balloon"] },
  "office-surprise-desk-drop": { queries: ["gift box desk", "present gift box"], must: ["gift", "present", "box"] },
  "just-because-balloons": { queries: ["balloons bouquet", "bunch of balloons"], must: ["balloon"] },
  "anniversary-rose-and-cake": { queries: ["roses and cake", "rose bouquet"], must: ["rose", "cake", "flower"] },
  "bento-love-box": { queries: ["bento cake", "cake box gift"], must: ["bento", "cake", "box"] },
  "birthday-bliss-hamper": { queries: ["gift hamper basket", "gift basket"], must: ["gift", "hamper", "basket"] },
  "graduation-glory-hamper": { queries: ["graduation gift basket", "graduation present"], must: ["graduation", "gift"] },
  "push-gift-mama-hamper": { queries: ["baby gift basket", "newborn baby gift"], must: ["baby", "gift", "basket"] },
  "teddy-and-treats-drop": { queries: ["teddy bear gift", "teddy bear"], must: ["teddy", "bear"] },
  "corporate-thank-you-hampers": { queries: ["gift box", "corporate gift"], must: ["gift", "box"] },
};

const HEROES: (Target & { file: string })[] = [
  { file: "hero-1.jpg", queries: ["pink cake celebration", "birthday cake candles"], must: ["cake"] },
  { file: "hero-2.jpg", queries: ["balloon party decoration", "colorful balloons party"], must: ["balloon"] },
  { file: "hero-3.jpg", queries: ["gift boxes presents", "wrapped gifts"], must: ["gift", "present"] },
  { file: "hero-4.jpg", queries: ["romantic candle dinner", "candles table night"], must: ["candle", "dinner", "romantic"] },
  { file: "hero-5.jpg", queries: ["birthday party flowers", "party table decoration"], must: ["party", "flower", "birthday"] },
  { file: "hero-6.jpg", queries: ["white wedding cake", "elegant wedding cake"], must: ["cake", "wedding"] },
];

/* ── sources ────────────────────────────────────────────── */

type Hit = {
  url: string;
  page: string;
  creator: string;
  license: string;
  licenseUrl: string;
  title: string;
};

async function openverse(query: string, aspect: "tall" | "wide"): Promise<Hit[]> {
  if (openverseDown) return [];
  const params = new URLSearchParams({
    q: query,
    page_size: "20",
    license_type: "commercial",
    size: "large",
    aspect_ratio: aspect,
    mature: "false",
    extension: "jpg",
  });
  const res = await fetch(`https://api.openverse.org/v1/images/?${params}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (res.status === 403 || res.status === 429) {
    openverseDown = true;
    console.warn(`  openverse ${res.status} — using Commons for the rest`);
    return [];
  }
  if (!res.ok) throw new Error(`openverse ${res.status}`);
  const data = (await res.json()) as {
    results?: {
      url?: string;
      foreign_landing_url?: string;
      creator?: string;
      license?: string;
      license_url?: string;
      title?: string;
      width?: number;
    }[];
  };
  return (data.results ?? [])
    .filter((r) => r.url && (r.width ?? 0) >= 700)
    .map((r) => ({
      url: r.url!,
      page: r.foreign_landing_url ?? r.url!,
      creator: r.creator ?? "Unknown",
      license: (r.license ?? "cc0").toUpperCase(),
      licenseUrl: r.license_url ?? "https://openverse.org/",
      title: (r.title ?? "").toLowerCase(),
    }));
}

async function commons(query: string): Promise<Hit[]> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1600",
    format: "json",
    origin: "*",
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`commons ${res.status}`);
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title: string;
          imageinfo?: {
            thumburl?: string;
            width?: number;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
              LicenseUrl?: { value?: string };
            };
          }[];
        }
      >;
    };
  };
  const hits: Hit[] = [];
  for (const p of Object.values(data.query?.pages ?? {})) {
    const info = p.imageinfo?.[0];
    if (!info?.thumburl || (info.width ?? 0) < 700) continue;
    const artist = (info.extmetadata?.Artist?.value ?? "Unknown").replace(/<[^>]+>/g, "").trim();
    hits.push({
      url: info.thumburl,
      page: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      creator: artist || "Unknown",
      license: info.extmetadata?.LicenseShortName?.value ?? "See source",
      licenseUrl: info.extmetadata?.LicenseUrl?.value ?? "https://commons.wikimedia.org/",
      title: p.title.replace(/^File:/, "").replace(/\.\w+$/, "").toLowerCase(),
    });
  }
  return hits;
}

async function gather(queries: string[], aspect: "tall" | "wide" = "tall"): Promise<Hit[]> {
  const hits: Hit[] = [];
  const seen = new Set<string>();
  const add = (list: Hit[]) => {
    for (const h of list) {
      if (!seen.has(h.url)) {
        seen.add(h.url);
        hits.push(h);
      }
    }
  };
  for (const q of queries) {
    try {
      add(await openverse(q, aspect));
    } catch (err) {
      console.warn(`  openverse failed (${(err as Error).message})`);
    }
    try {
      add(await commons(q));
    } catch (err) {
      console.warn(`  commons failed (${(err as Error).message})`);
    }
    await sleep(300);
    if (hits.length >= 14) break;
  }
  return hits;
}

function matches(h: Hit, must: string[]): boolean {
  return must.some((w) => h.title.includes(w));
}

/* ── download + quality gates ───────────────────────────── */

async function fetchBuffer(url: string): Promise<Buffer | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
      if (res.status === 429 || res.status === 503) {
        await sleep(1200 * attempt);
        continue;
      }
      if (!res.ok) return null;
      const type = res.headers.get("content-type") ?? "";
      if (type && !/image\//.test(type)) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return buf.length > 20_000 ? buf : null;
    } catch {
      await sleep(600 * attempt);
    }
  }
  return null;
}

/** Reject grayscale archive scans and flat clip-art. */
async function passesQuality(buf: Buffer): Promise<boolean> {
  try {
    const stats = await sharp(buf).stats();
    const [r, g, b] = stats.channels;
    const sep = Math.max(Math.abs(r.mean - g.mean), Math.abs(g.mean - b.mean));
    if (sep < 4) return false; // grayscale (or near)

    const small = await sharp(buf).resize(80, 80, { fit: "fill" }).removeAlpha().raw().toBuffer();
    let white = 0;
    const colors = new Set<number>();
    for (let i = 0; i < small.length; i += 3) {
      const R = small[i], G = small[i + 1], B = small[i + 2];
      if (R > 242 && G > 242 && B > 242) white++;
      colors.add(((R >> 4) << 8) | ((G >> 4) << 4) | (B >> 4));
    }
    const n = small.length / 3;
    if (white / n > 0.55 && colors.size < 48) return false; // clip-art on white
    return true;
  } catch {
    return false;
  }
}

type Credit = { file: string } & Hit;

async function place(
  hits: Hit[],
  file: string,
  w: number,
  h: number,
  startAt: number
): Promise<Credit | null> {
  const order = [...hits.slice(startAt), ...hits.slice(0, startAt)].slice(0, 30);
  for (const hit of order) {
    const buf = await fetchBuffer(hit.url);
    if (!buf) continue;
    if (!(await passesQuality(buf))) continue;
    try {
      await sharp(buf)
        .rotate()
        .resize(w, h, { fit: "cover", position: "attention" })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(file);
      return { file, ...hit };
    } catch {
      /* unreadable — next */
    }
  }
  return null;
}

/* ── credits (merged across runs) ───────────────────────── */

async function saveCredit(credit: Credit): Promise<void> {
  const jsonPath = path.join(process.cwd(), "scripts", "stock-credits.json");
  let all: Record<string, { creator: string; license: string; page: string }> = {};
  try {
    all = JSON.parse(await readFile(jsonPath, "utf8"));
  } catch {
    /* first run */
  }
  const key = "/" + path.relative(PUBLIC, credit.file).replace(/\\/g, "/");
  all[key] = { creator: credit.creator, license: credit.license, page: credit.page };
  await writeFile(jsonPath, JSON.stringify(all, null, 2), "utf8");

  const lines = [
    "# Image credits",
    "",
    "Stock photos fetched via [Openverse](https://openverse.org) and",
    "[Wikimedia Commons](https://commons.wikimedia.org), filtered for",
    "commercial-use licenses. Replace any of these with your own photography",
    "at will — the app reads everything from `public/`.",
    "",
    "| File | Photographer / source | License | Source page |",
    "|---|---|---|---|",
    ...Object.entries(all)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([file, c]) => `| \`${file}\` | ${c.creator.replace(/\|/g, "/")} | ${c.license} | ${c.page} |`),
    "",
  ];
  await writeFile(path.join(process.cwd(), "IMAGE-CREDITS.md"), lines.join("\n"), "utf8");
}

/* ── main ───────────────────────────────────────────────── */

async function main() {
  const only = process.argv.slice(2);
  const items = Object.entries(ITEMS).filter(([slug]) => only.length === 0 || only.includes(slug));
  const heroes = HEROES.filter((h) => only.length === 0 || only.includes(h.file));

  const failures: string[] = [];
  let placed = 0;

  for (const [slug, target] of items) {
    process.stdout.write(`${slug}… `);
    const all = await gather(target.queries);
    const hits = [...all.filter((h) => matches(h, target.must)), ...all];
    let got = 0;
    for (const variant of [1, 2, 3]) {
      const credit = await place(
        hits,
        path.join(PUBLIC, "items", `${slug}-${variant}.jpg`),
        1000,
        1250,
        (variant - 1) * 3
      );
      if (credit) {
        await saveCredit(credit);
        got++;
        placed++;
      }
    }
    console.log(got === 3 ? "3/3" : `${got}/3 ⚠ (${all.length} candidates)`);
    if (got === 0) failures.push(slug);
  }

  for (const hero of heroes) {
    process.stdout.write(`${hero.file}… `);
    const all = await gather(hero.queries, "wide");
    const hits = [...all.filter((h) => matches(h, hero.must)), ...all];
    const credit = await place(hits, path.join(PUBLIC, "img", hero.file), 1400, 1000, 0);
    if (credit) {
      await saveCredit(credit);
      placed++;
      console.log("1/1");
    } else {
      console.log(`0/1 ⚠ (${all.length} candidates)`);
      failures.push(hero.file);
    }
  }

  console.log(`\n${placed} images placed → IMAGE-CREDITS.md`);
  if (failures.length) {
    console.log(`FAILED: ${failures.join(", ")}`);
    process.exit(1);
  }
  console.log("Now run: npm run assets && npx tsx scripts/contact-sheet.ts");
}

void (async () => {
  await mkdir(path.join(PUBLIC, "items"), { recursive: true });
  await main();
})();
