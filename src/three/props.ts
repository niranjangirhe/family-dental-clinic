import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Parts } from './engine';
import { C, gloss, metal, tissue } from './materials';

export const camera = (z: number, y = 0, aim = 0) => { const c = new THREE.PerspectiveCamera(26, 1, 0.1, 60); c.position.set(0, y, z); c.lookAt(0, aim, 0); return c; };
export const ease = (a: number, b: number, x: number) => THREE.MathUtils.smootherstep(x, a, b);
const PI = Math.PI;

const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
};
const ball = (r: number) => new THREE.SphereGeometry(r, 32, 24);

/** Titanium implant screw, top at y = 0. */
export function implantScrew() {
  const pts = [new THREE.Vector2(0.001, -2.2), new THREE.Vector2(0.17, -2.16)];
  for (let i = 0; i < 11; i++) { const y = -2.05 + i * 0.16, r = 0.24 + i * 0.019; pts.push(new THREE.Vector2(r, y), new THREE.Vector2(r + 0.1, y + 0.065), new THREE.Vector2(r + 0.105, y + 0.085), new THREE.Vector2(r + 0.01, y + 0.13)); }
  pts.push(new THREE.Vector2(0.46, -0.27), new THREE.Vector2(0.48, -0.24), new THREE.Vector2(0.48, -0.03), new THREE.Vector2(0.45, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0.2, -0.2), new THREE.Vector2(0.001, -0.2));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), metal(0xc2cbd8, 0.26)); m.castShadow = m.receiveShadow = true;
  return m;
}

