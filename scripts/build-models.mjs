// Generates public/models/teeth.glb and care.glb from signed distance fields (no third-party assets).
// Enamel, dentin, cementum and pulp are real nested solids; gum and spongy bone form a cut-away jaw.
// Colour variation and ambient occlusion are baked per vertex. Parts build in parallel.
// teeth.glb has the molar and the character; care.glb has the extra parts for the step-by-step treatment scenes.
// Run: npm run models, or npm run models -- care for one file.
import { writeFileSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const { max, min, abs, hypot, sin, cos } = Math;
const clamp = (x, a, b) => min(b, max(a, x));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
const roundBox = (x, y, z, hx, hy, hz, r) => {
  const qx = abs(x) - hx + r, qy = abs(y) - hy + r, qz = abs(z) - hz + r;
  return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
};
const cone = (x, y, z, a, b, r1, r2) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t);
};
const path = (x, y, z, pts, r1, r2) => { let d = 9; const n = pts.length - 1; for (let i = 0; i < n; i++) d = min(d, cone(x, y, z, pts[i], pts[i + 1], r1 + ((r2 - r1) * i) / n, r1 + ((r2 - r1) * (i + 1)) / n)); return d; };

// ---- Lower first molar. +z is the cheek side, +x the back of the mouth ----
// Roots follow a smooth curve and lean slightly backwards, as real ones do.
const curve = (s, t) => [s * (0.42 * (1 - t) ** 2 + 2 * 0.74 * t * (1 - t) + 0.52 * t * t) + 0.16 * t * t, -0.3 * (1 - t) ** 2 - 2 * 1.25 * t * (1 - t) - 2.35 * t * t, 0];
const N = 8, line = (s, end = 1, z = 0) => Array.from({ length: N + 1 }, (_, i) => { const p = curve(s, (i / N) * end); p[2] = z; return p; });
const ROOT = { a: line(-1), b: line(1) }, CANAL = { a: line(-1, 0.86), b: line(1, 0.86) }, FLUTE = { a: line(-1, 0.8, 0.66), b: line(1, 0.8, 0.66) };
// Four peaks, two at the front and two at the back. The back pair stands taller so all four show from the front.
const cusps = [[-0.46, 0.94, 0.38, 0.47], [0.46, 0.93, 0.38, 0.47], [-0.45, 1.06, -0.4, 0.45], [0.45, 1.05, -0.4, 0.45]];
// Grooves are drawn on the biting surface (x, z) and two run down the cheek side. They are shallow and closed: a healthy tooth has no pits.
const seg = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1); return hypot(x - a - u * t, z - b - v * t); };
const fissures = [[-0.72, 0.03, -0.3, -0.03], [-0.3, -0.03, 0.02, 0.03], [0.02, 0.03, 0.36, -0.03], [0.36, -0.03, 0.72, 0.02], [0.01, 0, 0.01, 0.95], [-0.01, 0, -0.01, -0.95], [-0.42, -0.02, -0.56, 0.16], [0.42, -0.03, 0.57, -0.18]];
function groove(x, y, z) {
  let d = 9; for (const f of fissures) d = min(d, seg(x, z, ...f));
  return 0.04 * Math.exp(-((d / 0.12) ** 2)) * step(z > 0.6 ? 0.42 : 0.7, 1.0, y);
}
function tooth(x, y, z) {
  const taper = 1 - 0.2 * step(0.62, -0.18, y) - 0.1 * step(0.7, 1.4, y), bulge = z > 0 ? 0.05 * step(0.7, 0.2, abs(y - 0.35)) : 0;
  let d = roundBox(x / taper, y - 0.52, z / (taper + bulge), 0.99, 0.72, 0.85, 0.5) * 0.86;
  for (const [cx, cy, cz, r] of cusps) d = smin(d, hypot(x - cx, y - cy, z - cz) - r, 0.2);
  d = smax(d, -(hypot(x, y - 1.86, z * 1.1) - 0.6), 0.3);
  d = smax(d, -(hypot(x, y - 1.8, (z - 0.55) * 0.55) - 0.46), 0.34); // valley between the front pair
  d = smax(d, -(hypot(x, y - 1.92, (z + 0.55) * 0.55) - 0.46), 0.34);
  d += groove(x, y, z);
  d = smin(d, cone(x, y, z * 0.92, [-0.3, -0.16, 0], [0.3, -0.16, 0], 0.55, 0.55), 0.22);
  let r = min(path(x, y, z * 0.74, ROOT.a, 0.42, 0.15), path(x, y, z * 0.74, ROOT.b, 0.42, 0.15));
  r = smax(r, -min(path(x, y, abs(z), FLUTE.a, 0.13, 0.36), path(x, y, abs(z), FLUTE.b, 0.13, 0.36)), 0.2); // long hollow down each root
  return smin(d, r, 0.17);
}
const neck = (x, z) => -0.14 + 0.13 * (x * x - 0.3) - 0.1 * abs(z);
function pulp(x, y, z) {
  let d = roundBox(x, y - 0.36, z, 0.46, 0.22, 0.32, 0.19);
  for (const [cx, , cz] of cusps) d = smin(d, cone(x, y, z, [cx * 0.72, 0.42, cz * 0.5], [cx * 0.86, 0.84, cz * 0.62], 0.12, 0.035), 0.12);
  for (const s of ['a', 'b']) { const p = CANAL[s][0]; d = smin(d, cone(x, y, z, [p[0] * 0.85, 0.25, 0], p, 0.17, 0.13), 0.14); d = smin(d, path(x, y, z, CANAL[s], 0.125, 0.04), 0.05); }
  return d;
}
const enamelT = (y) => 0.06 + 0.17 * step(-0.12, 0.65, y), CEM = 0.06, GAP = 0.01;
// Under the cusps the dentin rounds off instead of rising to sharp points.
const inner = (t, y) => smax(t + enamelT(y), y - 1.06, 0.34);
const enamel = (x, y, z) => { const t = tooth(x, y, z); return smax(smax(t, -inner(t, y), 0.015), neck(x, z) - y, 0.025); };
const cementum = (x, y, z) => { const t = tooth(x, y, z); return smax(smax(t, -(t + CEM), 0.012), y - neck(x, z) + GAP, 0.02); };
const dentin = (x, y, z) => { const t = tooth(x, y, z), k = step(-0.06, 0.06, y - neck(x, z)); return smax((t + CEM) * (1 - k) + inner(t, y) * k + GAP, -(pulp(x, y, z) - 0.012), 0.015); };
const back = (f) => (x, y, z) => smax(f(x, y, z), z, 0.012), front = (f) => (x, y, z) => smax(f(x, y, z), 0.004 - z, 0.012);
const crown = (x, y, z) => smax(tooth(x, y, z), -0.12 - y, 0.08);

