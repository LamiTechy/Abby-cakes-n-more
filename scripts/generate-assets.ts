/* Generates PWA icons, OG image and all placeholder gallery imagery.
   Run: npm run assets   (add --force to regenerate everything) */
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { items } from "../src/data/items";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const FORCE = process.argv.includes("--force");

const C = {
  cream: "#FFF8F1",
  creamDeep: "#FBEFE2",
  blush: "#F8D7DA",
  blushSoft: "#FDEFF1",
  blushDeep: "#F0BFC6",
  raspberry: "#C2185B",
  raspberrySoft: "#FBE4EE",
  gold: "#C9A96A",
  goldSoft: "#E8D9BA",
  cocoa: "#4A2C2A",
};

/* ── deterministic rng ─────────────────────────────── */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── brand mark (64 viewBox) ───────────────────────── */
const MARK = `
<ellipse cx="32" cy="55.5" rx="23" ry="4" fill="${C.blushDeep}"/>
<path d="M13 36c2.6-2.6 5.2 0 8-1.3 2.7-1.3 5.3 1.4 8 0 2.7-1.4 5.3 1.4 8 0 2.7-1.3 5.4 1.3 8 1.3v12.5A4.5 4.5 0 0 1 48.5 53h-33A4.5 4.5 0 0 1 11 48.5V36h2Z" fill="${C.blush}" stroke="${C.raspberry}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M20 25.5A2.5 2.5 0 0 1 22.5 23h19A2.5 2.5 0 0 1 44 25.5V35H20V25.5Z" fill="${C.cream}" stroke="${C.raspberry}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M20 29c1.8-1.8 3.6 0 5.4-.9 1.8-.9 3.6 1 5.4 0" stroke="${C.raspberry}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M32 13.5v9.5" stroke="${C.gold}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M32 6.5c2.6 2.7 2.6 5.4 0 7-2.6-1.6-2.6-4.3 0-7Z" fill="${C.gold}"/>
<path d="M52.5 12.2l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5 1.5-4Z" fill="${C.gold}"/>
<path d="M9.5 19.5l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1 1-2.7Z" fill="${C.gold}" opacity="0.75"/>`;

function iconSvg(size: number, maskable: boolean): string {
  const scale = maskable ? size * 0.46 : size * 0.66;
  const off = (size - scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" fill="${C.cream}"/>
<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.42}" fill="${C.blushSoft}"/>
<g transform="translate(${off},${off}) scale(${scale / 64})">${MARK}</g>
</svg>`;
}

/* ── scene primitives ──────────────────────────────── */
type R = () => number;

const sparkle = (x: number, y: number, s: number, fill = C.gold) =>
  `<path d="M${x} ${y - s}c${s * 0.18} ${s * 0.62} ${s * 0.38} ${s * 0.82} ${s} ${s}c-${s * 0.62} ${s * 0.18} -${s * 0.82} ${s * 0.38} -${s} ${s}c-${s * 0.18} -${s * 0.62} -${s * 0.38} -${s * 0.82} -${s} -${s}c${s * 0.62} -${s * 0.18} ${s * 0.82} -${s * 0.38} ${s} -${s}Z" fill="${fill}"/>`;

const balloon = (x: number, y: number, rx: number, ry: number, fill: string, stringLen = 120) => `
<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>
<path d="M${x} ${y + ry}l${rx * 0.06} 8 -${rx * 0.12} 0Z" fill="${fill}"/>
<path d="M${x + rx * 0.03} ${y + ry + 8}q${rx * 0.4} ${stringLen * 0.5} 0 ${stringLen}" stroke="${C.gold}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
<ellipse cx="${x - rx * 0.35}" cy="${y - ry * 0.35}" rx="${rx * 0.18}" ry="${ry * 0.28}" fill="white" opacity="0.55" transform="rotate(-25 ${x - rx * 0.35} ${y - ry * 0.35})"/>`;

const confetti = (rand: R, count: number, w: number, h: number) => {
  const colors = [C.raspberry, C.gold, C.blushDeep, C.cream, C.raspberrySoft];
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 6 + rand() * 10;
    const c = colors[Math.floor(rand() * colors.length)];
    const rot = rand() * 360;
    if (rand() > 0.5) {
      out += `<rect x="${x}" y="${y}" width="${r}" height="${r * 0.55}" rx="2" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`;
    } else {
      out += `<circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="${c}" opacity="0.9"/>`;
    }
  }
  return out;
};

const petals = (rand: R, count: number, w: number, h: number) => {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = h * 0.55 + rand() * h * 0.42;
    const s = 10 + rand() * 14;
    const c = rand() > 0.4 ? C.raspberry : C.blushDeep;
    out += `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * 0.55}" fill="${c}" opacity="${0.35 + rand() * 0.4}" transform="rotate(${rand() * 180} ${x} ${y})"/>`;
  }
  return out;
};