const eyeX = 0.3;
/** Everything a character can wear or hold. `face` parts follow the gaze; `hand` parts sit in the raised hand. */
const outfits: Record<string, (o: { head: THREE.Group; face: THREE.Group; hand: THREE.Group }) => void> = {
  glasses({ face }) {
    const m = gloss(C.coral);
    for (const s of [-1, 1]) add(face, new THREE.TorusGeometry(0.215, 0.03, 14, 48), m, s * eyeX, 0.22, 0.8);
    add(face, new THREE.CapsuleGeometry(0.026, 0.12, 6, 12), m, 0, 0.25, 0.81).rotation.z = PI / 2;
  },
  shades({ face }) {
    const m = gloss(0x14183a, 0.08);
    for (const s of [-1, 1]) { const l = add(face, new RoundedBoxGeometry(0.46, 0.32, 0.09, 6, 0.1), m, s * 0.27, 0.23, 0.8); l.rotation.z = -s * 0.06; }
    add(face, new THREE.CapsuleGeometry(0.03, 0.5, 6, 12), m, 0, 0.34, 0.8).rotation.z = PI / 2;
  },
  cap({ head }) {
    add(head, new THREE.SphereGeometry(0.62, 48, 24, 0, PI * 2, 0, PI / 2), gloss(C.mint, 0.55), 0, 0.84, 0).scale.set(1.25, 0.82, 0.98);
    add(head, new THREE.CylinderGeometry(0.6, 0.6, 0.06, 48), gloss(C.sun, 0.55), 0, 0.87, 0.42).scale.set(1.05, 1, 0.9);
  },
  propeller({ head }) {
    outfits.cap({ head, face: head, hand: head });
    add(head, new THREE.CylinderGeometry(0.03, 0.03, 0.22, 12), gloss(C.coral), 0, 1.42, 0);
    const p = new THREE.Group(); p.name = 'spin'; p.position.y = 1.54; head.add(p);
    for (const s of [-1, 1]) { const b = add(p, ball(0.2), gloss(s < 0 ? C.coral : C.sky), s * 0.22, 0, 0); b.scale.set(1.2, 0.18, 0.5); b.rotation.x = s * 0.4; }
  },
  bow({ head }) {
    const m = gloss(C.coral, 0.45), b = new THREE.Group();
    for (const s of [-1, 1]) { const l = add(b, ball(0.2), m, s * 0.2); l.scale.set(1.15, 0.85, 0.5); l.rotation.z = s * 0.35; }
    add(b, ball(0.1), gloss(C.sun), 0, 0, 0.08); b.position.set(0.52, 1.08, 0.3); b.rotation.z = -0.25; head.add(b);
  },
  mirror({ head, hand }) {
    const band = add(head, new THREE.TorusGeometry(0.93, 0.055, 14, 72), gloss(C.ink, 0.5), 0, 0.72, 0); band.rotation.x = PI / 2 - 0.12; band.scale.set(1.04, 0.84, 1);
    const d = add(head, new THREE.CylinderGeometry(0.27, 0.27, 0.05, 48), metal(0xe8eef6, 0.08), 0, 0.92, 0.84); d.rotation.x = PI / 2 - 0.2;
    add(head, new THREE.TorusGeometry(0.27, 0.03, 12, 48), metal(0xaab6c6), 0, 0.92, 0.86).rotation.x = -0.2;
    // Mouth mirror in the hand.
    add(hand, new THREE.CapsuleGeometry(0.03, 0.75, 6, 12), metal(0xc9d2de), 0, 0.32, 0.12);
    add(hand, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 32), metal(0xf0f5fb, 0.05), 0, 0.82, 0.16).rotation.x = PI / 2 - 0.3;
  },
  foam({ head, hand }) {
    const m = gloss(0xeaf7ff, 0.12);
    [[0, 0.98, 0.15, 0.33], [-0.4, 1.02, 0.1, 0.27], [0.4, 1.03, 0.12, 0.29], [-0.16, 1.24, 0.05, 0.25], [0.2, 1.27, 0, 0.22], [0.02, 1.47, 0.02, 0.17], [-0.68, 0.94, 0.12, 0.16], [0.7, 0.95, 0.1, 0.17], [-0.2, 0.95, 0.5, 0.17], [0.24, 0.97, 0.48, 0.15], [0.46, 1.36, 0.1, 0.08], [-0.42, 1.42, 0.1, 0.07]].forEach(([x, y, z, r]) => add(head, ball(r), m, x, y, z));
    const b = toothbrush(); b.scale.setScalar(0.42); b.position.set(0, 0.62, 0.15); b.rotation.y = PI; hand.add(b);
  },
  hardhat({ head }) {
    const m = gloss(C.sun, 0.3);
    add(head, new THREE.SphereGeometry(0.66, 48, 24, 0, PI * 2, 0, PI / 2), m, 0, 0.82, 0).scale.set(1.24, 0.95, 1);
    add(head, new THREE.CylinderGeometry(0.72, 0.76, 0.07, 48), m, 0, 0.83, 0.1).scale.set(1.22, 1, 1.12);
    add(head, new THREE.TorusGeometry(0.66, 0.06, 12, 40, PI), m, 0, 0.82, 0).rotation.y = PI / 2;
  },
  headphones({ head }) {
    const m = gloss(C.ink, 0.35);
    const b = add(head, new THREE.TorusGeometry(1.05, 0.065, 14, 64, PI), m, 0, 0.28, 0); b.scale.y = 1.06;
    for (const s of [-1, 1]) { const c = add(head, new THREE.CylinderGeometry(0.29, 0.29, 0.2, 40), gloss(C.coral, 0.35), s * 1.0, 0.24, 0.04); c.rotation.z = PI / 2; add(head, new THREE.TorusGeometry(0.24, 0.07, 12, 40), m, s * 0.9, 0.24, 0.04).rotation.y = PI / 2; }
  },
  crown({ head }) {
    const g = metal(C.gold, 0.2);
    add(head, new THREE.CylinderGeometry(0.56, 0.5, 0.26, 48, 1, true), Object.assign(metal(C.gold, 0.2), { side: THREE.DoubleSide }), 0, 1.12, 0);
    add(head, new THREE.TorusGeometry(0.5, 0.05, 12, 56), g, 0, 1.0, 0).rotation.x = PI / 2;
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2 + 0.22, x = Math.sin(a) * 0.56, z = Math.cos(a) * 0.56; add(head, new THREE.ConeGeometry(0.15, 0.32, 4), g, x * 0.98, 1.36, z * 0.98).rotation.y = a; add(head, ball(0.055), gloss([C.coral, C.mint, C.sky][i % 3], 0.1), x, 1.55, z); }
  },
  suitcase({ hand }) {
    const c = new THREE.Group(); c.position.set(0.12, -0.42, 0.18); hand.add(c);
    add(c, new RoundedBoxGeometry(0.72, 0.52, 0.26, 6, 0.09), gloss(C.coral, 0.45));
    for (const x of [-0.2, 0.2]) add(c, new RoundedBoxGeometry(0.08, 0.54, 0.28, 4, 0.03), gloss(C.sun, 0.5), x);
    add(c, new THREE.TorusGeometry(0.12, 0.03, 10, 28, PI), gloss(C.ink), 0, 0.26);
  },
  implant({ hand }) { const s = implantScrew(); s.scale.setScalar(0.4); s.position.set(0, 0.62, 0.12); s.rotation.z = 0.12; hand.add(s); },
  aligner({ face }) {
    const wire = metal(0xb9c4d2);
    add(face, new RoundedBoxGeometry(0.5, 0.2, 0.08, 6, 0.08), gloss(C.white, 0.15), 0, -0.07, 0.76);
    for (let i = -2; i <= 2; i++) add(face, new RoundedBoxGeometry(0.05, 0.06, 0.04, 3, 0.012), wire, i * 0.092, -0.07, 0.82);
    add(face, new THREE.CapsuleGeometry(0.009, 0.42, 4, 8), wire, 0, -0.07, 0.825).rotation.z = PI / 2;
  },
  plaster({ head }) {
    const p = new THREE.Group(); p.position.set(0.52, 0.72, 0.66); p.rotation.set(-0.35, 0.35, -0.6); head.add(p);
    add(p, new RoundedBoxGeometry(0.58, 0.2, 0.06, 5, 0.028), gloss(0xf2b48c, 0.7)); add(p, new RoundedBoxGeometry(0.2, 0.17, 0.07, 4, 0.02), gloss(0xffd9bd, 0.8));
  },
};
export type Outfit = keyof typeof outfits;