// ---- Jaw, cut through the middle of the tooth ----
const ridge = (x) => -0.5 + 0.13 * step(0.75, 1.5, abs(x));
const jaw = (x, y, z) => roundBox(x, y + 1.78, z, 1.72, 1.5, 1.22, 0.24);
const bone = (x, y, z) => {
  const shell = smax(smax(jaw(x, y, z), y - ridge(x), 0.08), -(tooth(x, y, z) - 0.055), 0.04), u = x + 0.12 * sin(y * 3.1 + z * 2), v = y + 0.12 * sin(x * 2.7 + 1), w = z + 0.1 * sin(x * 3.3 + y * 2.2), k = 12.5;
  const web = 0.062 * (abs(sin(u * k) * cos(v * k) + sin(v * k) * cos(w * k) + sin(w * k) * cos(u * k)) - 0.5); // spongy bone
  const holes = smax(-web - 0.012, shell + 0.13, 0.04);
  return smax(smax(shell, -smax(holes, -0.42 - z, 0.03), 0.025), z, 0.012);
};
const gum = (x, y, z) => {
  const top = 0.05 + 0.2 * step(0.75, 1.45, abs(x)) - 0.05 * abs(z);
  const d = smax(roundBox(x, y + 0.5, z, 1.74, 1.1, 1.25, 0.22), y - top, 0.16);
  return smax(smax(smax(d, ridge(x) + 0.012 - y, 0.02), -(tooth(x, y, z) - 0.012), 0.06), z, 0.02);
};

// ---- Extra parts for the treatment scenes (care.glb) ----
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = step(0, 1, x - i), v = step(0, 1, y - j), w = step(0, 1, z - k); let r = 0; for (let c = 0; c < 8; c++) { const a = c & 1, b = (c >> 1) & 1, d = c >> 2; r += hash(i + a, j + b, k + d) * (a ? u : 1 - u) * (b ? v : 1 - v) * (d ? w : 1 - w); } return r; };