/* ── motifs (drawn in a 400×400 box, centred) ─────── */
function motifArt(kind: string, rand: R): string {
  const cake = (cx: number, baseY: number, scale: number) => {
    const g: string[] = [];
    const tiers = [
      { w: 220, h: 78, y: 0, fill: C.blush },
      { w: 160, h: 66, y: -78, fill: C.cream },
      { w: 110, h: 56, y: -144, fill: C.blushSoft },
    ];
    for (const t of tiers) {
      const x = cx - (t.w * scale) / 2;
      const y = baseY + t.y * scale;
      const w = t.w * scale;
      const h = t.h * scale;
      g.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${10 * scale}" fill="${t.fill}" stroke="${C.raspberry}" stroke-width="${3 * scale}"/>`);
      // drips
      let dx = x + 8 * scale;
      while (dx < x + w - 14 * scale) {
        const dw = (16 + rand() * 14) * scale;
        const dd = (10 + rand() * 16) * scale;
        g.push(`<path d="M${dx} ${y}h${dw}v${dd}a${dw / 2} ${dw / 2} 0 0 1 -${dw} 0Z" fill="${C.cream}" stroke="${C.raspberry}" stroke-width="${2 * scale}" stroke-linejoin="round"/>`);
        dx += dw + (8 + rand() * 10) * scale;
      }
    }
    // candle + flame
    g.push(`<rect x="${cx - 4 * scale}" y="${baseY - 224 * scale}" width="${8 * scale}" height="${34 * scale}" rx="${4 * scale}" fill="${C.gold}"/>`);
    g.push(`<path d="M${cx} ${baseY - 246 * scale}c${14 * scale} ${14 * scale} ${14 * scale} ${30 * scale} 0 ${36 * scale}c-${14 * scale} -${6 * scale} -${14 * scale} -${22 * scale} 0 -${36 * scale}Z" fill="${C.gold}" opacity="0.95"/>`);
    // plate
    g.push(`<ellipse cx="${cx}" cy="${baseY + 12 * scale}" rx="${150 * scale}" ry="${18 * scale}" fill="${C.blushDeep}" opacity="0.85"/>`);
    // sprinkles
    for (let i = 0; i < 14; i++) {
      const sx = cx + (rand() - 0.5) * 200 * scale;
      const sy = baseY - rand() * 150 * scale;
      g.push(`<rect x="${sx}" y="${sy}" width="${10 * scale}" height="${4 * scale}" rx="2" fill="${[C.raspberry, C.gold, C.blushDeep][i % 3]}" transform="rotate(${rand() * 90 - 45} ${sx} ${sy})"/>`);
    }
    return g.join("");
  };

  switch (kind) {
    case "cake":
      return cake(200, 290, 1.15);
    case "tiered":
      return cake(200, 320, 1.0) + sparkle(320, 90, 26) + sparkle(80, 130, 18, C.raspberry);
    case "cupcakes": {
      let g = "";
      const positions = [110, 200, 290];
      positions.forEach((x, i) => {
        const y = 300 + (i === 1 ? -18 : 0);
        g += `<path d="M${x - 46} ${y - 40}h92l-12 78a10 10 0 0 1 -10 8h-48a10 10 0 0 1 -10 -8Z" fill="${i === 1 ? C.blush : C.creamDeep}" stroke="${C.raspberry}" stroke-width="3"/>`;
        g += `<path d="M${x - 44} ${y - 40}c0 -34 20 -52 44 -52s44 18 44 52Z" fill="${i === 1 ? C.raspberry : C.blush}" stroke="${C.raspberry}" stroke-width="3"/>`;
        g += `<circle cx="${x}" cy="${y - 74}" r="9" fill="${C.gold}"/>`;
        for (let s = 0; s < 6; s++) {
          const sx = x + (rand() - 0.5) * 70;
          const sy = y - 46 - rand() * 40;
          g += `<rect x="${sx}" y="${sy}" width="9" height="4" rx="2" fill="${[C.cream, C.gold, C.raspberrySoft][s % 3]}"/>`;
        }
      });
      return g;
    }
    case "bento":
      return `
      <rect x="80" y="180" width="240" height="150" rx="24" fill="${C.cream}" stroke="${C.raspberry}" stroke-width="4"/>
      <rect x="98" y="198" width="204" height="114" rx="16" fill="${C.blushSoft}" stroke="${C.gold}" stroke-width="2"/>
      <path d="M200 286c-30-24-52-42-52-64 0-16 12-28 28-28 12 0 20 7 24 15 4-8 12-15 24-15 16 0 28 12 28 28 0 22-22 40-52 64Z" fill="${C.raspberry}" opacity="0.9"/>
      <rect x="70" y="150" width="260" height="42" rx="18" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="3"/>
      ${sparkle(316, 130, 18)}`;
    case "balloons":
      return (
        balloon(130, 150, 52, 64, C.raspberry, 150) +
        balloon(230, 120, 48, 60, C.gold, 170) +
        balloon(310, 170, 44, 56, C.blushDeep, 130) +
        balloon(185, 220, 40, 50, C.cream, 90) +
        balloon(275, 240, 36, 46, C.raspberrySoft, 80) +
        confetti(rand, 22, 400, 400)
      );
    case "backdrop":
      return `
      <path d="M70 340V170a130 130 0 0 1 260 0v170Z" fill="${C.creamDeep}" stroke="${C.gold}" stroke-width="4"/>
      <path d="M92 340V176a108 108 0 0 1 216 0v164Z" fill="${C.blushSoft}"/>
      ${balloon(90, 120, 40, 50, C.raspberry, 60)}
      ${balloon(140, 84, 36, 46, C.gold, 60)}
      ${balloon(300, 110, 40, 50, C.blushDeep, 60)}
      ${balloon(330, 170, 34, 44, C.cream, 60)}
      ${balloon(66, 190, 34, 44, C.raspberrySoft, 60)}
      <ellipse cx="200" cy="344" rx="150" ry="26" fill="${C.blushDeep}" opacity="0.6"/>
      ${sparkle(200, 200, 24)}
      ${confetti(rand, 14, 400, 400)}`;
    case "gift":
      return `
      <rect x="95" y="190" width="210" height="150" rx="14" fill="${C.blush}" stroke="${C.raspberry}" stroke-width="4"/>
      <rect x="80" y="158" width="240" height="48" rx="12" fill="${C.raspberry}" stroke="${C.raspberry}" stroke-width="4"/>
      <rect x="186" y="158" width="28" height="182" fill="${C.gold}" opacity="0.95"/>
      <path d="M200 158c-30-6-52-24-46-46 6-18 32-14 46 10 14-24 40-28 46-10 6 22-16 40-46 46Z" fill="${C.gold}"/>
      ${sparkle(320, 110, 22)}
      ${sparkle(84, 300, 16, C.raspberry)}`;
    case "hamper":
      return `
      <path d="M80 230h240l-26 110a16 16 0 0 1 -16 12H122a16 16 0 0 1 -16 -12Z" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4"/>
      <path d="M70 214h260v26H70Z" fill="${C.gold}" stroke="${C.gold}" stroke-width="3"/>
      <rect x="130" y="130" width="70" height="90" rx="8" fill="${C.blush}" stroke="${C.raspberry}" stroke-width="3"/>
      <rect x="215" y="150" width="56" height="70" rx="8" fill="${C.cream}" stroke="${C.raspberry}" stroke-width="3"/>
      <circle cx="252" cy="120" r="34" fill="${C.raspberrySoft}" stroke="${C.raspberry}" stroke-width="3"/>
      <path d="M150 214c0-40 10-70 30-96" stroke="${C.gold}" stroke-width="4" fill="none"/>
      <circle cx="176" cy="112" r="20" fill="${C.raspberry}"/>
      <circle cx="196" cy="126" r="14" fill="${C.blushDeep}"/>
      ${sparkle(320, 120, 20)}`;
    case "flowers": {
      let g = "";
      const blooms: [number, number, number, string][] = [
        [140, 150, 34, C.raspberry],
        [220, 120, 40, C.blushDeep],
        [290, 170, 30, C.gold],
        [170, 220, 28, C.blushDeep],
        [255, 230, 34, C.raspberry],
        [110, 230, 24, C.gold],
      ];
      for (const [x, y, r, fill] of blooms) {
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          g += `<ellipse cx="${x + Math.cos(a) * r * 0.55}" cy="${y + Math.sin(a) * r * 0.55}" rx="${r * 0.42}" ry="${r * 0.3}" fill="${fill}" transform="rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r * 0.55} ${y + Math.sin(a) * r * 0.55})" opacity="0.9"/>`;
        }
        g += `<circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="2"/>`;
      }
      g += `<path d="M200 260c-10 50-30 80-60 100M210 260c6 50 26 84 56 104" stroke="${C.gold}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>`;
      g += `<path d="M150 320c-24-6-40-24-40-46 26-2 44 14 48 38ZM256 330c24-8 38-28 36-50-26 0-44 18-46 42Z" fill="${C.gold}" opacity="0.75"/>`;
      g += petals(rand, 10, 400, 400);
      return g;
    }
    case "proposal": {
      let heart = "";
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const hx = 200 + 120 * Math.pow(Math.sin(a), 3) * 0.9;
        const hy = 210 - 110 * ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16);
        heart += `<ellipse cx="${hx}" cy="${hy}" rx="13" ry="8" fill="${i % 3 === 0 ? C.raspberry : C.blushDeep}" transform="rotate(${rand() * 160 - 80} ${hx} ${hy})"/>`;
      }
      return (
        heart +
        `<rect x="168" y="230" width="64" height="46" rx="8" fill="${C.cocoa}" stroke="${C.gold}" stroke-width="3"/>
         <rect x="164" y="216" width="72" height="22" rx="8" fill="${C.cocoa}"/>
         <circle cx="200" cy="204" r="16" fill="none" stroke="${C.gold}" stroke-width="5"/>
         <path d="M200 188l6-14 6 14Z" fill="${C.raspberry}"/>` +
        sparkle(310, 110, 26) +
        sparkle(92, 150, 18, C.raspberry) +
        confetti(rand, 10, 400, 400)
      );
    }
    case "teddy":
      return `
      <circle cx="140" cy="130" r="34" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4"/>
      <circle cx="260" cy="130" r="34" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4"/>
      <circle cx="140" cy="130" r="16" fill="${C.blush}"/>
      <circle cx="260" cy="130" r="16" fill="${C.blush}"/>
      <circle cx="200" cy="170" r="78" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4"/>
      <ellipse cx="200" cy="196" rx="38" ry="30" fill="${C.cream}"/>
      <ellipse cx="200" cy="186" rx="12" ry="9" fill="${C.cocoa}"/>
      <path d="M200 195v10M200 205q-12 10-22 2M200 205q12 10 22 2" stroke="${C.cocoa}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="172" cy="158" r="7" fill="${C.cocoa}"/>
      <circle cx="228" cy="158" r="7" fill="${C.cocoa}"/>
      <ellipse cx="200" cy="300" rx="86" ry="76" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4"/>
      <ellipse cx="200" cy="304" rx="44" ry="48" fill="${C.cream}"/>
      <ellipse cx="122" cy="268" rx="26" ry="40" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4" transform="rotate(24 122 268)"/>
      <ellipse cx="278" cy="268" rx="26" ry="40" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="4" transform="rotate(-24 278 268)"/>
      <path d="M176 252q24 18 48 0" stroke="${C.raspberry}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${sparkle(316, 120, 18)}
      ${confetti(rand, 12, 400, 400)}`;
    case "kids":
      return `
      ${cake(200, 310, 1.0)}
      ${balloon(90, 120, 38, 48, C.gold, 90)}
      ${balloon(310, 100, 38, 48, C.raspberry, 110)}
      <path d="M186 96l8 18 18 8-18 8-8 18-8-18-18-8 18-8Z" fill="${C.gold}"/>
      ${confetti(rand, 26, 400, 400)}`;
    default:
      return cake(200, 300, 1);
  }
}

