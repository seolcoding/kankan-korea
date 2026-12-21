// Coarse hex silhouettes of the real map, for the logo concepts.
// Reads web/data/tiles (the 1 km pointy-top grid the site draws) and folds the land cells into bigger hexes of
// `s` fine cells across; a coarse hex counts as land when at least `frac` of its area is land.
// Writes grid.json: { [name]: { s, cells: [{ x, y, p }] } } in fine-hex units (x = √3·(c + ½·(r&1)), y = 1.5·r),
// p = the province index most of its land belongs to.
// Run: node docs/brand/logo-concepts/src/grid.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const tiles = join(here, "../../../../web/data/tiles");
const M = JSON.parse(readFileSync(join(tiles, "manifest.json"), "utf8"));
const buf = readFileSync(join(tiles, M.core.file));
const part = {};
for (const p of M.core.parts) {
  const T = { int8: Int8Array, int16: Int16Array }[p.dtype];
  if (!T) continue;
  let a = new T(buf.buffer.slice(buf.byteOffset + p.offset, buf.byteOffset + p.offset + p.length * T.BYTES_PER_ELEMENT));
  if (p.encoding === "delta") { const c = new Int32Array(a.length); let s = 0; for (let k = 0; k < a.length; k++) c[k] = (s += a[k]); a = c; }
  part[p.key.replace(/_delta$/, "")] = a;
}
const SQ3 = Math.sqrt(3);
const land = [];
for (let k = 0; k < part.cells.length; k++) {
  const i = part.cells[k], r = Math.floor(i / M.cols), c = i % M.cols;
  land.push({ x: SQ3 * (c + 0.5 * (r & 1)), y: 1.5 * r, p: part.province[k] });
}

// pointy-top axial rounding at radius s
function coarse(s, frac, minY = -Infinity) {
  const bins = new Map();
  for (const t of land) {
    if (t.y < minY) continue;
    const q = ((SQ3 / 3) * t.x - t.y / 3) / s, r = ((2 / 3) * t.y) / s;
    let x = q, z = r, y = -x - z, rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
    const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
    if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
    const key = rx + "," + rz;
    let b = bins.get(key);
    if (!b) bins.set(key, (b = { q: rx, r: rz, n: 0, prov: {} }));
    b.n++; b.prov[t.p] = (b.prov[t.p] || 0) + 1;
  }
  const full = s * s; // fine cells per coarse hex (area ratio)
  const cells = [];
  for (const b of bins.values()) {
    if (b.n < frac * full) continue;
    const p = +Object.entries(b.prov).sort((a, c) => c[1] - a[1])[0][0];
    cells.push({ x: +(s * SQ3 * (b.q + b.r / 2)).toFixed(3), y: +(s * 1.5 * b.r).toFixed(3), p, q: b.q, r: b.r });
  }
  return { s, cells };
}

const out = {
  big: coarse(26, 0.42),    // ~14 rows tall: the symbol at 64 px and up
  sil: coarse(12, 0.45),    // ~30 rows, drawn merged: the solid silhouette for 16/32 px
};
for (const [k, v] of Object.entries(out)) console.log(k, v.cells.length, "cells");
writeFileSync(join(here, "grid.json"), JSON.stringify(out));