// A longer piece of jaw with room for three teeth, 2.12 apart, and some space behind the last one.
const SPAN = 2.12, between = (x) => abs(((abs(x) + SPAN / 2) % SPAN) - SPAN / 2);
const longBone = (x, y, z) => {
  const shell = smax(roundBox(x - 0.5, y + 1.95, z, 3.8, 1.5, 1.22, 0.24), y + 0.48, 0.08), u = x + 0.12 * sin(y * 3.1 + z * 2), v = y + 0.12 * sin(x * 2.7 + 1), w = z + 0.1 * sin(x * 3.3 + y * 2.2), k = 12.5;
  const web = 0.062 * (abs(sin(u * k) * cos(v * k) + sin(v * k) * cos(w * k) + sin(w * k) * cos(u * k)) - 0.5);
  return smax(smax(shell, -smax(smax(-web - 0.012, shell + 0.15, 0.04), -0.3 - z, 0.03), 0.025), z, 0.012);
};
const longGum = (x, y, z) => {
  const top = 0.02 + 0.14 * step(0.72, 1.06, between(x)) - 0.05 * abs(z);
  return smax(smax(smax(roundBox(x - 0.5, y + 0.5, z, 3.82, 1.1, 1.25, 0.22), y - top, 0.16), -0.468 - y, 0.02), z, 0.02);
};
// What fills the socket after a tooth comes out.
const clot = (x, y, z) => smax(smax(tooth(x, y, z) + 0.0, y + 0.12 + 0.05 * abs(x), 0.08), z + 0.02, 0.03);
const gumCap = (x, y, z) => smax(smax(smax(tooth(x, y, z) - 0.02, y - 0.04 + 0.05 * abs(z), 0.1), -0.5 - y, 0.05), z + 0.005, 0.02);
// A tooth broken off near the gum.
const breakLine = (x, y, z) => y - (0.2 + 0.2 * x + 0.16 * noise3(x * 4, 3, z * 4) - 0.12 * z);
const broken = (x, y, z) => smax(tooth(x, y, z), breakLine(x, y, z), 0.03);

// Root canal: the way in through the top, the piece that closes it, and the filling inside.
const access = (x, y, z) => roundBox(x, y - 1.1, z, 0.36 + 0.1 * step(0.5, 1.4, y), 0.85, 0.34, 0.12);
const rcEnamel = back((x, y, z) => smax(enamel(x, y, z), -access(x, y, z), 0.03)), rcDentin = back((x, y, z) => smax(dentin(x, y, z), -access(x, y, z), 0.03));
const rcPlug = back((x, y, z) => smax(tooth(x, y, z), smin(access(x, y, z), smax(pulp(x, y, z), 0.2 - y, 0.03), 0.05) + 0.006, 0.02));
const rcFill = (x, y, z) => { let d = min(path(x, y, z, CANAL.a, 0.13, 0.05), path(x, y, z, CANAL.b, 0.13, 0.05)); for (const c of ['a', 'b']) { const p = CANAL[c][0]; d = smin(d, cone(x, y, z, [p[0] * 0.8, 0.2, 0], p, 0.17, 0.13), 0.1); } return smax(d, y - 0.24, 0.05); };

// Filling: a hole along the grooves of the biting surface, the decay in it, and what replaces it.
const hole = (x, y, z) => smin(roundBox(x + 0.06, y - 1.06, z, 0.44, 0.56, 0.27, 0.2), roundBox(x - 0.16, y - 1.1, z - 0.05, 0.2, 0.52, 0.42, 0.18), 0.12);
const drilled = (x, y, z) => smax(tooth(x, y, z), -hole(x, y, z), 0.012);
const decay = (x, y, z) => smax(hole(x, y, z) - 0.015, tooth(x, y, z) + 0.07 + 0.12 * noise3(x * 5, y * 5, z * 5), 0.05);
const filling = (x, y, z) => smax(hole(x, y, z) - 0.014, tooth(x, y, z) - 0.006, 0.012);