/* ── full scene ────────────────────────────────────── */
type BgPair = [string, string, string];

const BG: Record<string, BgPair[]> = {
  cake: [
    [C.blushSoft, C.cream, C.blush],
    [C.cream, C.goldSoft, C.blushSoft],
    [C.raspberrySoft, C.blushSoft, C.cream],
  ],
  decor: [
    [C.cream, C.blush, C.goldSoft],
    [C.goldSoft, C.cream, C.blushSoft],
    [C.blush, C.creamDeep, C.cream],
  ],
  surprise: [
    [C.creamDeep, C.goldSoft, C.blushSoft],
    [C.blushSoft, C.cream, C.goldSoft],
    [C.goldSoft, C.blushSoft, C.creamDeep],
  ],
};

function scene(itemSlug: string, kindClass: "cake" | "decor" | "surprise", motif: string, variant: number, w: number, h: number): string {
  const rand = rng(`${itemSlug}-${variant}`);
  const pals = BG[kindClass];
  const [c1, c2, c3] = pals[(hash(itemSlug) + variant) % pals.length];
  const angle = [160, 200, 120][variant % 3];
  const zoom = [1, 1.22, 1.08][variant];
  const offY = [0, -20, 14][variant];
  const art = motifArt(motif, rand);
  const bigBlobs = `
    <circle cx="${w * 0.18}" cy="${h * 0.2}" r="${w * 0.34}" fill="${c3}" opacity="0.55"/>
    <circle cx="${w * 0.86}" cy="${h * 0.74}" r="${w * 0.4}" fill="${c2}" opacity="0.5"/>
    <circle cx="${w * 0.78}" cy="${h * 0.14}" r="${w * 0.2}" fill="${c1}" opacity="0.7"/>`;
  const sparkles =
    sparkle(w * (0.12 + rand() * 0.1), h * (0.1 + rand() * 0.1), w * 0.03) +
    sparkle(w * (0.8 + rand() * 0.12), h * (0.18 + rand() * 0.12), w * 0.022, C.raspberry) +
    sparkle(w * (0.72 + rand() * 0.2), h * (0.82 + rand() * 0.1), w * 0.026);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${angle} 0.5 0.5)">
    <stop offset="0" stop-color="${c1}"/>
    <stop offset="0.55" stop-color="${c2}"/>
    <stop offset="1" stop-color="${c3}"/>
  </linearGradient>
  <radialGradient id="vig" cx="0.5" cy="0.42" r="0.75">
    <stop offset="0.6" stop-color="white" stop-opacity="0"/>
    <stop offset="1" stop-color="${C.cocoa}" stop-opacity="0.14"/>
  </radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
