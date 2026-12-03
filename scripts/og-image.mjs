// Builds app/opengraph-image.jpg (1200×630): hero photo + logo + headline + a
// timeline card. Uses public/screenshots/timeline-desktop.webp when it exists,
// otherwise draws a timeline card. Dev-only: `npm run og-image` (also run by
// `npm run screenshots`). The output file is committed.
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const W = 1200;
const H = 630;
const root = new URL("..", import.meta.url);
const file = (p) => fileURLToPath(new URL(p, root));

const photo = await sharp(file("public/images/hero/lisbon-tram.webp")).resize(W, H, { fit: "cover", position: "centre" }).toBuffer();

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = "Helvetica Neue, Helvetica, Arial, sans-serif";

const overlay = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="l" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#020617" stop-opacity="0.88"/>
      <stop offset="0.55" stop-color="#020617" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#020617" stop-opacity="0.25"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#l)"/>
  <g transform="translate(64 64)">
    <rect width="52" height="52" rx="15" fill="#088577"/>
    <path d="M16 13v26" stroke="#c9f6ec" stroke-width="4" stroke-linecap="round" stroke-dasharray="0.1 8"/>
    <circle cx="16" cy="14.5" r="4.2" fill="#fff"/><circle cx="16" cy="37.5" r="4.2" fill="#fff"/>
    <path d="M24 14.5h13M24 26h10M24 37.5h13" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
    <text x="68" y="36" font-family="${font}" font-size="32" font-weight="700" fill="#fff">Tripline</text>
  </g>
  <text font-family="${font}" font-weight="800" fill="#fff" font-size="66" letter-spacing="-1.5">
    <tspan x="64" y="300">Kogu reis</tspan><tspan x="64" y="374">ühel ajajoonel</tspan>
  </text>
  <text x="64" y="436" font-family="${font}" font-size="25" fill="#e2e8f0">${esc("Peatused, kaart, märkmed ja nimekirjad")}</text>
  <text x="64" y="470" font-family="${font}" font-size="25" fill="#e2e8f0">${esc("ühes kohas. Jaga ühe lingiga.")}</text>
  <text x="64" y="566" font-family="${font}" font-size="20" font-weight="600" fill="#57dbc4">Tasuta · Töötab telefonis</text>
</svg>`;

const CARD = { x: 700, y: 96, w: 440, h: 438 };
let card;
const shot = file("public/screenshots/timeline-desktop.webp");
if (existsSync(shot)) {
  const img = await sharp(shot).resize(CARD.w - 16, CARD.h - 16, { fit: "cover", position: "left top" }).toBuffer();
  const mask = Buffer.from(`<svg width="${CARD.w - 16}" height="${CARD.h - 16}"><rect width="100%" height="100%" rx="12" fill="#fff"/></svg>`);
  const rounded = await sharp(img).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const frame = Buffer.from(`<svg width="${CARD.w}" height="${CARD.h}"><rect width="100%" height="100%" rx="20" fill="#fff"/></svg>`);
  card = await sharp(frame).composite([{ input: rounded, left: 8, top: 8 }]).png().toBuffer();
} else {
  const stops = [
    ["09:30", "Jerónimose klooster", "18 €"],
    ["11:30", "Pastéis de Belém", "12 €"],
    ["12:30", "Belémi torn", "10 €"],
    ["19:30", "LX Factory", "56 €"],
  ];
  const rows = stops
    .map(([time, name, price], i) => {
      const y = 108 + i * 78;
      return `
      <circle cx="40" cy="${y + 30}" r="13" fill="#6366f1"/>
      <text x="40" y="${y + 35}" text-anchor="middle" font-family="${font}" font-size="14" font-weight="700" fill="#fff">${i + 1}</text>
      <rect x="66" y="${y}" width="${CARD.w - 92}" height="62" rx="14" fill="#fff" stroke="#e2e8f0"/>
      <text x="84" y="${y + 37}" font-family="${font}" font-size="17" font-weight="700" fill="#0f172a">${time}</text>
      <text x="146" y="${y + 37}" font-family="${font}" font-size="17" font-weight="600" fill="#0f172a">${esc(name)}</text>
      <rect x="${CARD.w - 98}" y="${y + 18}" width="62" height="26" rx="13" fill="#effcf9"/>
      <text x="${CARD.w - 67}" y="${y + 36}" text-anchor="middle" font-family="${font}" font-size="15" font-weight="700" fill="#0e554e">${price}</text>`;
    })
    .join("");
  const svg = `
  <svg width="${CARD.w}" height="${CARD.h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" rx="22" fill="#f8fafc"/>
    <rect x="18" y="20" width="${CARD.w - 36}" height="56" rx="16" fill="#fff" stroke="#e2e8f0"/>
    <rect x="34" y="34" width="76" height="28" rx="14" fill="#6366f1"/>
    <text x="72" y="53" text-anchor="middle" font-family="${font}" font-size="14" font-weight="700" fill="#fff">${esc("Päev 2")}</text>
    <text x="124" y="54" font-family="${font}" font-size="16" fill="#334155">Belém</text>
    <text x="${CARD.w - 36}" y="54" text-anchor="end" font-family="${font}" font-size="17" font-weight="700" fill="#0f172a">96 €</text>
    <rect x="38" y="104" width="3" height="${stops.length * 78 - 20}" rx="1.5" fill="#6366f1" fill-opacity="0.25"/>
    ${rows}
  </svg>`;
  card = await sharp(Buffer.from(svg)).png().toBuffer();
}

const shadow = Buffer.from(
  `<svg width="${W}" height="${H}"><defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter></defs>
   <rect x="${CARD.x + 6}" y="${CARD.y + 20}" width="${CARD.w - 12}" height="${CARD.h}" rx="22" fill="#000" fill-opacity="0.45" filter="url(#s)"/></svg>`,
);

const out = file("app/opengraph-image.jpg");
await sharp(photo)
  .composite([
    { input: Buffer.from(overlay), left: 0, top: 0 },
    { input: shadow, left: 0, top: 0 },
    { input: card, left: CARD.x, top: CARD.y },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out);
await writeFile(file("app/opengraph-image.alt.txt"), "Tripline – reisi ajajoon Lissaboni foto taustal");
console.log("Wrote", out);