// Upper front teeth. Each is built at the origin, biting edge down, then placed along the arch.
const front3 = (w, h, tip) => (x, y, z) => {
  const k = clamp(-y / h, 0, 1), sx = 0.8 + 0.2 * step(0, 0.62, k) - 0.05 * step(0.8, 1, k), sz = (1.05 - 0.72 * step(0.05, 1.05, k)) * (1 - 0.6 * step(0.02, 0.3, y)), zz = z - 0.1 * sin(Math.PI * min(1, k * 0.9 + 0.1)) + 0.05 * x * x;
  let d = roundBox(x / sx, y + h / 2 - 0.3, zz / sz, w / 2, h / 2 + 0.3, 0.33, 0.19) * 0.62;
  if (tip) d = smax(d, (-y - h + abs(x - 0.03) * tip) * 0.75, 0.14);
  d += 0.012 * Math.exp(-(((abs(x) - w * 0.17) / 0.07) ** 2)) * step(0.15, 0.6, k) * (z > 0 ? 1 : 0); // two faint hollows down the face
  return d;
};
const FRONT = { central: front3(0.88, 1.42, 0), lateral: front3(0.7, 1.24, 0.12), canine: front3(0.78, 1.42, 0.62), premolar: front3(0.72, 1.16, 0.5) };
const ARCH = [['central', 0.43], ['lateral', 1.195], ['canine', 1.9], ['premolar', 2.5]], bend = 0.17;
const placed = ARCH.flatMap(([n, x]) => [-1, 1].map((s) => { const a = Math.atan(2 * bend * x) * s; return { f: FRONT[n], x: s * x, z: -bend * x * x, c: cos(a), s: sin(a), m: s }; }));
const teethRow = (x, y, z, k = 0) => { let d = 9; for (const t of placed) { const u = x - t.x, w = z - t.z; if (abs(u) > 1.1) continue; const e = t.f((u * t.c - w * t.s) * t.m, y, u * t.s + w * t.c); d = k ? smin(d, e, k) : min(d, e); } return d; };
const archZ = (x, z) => (z + bend * x * x) / hypot(1, 2 * bend * x);
const papilla = (x) => { let n = 9; for (const t of placed) n = min(n, abs(x - t.x) / (abs(t.x) > 1.5 ? 0.3 : 0.4)); return step(0.35, 1.05, n); };
const archGum = (x, y, z) => {
  const p = papilla(x), q = p * step(0.55, -0.05, y), w = archZ(x, z), d = roundBox(x, y - 0.42, w, 3.05, 0.86, 0.52 - 0.07 * q - 0.1 * step(0.3, 1.2, y), 0.42);
  return smax(d, -0.03 - 0.3 * p - y + 0.02 * abs(w), 0.12);
};
const tartar = (x, y, z) => { const n = noise3(x * 7, y * 7, z * 7), p = papilla(x); return smax(smax(teethRow(x, y, z) - 0.02 - 0.075 * n, abs(y + 0.15 + 0.2 * p) - 0.16 - 0.14 * noise3(x * 3 + 9, 1, 2) - 0.06 * p, 0.05), -archZ(x, z), 0.03); };
const tray = (x, y, z) => { const d = teethRow(x, y, z, 0.14); return smax(smax(d - 0.135, -(d - 0.075), 0.012), y + 0.1 + 0.16 * papilla(x), 0.02); };

// ---- Friendly character tooth ----
function buddy(x, y, z) {
  const taper = 1 - 0.15 * step(0.6, -0.8, y);
  let d = roundBox(x / taper, y - 0.1, z / taper, 1.0, 0.85, 0.76, 0.64) * taper;
  for (const s of [-1, 1]) {
    d = smin(d, hypot(x - s * 0.48, y - 0.62, z * 0.92) - 0.48, 0.2);
    d = smin(d, cone(x, y, z, [s * 0.42, -0.5, 0], [s * 0.52, -1.2, 0], 0.41, 0.25), 0.16);
  }
  return smax(d, -cone(x, y, z, [0, 1.22, -0.7], [0, 1.22, 0.7], 0.05, 0.05), 0.2);
}