${bigBlobs}
<g transform="translate(${w / 2} ${h / 2 + offY}) scale(${(Math.min(w, h) / 400) * zoom}) translate(-200 -200)">
${art}
</g>
${sparkles}
<rect width="${w}" height="${h}" fill="url(#vig)"/>
</svg>`;
}

/* ── OG image ──────────────────────────────────────── */
function ogSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.cream}"/>
    <stop offset="1" stop-color="${C.blushSoft}"/>
  </linearGradient>
</defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<circle cx="1050" cy="90" r="240" fill="${C.blush}" opacity="0.7"/>
<circle cx="120" cy="560" r="200" fill="${C.goldSoft}" opacity="0.7"/>
<circle cx="980" cy="540" r="150" fill="${C.raspberrySoft}" opacity="0.8"/>
<g transform="translate(760 110) scale(4.6)">${MARK}</g>
<text x="90" y="270" font-family="Segoe Script, Georgia, cursive" font-size="150" fill="${C.raspberry}">Abby</text>
<text x="96" y="340" font-family="Georgia, serif" font-size="44" letter-spacing="20" fill="${C.cocoa}">CAKES &amp; MORE</text>
<line x1="96" y1="382" x2="560" y2="382" stroke="${C.gold}" stroke-width="3"/>
<text x="96" y="440" font-family="Georgia, serif" font-style="italic" font-size="38" fill="${C.cocoa}">Celebrate it. We'll handle the rest.</text>
<text x="96" y="510" font-family="Georgia, serif" font-size="26" letter-spacing="6" fill="${C.cocoa}">CAKES  ·  DECOR  ·  SURPRISES  ·  LAGOS</text>
${sparkle(640, 180, 30)}
${sparkle(700, 420, 22, C.raspberry)}
</svg>`;
}

