// Generate ikon PWA dari SVG (jalankan: node scripts/generate-pwa-icons.mjs)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const OUT = 'public/icons';
const BG = '#0B1211';
const LIME = '#C8F03A';

/** Glyph: tiga batang naik + panah tren, di area aman maskable. */
function svg({ maskable = false } = {}) {
  const pad = maskable ? 0.26 : 0.16; // margin konten dari tepi (fraksi ukuran)
  const c = 512;
  const inner = c * (1 - pad * 2);
  const s = inner / 512;
  const tx = (c - inner) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${c}" height="${c}" viewBox="0 0 ${c} ${c}">
  <rect width="${c}" height="${c}" fill="${BG}"/>
  <g transform="translate(${tx} ${tx}) scale(${s})">
    <rect x="92" y="292" width="70" height="120" rx="26" fill="${LIME}" opacity="0.45"/>
    <rect x="222" y="232" width="70" height="180" rx="26" fill="${LIME}" opacity="0.72"/>
    <rect x="352" y="150" width="70" height="262" rx="26" fill="${LIME}"/>
    <path d="M108 196 L238 128 L332 166 L428 88" fill="none" stroke="${LIME}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="428" cy="88" r="30" fill="${LIME}"/>
  </g>
</svg>`;
}

await mkdir(OUT, { recursive: true });

await sharp(Buffer.from(svg())).resize(192, 192).png().toFile(`${OUT}/icon-192.png`);
await sharp(Buffer.from(svg())).resize(512, 512).png().toFile(`${OUT}/icon-512.png`);
await sharp(Buffer.from(svg({ maskable: true })))
  .resize(512, 512)
  .png()
  .toFile(`${OUT}/icon-512-maskable.png`);
await sharp(Buffer.from(svg({ maskable: true })))
  .resize(180, 180)
  .png()
  .toFile(`${OUT}/apple-touch-icon.png`);

console.log('Ikon PWA dibuat di', OUT);