// ---- Baked colour ----
const rgb = (h) => [16, 8, 0].map((s) => ((h >> s) & 255) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const tone = {
  enamel: (x, y) => mix(mix(rgb(0xf9ecd2), rgb(0xfefaf1), step(-0.2, 0.42, y)), rgb(0xf8fbff), step(0.7, 1.35, y)),
  dentin: (x, y, z) => mix(rgb(0xf0b45e), rgb(0xffe3a4), step(0.0, 0.26, pulp(x, y, z))),
  cementum: (x, y) => mix(rgb(0xecc9a0), rgb(0xf8e2c2), step(-2.3, -0.4, y)),
  pulp: (x, y) => mix(rgb(0xc92c45), rgb(0xf0596b), step(-1.6, 0.6, y)),
  bone: (x, y, z) => mix(rgb(0xdfa67c), rgb(0xfdf1dc), step(-0.3, -0.02, z)),
  gum: (x, y) => mix(rgb(0xd9606d), rgb(0xf59aa0), step(-0.6, 0.2, y)),
  white: () => rgb(0xfdfcf9),
  // Whole teeth: cementum below the neck, enamel above, dentin wherever the inside is exposed.
  solid: (x, y, z) => { const t = tooth(x, y, z), e = y > neck(x, z); return mix(e ? tone.enamel(x, y) : tone.cementum(x, y), rgb(0xf3c983), step(e ? enamelT(y) - 0.02 : 0.03, e ? enamelT(y) + 0.02 : 0.05, -t)); },
  decay: (x, y, z) => mix(rgb(0x2e1a10), rgb(0x7a4a24), noise3(x * 9, y * 9, z * 9)),
  gutta: () => rgb(0xf08a5d),
  front: (x, y) => mix(mix(rgb(0xf5e6cb), rgb(0xfcf7ec), step(0.1, -0.6, y)), rgb(0xf8f9fa), step(-0.7, -1.4, y)),
  tartar: (x, y, z) => mix(rgb(0xa8752f), rgb(0xe6c987), noise3(x * 8, y * 8, z * 8)),
  frontGum: (x, y) => mix(rgb(0xf0929a), rgb(0xd9606d), step(-0.1, 1.2, y)),
};

// ---- Naive surface nets, then ambient occlusion sampled from the field ----
function mesh(f, lo, hi, h, color, ao) {
  const [nx, ny, nz] = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + 1), at = (i, j, k) => i + nx * (j + ny * k);
  const v = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const id = new Int32Array(v.length).fill(-1), pos = [], nor = [], col = [], idx = [];
  const C = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]), E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  const g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0;
    for (let c = 0; c < 8; c++) { g[c] = v[at(i + C[c][0], j + C[c][1], k + C[c][2])]; if (g[c] < 0) neg++; }
    if (!neg || neg === 8) continue;
    const s = [0, 0, 0]; let m = 0;
    for (const [a, b] of E) if (g[a] < 0 !== g[b] < 0) { const t = g[a] / (g[a] - g[b]); m++; for (let q = 0; q < 3; q++) s[q] += C[a][q] + (C[b][q] - C[a][q]) * t; }
    const x = lo[0] + (i + s[0] / m) * h, y = lo[1] + (j + s[1] / m) * h, z = lo[2] + (k + s[2] / m) * h, e = h * 0.5;
    let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
    const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    let occ = 0; for (let q = 1; q <= 5; q++) { const r = 0.055 * q; occ += max(0, r - f(x + a * r, y + b * r, z + c * r)) / 1.55 ** q; }
    const shade = clamp(1 - occ * ao, 0.18, 1);
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(a, b, c);
    // Creases stay warm rather than going grey.
    col.push(...color(x, y, z).map((q, n) => lin(q) * shade ** [0.75, 1, 1.15][n]), 1);
  }
  const D = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) for (let q = 0; q < 3; q++) {
    const a = v[at(i, j, k)] < 0, b = v[at(i + D[q][0], j + D[q][1], k + D[q][2])] < 0;
    if (a === b) continue;
    const u = D[(q + 1) % 3], w = D[(q + 2) % 3], c = (s, t) => id[at(i - s * u[0] - t * w[0], j - s * u[1] - t * w[1], k - s * u[2] - t * w[2])];
    const Q = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)];
    a ? idx.push(Q[0], Q[1], Q[2], Q[0], Q[2], Q[3]) : idx.push(Q[0], Q[2], Q[1], Q[0], Q[3], Q[2]);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint32Array(idx) };
}