/* ── write helper ──────────────────────────────────── */
async function writeIf(file: string, buf: Buffer | string): Promise<boolean> {
  if (!FORCE) {
    try {
      await fs.access(file);
      return false;
    } catch {
      /* missing — write it */
    }
  }
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, buf);
  return true;
}

async function svgToJpeg(svg: string, file: string, w: number, h: number): Promise<{ written: boolean; blur: string }> {
  const written = await writeIf(file, Buffer.from(svg));
  if (!written) {
    const existing = await fs.readFile(file);
    const blur = await sharp(existing).resize(16).blur(1).jpeg({ quality: 40 }).toBuffer();
    return { written: false, blur: `data:image/jpeg;base64,${blur.toString("base64")}` };
  }
  await sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toFile(file);
  const blurBuf = await sharp(Buffer.from(svg)).resize(16).blur(1).jpeg({ quality: 40 }).toBuffer();
  return { written: true, blur: `data:image/jpeg;base64,${blurBuf.toString("base64")}` };
}

/* ── main ──────────────────────────────────────────── */
async function main() {
  console.log("Abby asset generator —", FORCE ? "forcing full rebuild" : "skipping existing files");

  // icons
  const iconDir = path.join(PUBLIC, "icons");
  await fs.mkdir(iconDir, { recursive: true });
  for (const size of [192, 512]) {
    const svg = iconSvg(size, false);
    await writeIf(path.join(iconDir, `icon-${size}.png`), await sharp(Buffer.from(svg)).png().toBuffer());
    const msvg = iconSvg(size, true);
    await writeIf(path.join(iconDir, `maskable-${size}.png`), await sharp(Buffer.from(msvg)).png().toBuffer());
  }
  await writeIf(path.join(iconDir, "apple-touch-icon.png"), await sharp(Buffer.from(iconSvg(180, false))).png().toBuffer());
  await writeIf(
    path.join(iconDir, "favicon.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${C.cream}"/>${MARK}</svg>`
  );

  // OG
  await fs.mkdir(path.join(PUBLIC, "img"), { recursive: true });
  await writeIf(path.join(PUBLIC, "img", "og.png"), await sharp(Buffer.from(ogSvg())).png().toBuffer());

  // item gallery images
  const meta: Record<string, { w: number; h: number; blur: string }> = {};
  const W = 1000;
  const H = 1250;
  let count = 0;
  for (const item of items) {
    const kindClass = item.kind === "cake" ? "cake" : item.kind === "decor" ? "decor" : "surprise";
    for (const variant of [1, 2, 3]) {
      const rel = `/items/${item.slug}-${variant}.jpg`;
      const file = path.join(PUBLIC, "items", `${item.slug}-${variant}.jpg`);
      const svg = scene(item.slug, kindClass, item.motif, variant - 1, W, H);
      const { blur } = await svgToJpeg(svg, file, W, H);
      meta[rel] = { w: W, h: H, blur };
      count++;
      if (count % 15 === 0) console.log(`  ${count} images…`);
    }
  }

  // hero collage (landscape)
  const heroSlugs = ["velvet-blush-cake", "balloon-glow-backdrop", "birthday-bliss-hamper", "proposal-under-the-stars", "floral-birthday-corner", "three-tier-ivory"];
  for (const [i, slug] of heroSlugs.entries()) {
    const item = items.find((it) => it.slug === slug)!;
    const kindClass = item.kind === "cake" ? "cake" : item.kind === "decor" ? "decor" : "surprise";
    const rel = `/img/hero-${i + 1}.jpg`;
    const file = path.join(PUBLIC, "img", `hero-${i + 1}.jpg`);
    const svg = scene(slug, kindClass, item.motif, i % 3, 1400, 1000);
    const { blur } = await svgToJpeg(svg, file, 1400, 1000);
    meta[rel] = { w: 1400, h: 1000, blur };
  }

  // review photos referenced in seed data
  for (const item of items) {
    for (const r of item.reviews) {
      if (r.photo) {
        const variant = r.photo.match(/-(\d)\.jpg$/)?.[1] ?? "2";
        const rel = r.photo;
        const file = path.join(PUBLIC, "items", `${item.slug}-${variant}.jpg`);
        if (!meta[rel]) {
          const buf = await fs.readFile(file);
          const b = await sharp(buf).resize(16).blur(1).jpeg({ quality: 40 }).toBuffer();
          meta[rel] = { w: W, h: H, blur: `data:image/jpeg;base64,${b.toString("base64")}` };
        }
      }
    }
  }

  const out = `/* AUTO-GENERATED by scripts/generate-assets.ts — do not edit by hand */
export type ImageMeta = { w: number; h: number; blur: string };

export const imageMeta: Record<string, ImageMeta> = ${JSON.stringify(meta, null, 2)};

export const FALLBACK_BLUR = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAGcP//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAQUCf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQMBAT8Bf//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQIBAT8Bf//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEABj8Cf//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAT8hf//Z";

export function getImageMeta(src: string): ImageMeta | undefined {
  return imageMeta[src];
}
`;
  await fs.writeFile(path.join(ROOT, "src", "data", "image-meta.ts"), out);
  console.log(`Done. ${count} item images + heroes, icons, OG. Image meta written.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
