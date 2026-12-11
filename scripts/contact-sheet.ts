/**
 * Build labeled contact sheets of public/items and public/img/hero-* so the
 * whole catalogue can be eyeballed in a few images (avoids cross-delivery when
 * reading many files at once).
 *
 *   npx tsx scripts/contact-sheet.ts
 *   → .tmp/sheets/items-1.jpg, items-2.jpg, items-3.jpg, heroes.jpg
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC = path.join(process.cwd(), "public");
const OUT = path.join(process.cwd(), ".tmp", "sheets");

const slugs = [
  "velvet-blush-cake", "chocolate-lava-tower", "lemon-cloud-cake", "burnt-basque-cheesecake",
  "three-tier-ivory", "confetti-cupcake-box", "tropical-fruit-fantasy", "kids-dino-delight",
  "kids-carnival-party",
  "balloon-glow-backdrop", "floral-birthday-corner", "garden-birthday-picnic",
  "hotel-room-flower-fantasy", "proposal-under-the-stars", "proposal-ring-reveal",
  "baby-shower-dream-arch", "office-surprise-desk-drop", "just-because-balloons",
  "anniversary-rose-and-cake", "bento-love-box", "birthday-bliss-hamper",
  "graduation-glory-hamper", "push-gift-mama-hamper", "teddy-and-treats-drop",
  "corporate-thank-you-hampers",
];

type Cell = { label: string; file: string; w: number; h: number };

const itemCells: Cell[] = slugs.flatMap((slug) =>
  [1, 2, 3].map((v) => ({
    label: `${slug}  -${v}`,
    file: path.join(PUBLIC, "items", `${slug}-${v}.jpg`),
    w: 1000,
    h: 1250,
  }))
);
const heroCells: Cell[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  label: `hero-${n}`,
  file: path.join(PUBLIC, "img", `hero-${n}.jpg`),
  w: 1400,
  h: 1000,
}));

async function sheet(cells: Cell[], out: string, cols: number, tw: number, th: number) {
  const labelH = 34;
  const rows = Math.ceil(cells.length / cols);
  const cw = tw + 8;
  const ch = th + labelH + 8;
  const composites: sharp.OverlayOptions[] = [];

  for (const [i, cell] of cells.entries()) {
    const x = (i % cols) * cw + 4;
    const y = Math.floor(i / cols) * ch + 4;
    const thumb = await sharp(cell.file)
      .resize(tw, th, { fit: "cover" })
      .toBuffer();
    const labelSvg = Buffer.from(
      `<svg width="${tw}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">` +
        `<rect width="100%" height="100%" fill="#1c1917"/>` +
        `<text x="8" y="24" font-family="Arial, sans-serif" font-size="20" fill="#ffffff">${cell.label}</text>` +
        `</svg>`
    );
    composites.push({ input: thumb, left: x, top: y });
    composites.push({ input: labelSvg, left: x, top: y + th });
  }

  await sharp({
    create: {
      width: cols * cw + 8,
      height: rows * ch + 8,
      channels: 3,
      background: "#111111",
    },
  })
    .composite(composites)
    .jpeg({ quality: 85 })
    .toFile(out);
  console.log(`wrote ${out} (${cells.length} cells)`);
}

void (async () => {
  await mkdir(OUT, { recursive: true });
  const per = 25; // 5×5
  for (let i = 0; i < itemCells.length; i += per) {
    await sheet(
      itemCells.slice(i, i + per),
      path.join(OUT, `items-${i / per + 1}.jpg`),
      5,
      220,
      275
    );
  }
  await sheet(heroCells, path.join(OUT, "heroes.jpg"), 3, 350, 250);
  process.exit(0);
})();