/** A smiling tooth character with arms. */
export function buddy(parts: Parts, first?: string) {
  const root = new THREE.Group(), face = new THREE.Group(), ink = gloss(C.ink, 0.12), white = gloss(0xffffff, 0.1), skin = gloss(0xf6f3ee, 0.28);
  root.add(parts('buddy', tissue('porcelain')), face);
  const eyes = [-eyeX, eyeX].map((x) => {
    const e = new THREE.Group(); e.position.set(x, 0.22, 0.715); face.add(e);
    add(e, ball(0.135), ink).scale.set(0.82, 1.1, 0.5);
    add(e, ball(0.042), white, 0.034, 0.058, 0.055); add(e, ball(0.02), white, -0.035, -0.04, 0.062);
    add(face, ball(0.12), gloss(0xffa3ab, 0.7), x * 1.8, 0, 0.645).scale.set(1, 0.62, 0.3);
    return e;
  });
  const smile = new THREE.Group(); face.add(smile);
  const mouth = add(smile, new THREE.TorusGeometry(0.165, 0.034, 14, 36, PI), ink, 0, 0.05, 0.75); mouth.rotation.z = PI;
  for (const s of [-1, 1]) add(smile, ball(0.034), ink, s * 0.165, 0.05, 0.75);
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(), hand = new THREE.Group(); a.position.set(s * 0.86, -0.12, 0.12); root.add(a);
    add(a, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * 0.3, -0.06, 0.05), new THREE.Vector3(s * 0.42, 0.26, 0.12)), 20, 0.075, 14), skin);
    hand.position.set(s * 0.43, 0.32, 0.13); a.add(hand); add(hand, ball(0.135), skin); add(hand, ball(0.055), skin, -s * 0.11, 0.06, 0.05);
    return { a, hand };
  });
  const worn = new Map<string, THREE.Group[]>(); let current = '', pop = 1;
  const wear = (name = '') => {
    if (name === current) return;
    worn.get(current)?.forEach((g) => (g.visible = false));
    current = name; pop = 0;
    if (!outfits[name]) return;
    if (!worn.has(name)) {
      const head = new THREE.Group(), f = new THREE.Group(), h = new THREE.Group();
      outfits[name]({ head, face: f, hand: h }); root.add(head); face.add(f); arms[1].hand.add(h); worn.set(name, [head, f, h]);
    }
    worn.get(name)!.forEach((g) => (g.visible = true));
    smile.visible = name !== 'aligner';
  };
  if (first) { wear(first); pop = 1; }
  return {
    root, wear,
    /** Call each frame: gaze, blinking, arms and outfit changes. `wave` raises an arm. */
    live(t: number, dt: number, x: number, y: number, wave = 0) {
      face.position.set(x * 0.07, y * 0.05, 0);
      const shut = t % 3.7 < 0.12 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = shut));
      pop = Math.min(1, pop + dt * 2.6);
      const k = pop >= 1 ? 1 : 1 + 2.7 * (pop - 1) ** 3 + 1.7 * (pop - 1) ** 2;
      worn.get(current)?.forEach((g) => { g.scale.setScalar(Math.max(0.001, k)); const s = g.getObjectByName('spin'); if (s) s.rotation.y = t * 9; });
      const holds = current === 'suitcase' ? -1.35 : 0;
      arms[0].a.rotation.z = 0.35 + Math.sin(t * 1.9) * 0.1; arms[1].a.rotation.z = holds - 0.2 * (1 - wave) + Math.sin(t * 1.9 + 1) * 0.07 + wave * (0.35 + Math.sin(t * 8) * 0.28);
      if (holds) worn.get(current)![2].rotation.z = -arms[1].a.rotation.z;
    },
    spring: () => 1 + (1 - pop) * Math.sin(pop * 14) * 0.12,
  };
}

