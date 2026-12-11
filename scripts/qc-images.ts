/** One-off QC: flag grayscale / clip-art images in public/. */
import sharp from "sharp";
import { readdir } from "node:fs/promises";
import path from "node:path";

const bad: string[] = [];
let n = 0;

async function check(p: string) {
  const buf = await sharp(p).toBuffer();
  const stats = await sharp(buf).stats();
  const [r, g, b] = stats.channels;
  const sep = Math.max(Math.abs(r.mean - g.mean), Math.abs(g.mean - b.mean));
  const small = await sharp(buf)
    .resize(80, 80, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
  let white = 0;
  const colors = new Set<number>();
  for (let i = 0; i < small.length; i += 3) {
    const R = small[i], G = small[i + 1], B = small[i + 2];
    if (R > 242 && G > 242 && B > 242) white++;
    colors.add(((R >> 4) << 8) | ((G >> 4) << 4) | (B >> 4));
  }
  const nn = small.length / 3;
  n++;
  if (sep < 4) bad.push(`GRAY sep=${sep.toFixed(1)}  ${p}`);
  else if (white / nn > 0.55 && colors.size < 48)
    bad.push(`CLIPART white=${((white / nn) * 100).toFixed(0)}% colors=${colors.size}  ${p}`);
}

void (async () => {
  for (const f of await readdir("public/items")) {
    if (/-[123]\.jpg$/.test(f)) await check(path.join("public/items", f));
  }
  for (const f of await readdir("public/img")) {
    if (/^hero-\d+\.jpg$/.test(f)) await check(path.join("public/img", f));
  }

  console.log(`checked ${n} images`);
  console.log(bad.length ? "FLAGGED:\n" + bad.join("\n") : "ALL PASS (no grayscale, no clip-art)");
  process.exit(bad.length ? 1 : 0);
})();