// Vessels and nerves branch over the front of the pulp, half sunk into its surface.
async function vessels(kind) {
  const { CatmullRomCurve3, TubeGeometry, Vector3 } = await import('three');
  const { mergeGeometries } = await import('three/examples/jsm/utils/BufferGeometryUtils.js');
  const onPulp = (x, y) => { let z = 0.7; for (let i = 0; i < 60 && z > 0; i++) { const d = pulp(x, y, z); if (d < 0.002) return z; z -= max(0.004, d * 0.7); } return null; };
  const tubes = [], off = (kind - 1) * 0.042;
  const run = (pts, r) => {
    const p = pts.map(([x, y]) => { const z = onPulp(x, y); return z === null ? null : new Vector3(x, y, z + r * 0.25); }).filter(Boolean);
    if (p.length > 2) tubes.push(new TubeGeometry(new CatmullRomCurve3(p), p.length * 4, r, 7));
  };
  for (const [s, key] of [[-1, 'a'], [1, 'b']]) {
    const c = CANAL[key], trunk = [];
    for (let i = N; i >= 0; i--) trunk.push([c[i][0] + off * (1 - (i / N) * 0.75) + 0.008 * sin(i * 2.3 + kind), c[i][1]]);
    const x0 = c[0][0] + off;
    trunk.push([x0 * 0.98, -0.1], [x0 * 0.93, 0.08], [x0 * 0.86 + off * 0.5, 0.24]);
    run(trunk, 0.017);
    [[0.95, 0.7], [0.55, 0.5], [0.12, 0.42], [1.05, 0.46]].forEach(([tx, ty], i) => {
      const X = s * 0.43 * tx + off * 0.9, x1 = x0 * 0.86 + off * 0.5, Y = ty - kind * 0.035;
      run(Array.from({ length: 8 }, (_, q) => { const t = q / 7; return [x1 + (X - x1) * t + 0.022 * sin(t * 7 + i * 2 + kind * 1.7) * t, 0.2 + (Y - 0.2) * t ** 0.85 + 0.014 * sin(t * 9 + i)]; }), 0.0095);
    });
  }
  const g = mergeGeometries(tubes), n = g.attributes.position.count, tint = [0xc3122b, 0x3c62e0, 0xf7cf52][kind];
  const col = new Float32Array(n * 4); for (let i = 0; i < n; i++) col.set([...rgb(tint).map(lin), 1], i * 4);
  return { pos: g.attributes.position.array, nor: g.attributes.normal.array, col, idx: Uint32Array.from(g.index.array) };
}

const L = [-1.15, -2.6, -1.1], H = [1.15, 1.95, 1.15], h = 0.0245, JL = [-1.85, -3.4, -1.3], JH = [1.85, 0.4, 0.08];
// name: [field, low corner, high corner, cell size, colour, occlusion, fraction of triangles kept, largest shape error allowed]
const parts = {
  enamel: [enamel, [-1.15, -0.4, -1.1], H, 0.02, tone.enamel, 1.1, 0.3],
  dentinBack: [back(dentin), L, [1.15, 1.95, 0.05], h, tone.dentin, 0.75, 0.25], dentinFront: [front(dentin), [-1.15, -2.6, -0.05], H, h, tone.dentin, 0.75, 0.25],
  cementumBack: [back(cementum), L, [1.15, 0.15, 0.05], 0.0205, tone.cementum, 0.7, 0.25], cementumFront: [front(cementum), [-1.15, -2.6, -0.05], [1.15, 0.15, 1.1], 0.0205, tone.cementum, 0.7, 0.25],
  pulp: [pulp, [-1, -2.4, -0.6], [1, 1.1, 0.6], 0.021, tone.pulp, 1, 0.3],
  bone: [bone, JL, JH, 0.027, tone.bone, 1.5, 0.3], gum: [gum, [-1.85, -0.75, -1.4], [1.85, 0.45, 0.1], 0.027, tone.gum, 1, 0.3],
  crown: [crown, [-1.15, -0.3, -1.1], H, 0.03, tone.enamel, 1.1, 0.3],
  buddy: [buddy, [-1.3, -1.7, -1.05], [1.3, 1.35, 1.05], 0.036, tone.white, 0.4, 0.35],
};
const B = [-1.15, -2.6, -1.1], BH = [1.15, 1.95, 0.05], T = [-3.3, -1.75, -2.1], TH = [3.3, 0.35, 0.65];
const care = {
  longBone: [longBone, [-3.4, -3.55, -1.3], [4.4, -0.35, 0.06], 0.037, tone.bone, 1.5, 0.22, 0.0028], longGum: [longGum, [-3.4, -0.75, -1.4], [4.4, 0.35, 0.1], 0.04, tone.gum, 1, 0.3],
  gumCap: [gumCap, [-1.2, -0.6, -1.1], [1.2, 0.2, 0.06], 0.03, tone.gum, 0.6, 0.3], clot: [clot, [-1.1, -2.6, -0.9], [1.1, 0.1, 0.06], 0.03, tone.white, 0.6, 0.3], broken: [broken, [-1.15, -2.6, -1.1], [1.15, 0.7, 1.1], 0.028, tone.solid, 1, 0.3],
  rcEnamel: [rcEnamel, [-1.15, -0.4, -1.1], BH, 0.022, tone.enamel, 1, 0.3], rcDentin: [rcDentin, B, BH, 0.026, tone.dentin, 0.75, 0.25],
  rcPlug: [rcPlug, [-0.7, 0.3, -0.6], [0.7, 1.7, 0.05], 0.022, tone.solid, 0.4, 0.35], rcFill: [rcFill, [-1, -2.4, -0.3], [1, 0.4, 0.3], 0.02, tone.gutta, 0.5, 0.3],
  drilled: [drilled, L, H, 0.026, tone.solid, 1.1, 0.2, 0.002], decay: [decay, [-0.8, 0.3, -0.7], [0.8, 1.7, 0.7], 0.022, tone.decay, 0.8, 0.35], filling: [filling, [-0.8, 0.3, -0.7], [0.8, 1.7, 0.7], 0.02, tone.enamel, 0.5, 0.35],
  ...Object.fromEntries(Object.entries(FRONT).map(([n, f]) => [n, [f, [-0.6, -1.65, -0.5], [0.6, 0.7, 0.6], 0.022, tone.front, 0.7, 0.3]])),
  archGum: [archGum, [-3.2, -0.6, -2.2], [3.2, 1.7, 0.65], 0.036, tone.frontGum, 0.9, 0.3], tartar: [tartar, T, TH, 0.034, tone.tartar, 0.8, 0.3, 0.003], tray: [tray, T, TH, 0.03, tone.white, 0, 0.2, 0.003],
};