/** Toothbrush with its origin at the head; bristles point along -z. */
export function toothbrush() {
  const g = new THREE.Group(), body = gloss(C.white, 0.2), grip = gloss(C.coral, 0.3);
  add(g, new RoundedBoxGeometry(0.44, 1.1, 0.16, 8, 0.08), body, 0, 0, 0.1);
  const p = [[0.2, -0.45], [0.13, -0.62], [0.085, -0.95], [0.095, -1.2], [0.16, -1.4], [0.19, -1.8], [0.16, -2.3], [0.18, -2.8], [0.14, -3.05], [0.001, -3.12]].map(([r, y]) => new THREE.Vector2(r, y)).reverse();
  const curve = new THREE.SplineCurve(p).getPoints(60).map((v) => new THREE.Vector2(Math.max(0.001, v.x), v.y));
  add(g, new THREE.LatheGeometry(curve.filter((v) => v.y >= -1.33), 36), body, 0, 0, 0.1); add(g, new THREE.LatheGeometry(curve.filter((v) => v.y <= -1.28), 36), grip, 0, 0, 0.1);
  add(g, new THREE.TorusGeometry(0.135, 0.035, 12, 36), gloss(C.sun), 0, -1.31, 0.1).rotation.x = PI / 2;
  const geo = new THREE.CylinderGeometry(0.036, 0.042, 0.34, 10), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2), m = new THREE.Matrix4();
  [C.sky, 0xffffff, C.mint].forEach((c, k) => {
    const at: [number, number][] = [];
    for (let r = 0; r < 12; r++) for (let i = 0; i < 4; i++) if ((r < 3 || r > 8 ? 0 : i === 0 || i === 3 ? 1 : 2) === k) at.push([i, r]);
    const im = new THREE.InstancedMesh(geo, gloss(c, 0.6), at.length); im.castShadow = true;
    at.forEach(([i, r], n) => im.setMatrixAt(n, m.compose(new THREE.Vector3(-0.15 + i * 0.1, -0.46 + r * 0.084, -0.13 - (r % 2) * 0.02), q, new THREE.Vector3(1, 1, 1))));
    g.add(im);
  });
  return g;
}
