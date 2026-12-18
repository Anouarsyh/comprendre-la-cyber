#!/usr/bin/env node
/* Icônes de l'application installable (manifest.webmanifest), dessinées sans dépendance :
   le bouclier du logo (dégradé violet → cyan, coche blanche, mêmes formes que images/favicon.svg)
   est rastérisé ici en JavaScript, puis encodé en PNG avec zlib (intégré à Node).

   Usage (depuis la racine du dépôt) : node tools/pwa/icons.mjs
   Produit dans images/ :
     icon-192.png, icon-512.png                    bouclier sur fond transparent (purpose « any »)
     icon-maskable-192.png, icon-maskable-512.png  bouclier dans la zone sûre, fond plein (purpose « maskable »)
   La sortie ne dépend que de ce fichier : relancer sans rien changer redonne les mêmes octets. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BG = [0x05, 0x07, 0x0c];            // fond du thème Nuit (theme-color)
const C1 = [0x8b, 0x7b, 0xff], C2 = [0x22, 0xd3, 0xee];   // --a1 → --a2 du thème Nuit

/* ---------- formes du logo (repère 32 × 32 de favicon.svg) ---------- */
/* M16 2 4 7v8c0 7.5 5.1 13.4 12 15 6.9-1.6 12-7.5 12-15V7z */
function shieldPolygon() {
  const pts = [[16, 2], [4, 7], [4, 15]];
  const cubic = (p0, p1, p2, p3, n = 24) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
                u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
  };
  cubic([4, 15], [4, 22.5], [9.1, 28.4], [16, 30]);
  cubic([16, 30], [22.9, 28.4], [28, 22.5], [28, 15]);
  pts.push([28, 7]);
  return pts;
}
const SHIELD = shieldPolygon();
const CHECK = [[11, 16], [14.5, 19.5], [21.5, 12]], CHECK_HALF = 1.3;   // stroke-width 2.6, bouts et angles arrondis

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function distSeg(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
const onCheck = (x, y) => distSeg(x, y, CHECK[0], CHECK[1]) <= CHECK_HALF || distSeg(x, y, CHECK[1], CHECK[2]) <= CHECK_HALF;

/* ---------- rastérisation (sur-échantillonnage 4 × 4) ---------- */
/* size : côté en pixels ; scale : part du côté occupée par le repère 32 × 32 ; bg : fond plein ou transparent */
function draw(size, scale, bg) {
  const px = new Uint8Array(size * size * 4);
  const unit = size * scale / 32, off = (size - 32 * unit) / 2, S = 4;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const ux = (x + (sx + 0.5) / S - off) / unit, uy = (y + (sy + 0.5) / S - off) / unit;
      if (!inPoly(ux, uy, SHIELD)) continue;
      let c;
      if (onCheck(ux, uy)) c = [255, 255, 255];
      else { const t = Math.max(0, Math.min(1, ((ux - 4) / 24 + (uy - 2) / 28) / 2)); c = C1.map((v, k) => v + (C2[k] - v) * t); }   // dégradé x1=0 y1=0 → x2=1 y2=1 sur la boîte du bouclier
      r += c[0]; g += c[1]; b += c[2]; a++;
    }
    const n = S * S, i = (y * size + x) * 4;
    if (bg) {   // composition sur le fond plein
      const k = a / n;
      px[i] = Math.round(a ? r / a * k + bg[0] * (1 - k) : bg[0]);
      px[i + 1] = Math.round(a ? g / a * k + bg[1] * (1 - k) : bg[1]);
      px[i + 2] = Math.round(a ? b / a * k + bg[2] * (1 - k) : bg[2]);
      px[i + 3] = 255;
    } else if (a) {
      px[i] = Math.round(r / a); px[i + 1] = Math.round(g / a); px[i + 2] = Math.round(b / a); px[i + 3] = Math.round(255 * a / n);
    }
  }
  return px;
}

/* ---------- encodeur PNG minimal (RGBA 8 bits, sans entrelacement) ---------- */
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function encodePNG(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;   // 8 bits, RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  /* « any » : le bouclier occupe presque tout le carré ; « maskable » : il tient dans le cercle sûr de 80 % (ici 58 % du côté). */
  const out = [['icon-192.png', 192, 0.94, null], ['icon-512.png', 512, 0.94, null], ['icon-maskable-192.png', 192, 0.58, BG], ['icon-maskable-512.png', 512, 0.58, BG]];
  for (const [name, size, scale, bg] of out) {
    const f = path.join(ROOT, 'images', name), png = encodePNG(size, draw(size, scale, bg));
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(png)) fs.writeFileSync(f, png);
    console.log(`${name} : ${size} × ${size}, ${png.length} octets`);
  }
}