if (!isMainThread) {
  const [f, lo, hi, cell, color, ao] = parts[workerData] ?? care[workerData] ?? [];
  const m = f ? mesh(f, lo, hi, cell, color, ao) : await vessels(['artery', 'vein', 'nerve'].indexOf(workerData));
  parentPort.postMessage(m, Object.values(m).map((a) => a.buffer).filter((b, i, all) => all.indexOf(b) === i));
} else {
  const { Document, NodeIO } = await import('@gltf-transform/core');
  const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions');
  const { simplifyPrimitive, meshopt, weld } = await import('@gltf-transform/functions');
  const { MeshoptEncoder, MeshoptSimplifier } = await import('meshoptimizer');
  await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  for (const [file, set] of Object.entries({ teeth: { ...parts, artery: 0, vein: 0, nerve: 0 }, care })) {
    if (process.argv[2] && process.argv[2] !== file) continue;
    const names = Object.keys(set), built = {}, queue = [...names];
    await Promise.all(Array.from({ length: 6 }, async () => { // leave two cores free
      for (let n; (n = queue.shift()); ) built[n] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: n }).once('message', ok).once('error', no));
    }));
    const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(), acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
    for (const n of names) {
      const m = built[n], prim = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', m.pos)).setAttribute('NORMAL', acc('VEC3', m.nor)).setAttribute('COLOR_0', acc('VEC4', m.col)).setIndices(acc('SCALAR', m.idx));
      scene.addChild(doc.createNode(n).setMesh(doc.createMesh(n).addPrimitive(prim)));
    }
    await doc.transform(weld());
    for (const m of doc.getRoot().listMeshes()) if (set[m.getName()]) simplifyPrimitive(m.listPrimitives()[0], { simplifier: MeshoptSimplifier, ratio: set[m.getName()][6], error: set[m.getName()][7] ?? 0.0012 });
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    const out = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).writeBinary(doc);
    writeFileSync(new URL(`../public/models/${file}.glb`, import.meta.url), out);
    console.log(doc.getRoot().listMeshes().map((m) => `${m.getName()} ${m.listPrimitives()[0].getAttribute('POSITION').getCount()}`).join(', '));
    console.log(file, (out.length / 1024).toFixed(0), 'KB');
  }
}
