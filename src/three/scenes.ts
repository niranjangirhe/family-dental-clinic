import * as THREE from 'three';
import type { CareName } from './care';
import type { MakeScene } from './engine';
import { C, gloss, groundShadow, tissue } from './materials';
import { buddy, camera, ease, implantScrew, toothbrush } from './props';

/** Progress: 0 whole, 1 enamel lifts, 2 dentin opens, 3 pulp, 4 rooted in the jaw, 5 still at home there. */
const tooth: MakeScene = (parts, host) => {
  const scene = new THREE.Scene(), cam = camera(10), all = new THREE.Group(), hinge = new THREE.Group();
  const dentin = tissue('dentin'), cement = tissue('cementum'), pulpMat = tissue('pulp'), thread = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1 });
  const enamel = parts('enamel', tissue('enamel')), pulp = parts('pulp', pulpMat), jaw = new THREE.Group().add(parts('bone', tissue('bone')), parts('gum', tissue('gum')));
  pulp.add(...['artery', 'vein', 'nerve'].map((n) => parts(n, thread)));
  const front = new THREE.Group().add(parts('dentinFront', dentin), parts('cementumFront', cement));
  front.position.x = -1.06; hinge.position.x = 1.06; hinge.add(front);
  all.add(enamel, parts('dentinBack', dentin), parts('cementumBack', cement), pulp, hinge, jaw);
  // Soft shadow on the coloured disc behind the tooth.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.17, color: 0x0b2925 })); wall.position.z = -1.45; wall.receiveShadow = true;
  scene.add(all, wall);
  let spin = 0, vel = 0, grab: number | null = null;
  host.addEventListener('pointerdown', (e) => { grab = e.clientX; });
  host.addEventListener('pointermove', (e) => { if (grab === null) return; vel = (e.clientX - grab) * 0.011; spin += vel; grab = e.clientX; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) host.addEventListener(n, () => { grab = null; });
  return {
    scene, camera: cam,
    update({ t, dt, p, x, y }) {
      const close = 1 - ease(3.12, 3.72, p), lift = ease(0.3, 0.95, p) * close, open = ease(1.3, 1.95, p) * close;
      const pulpOut = ease(2.4, 2.95, p) * (1 - ease(3.02, 3.3, p)), home = ease(3.45, 4, p);
      if (grab === null) { spin += vel; vel *= Math.exp(-dt * 4); spin *= Math.exp(-dt * 0.9); }
      const calm = (1 - open * 0.85) * (1 - home * 0.7);
      all.position.set(-1.06 * open, 0.42 - 0.44 * lift + 0.46 * home + Math.sin(t * 1.3) * 0.04 * (1 - home), 0);
      all.rotation.set(0.32 - lift * 0.06 - open * 0.12 - home * 0.1 - y * 0.05, (Math.sin(t * 0.5) * 0.14 - 0.5) * calm + x * 0.12 + spin, Math.sin(t * 0.8) * 0.025 * (1 - home));
      enamel.position.y = lift * 1.36; enamel.rotation.z = lift * 0.05;
      hinge.rotation.y = open * Math.PI * 0.965;
      pulp.position.z = pulpOut * 0.62; pulp.scale.setScalar(1 + pulpOut * 0.06);
      pulpMat.userData.pulse.value = pulpOut * (0.1 + 0.1 * Math.max(0, Math.sin(t * 5)) ** 3);
      jaw.visible = home > 0.002; jaw.scale.setScalar(0.72 + 0.28 * home); jaw.position.set(0, (1 - home) * -4.6, (1 - home) * -0.5);
      cam.position.z = 10 + 3.7 * lift + 1.7 * open + 3.1 * home;
    },
  };
};

type Member = { wear?: string; x: number; size: number; wave?: boolean };
/** A row of characters that bounce, follow the pointer, and hop when tapped. */
const crowd = (members: Member[], z: number, width: number, camY = 0.8): MakeScene => (parts, host) => {
  const scene = new THREE.Scene(), cam = camera(z, camY, -0.05);
  const who = members.map((m, i) => { const b = buddy(parts, m.wear), s = groundShadow(m.size * 0.9); b.root.position.x = m.x; s.mesh.position.set(m.x, -1.62, 0); scene.add(b.root, s.mesh); return { ...b, ...m, s, i, hop: 0 }; });
  host.addEventListener('pointerdown', (e) => {
    const r = host.getBoundingClientRect(), px = (((e.clientX - r.left) / r.width) * 2 - 1) * width / 2;
    who.reduce((a, b) => (Math.abs(b.x - px) < Math.abs(a.x - px) ? b : a)).hop = 1;
  });
  return {
    scene, camera: cam,
    update({ t, dt, p, x, y, aspect }) {
      cam.position.z = Math.max(z, width / aspect / 2 / Math.tan((13 * Math.PI) / 180));
      for (const w of who) {
        w.hop = Math.max(0, w.hop - dt * 1.4);
        const inn = ease(0.06 + w.i * 0.04, 0.26 + w.i * 0.04, p), beat = Math.abs(Math.sin(t * 1.7 + w.i * 0.9)) * 0.13 + Math.sin(w.hop * Math.PI) * 0.8 + (1 - inn) * 2.2;
        w.root.visible = w.s.mesh.visible = inn > 0.01;
        const grow = w.size * (0.4 + 0.6 * inn), sq = Math.min(beat, 0.5) * 0.12;
        w.root.position.y = -1.6 + grow * 1.42 + beat; w.root.scale.set(grow * (1.03 - sq), grow * (0.97 + sq), grow);
        w.root.rotation.set(-y * 0.1, x * 0.35 - w.x * 0.04, Math.sin(t * 1.7 + w.i) * 0.04);
        w.s.set(beat); w.live(t + w.i * 1.1, dt, x, y, w.wave || w.hop > 0 ? 1 : 0);
      }
    },
  };
};

/** One character on its own. With `api.wear` it changes outfit. */
const solo = (wear: string, wave = false): MakeScene => (parts, host) => {
  const scene = new THREE.Scene(), cam = camera(10.4, 0.9, 0.12), b = buddy(parts, wear), s = groundShadow(1.35);
  s.mesh.position.y = -2.0; scene.add(b.root, s.mesh);
  let hop = 0; host.addEventListener('pointerdown', () => { hop = 1; });
  return {
    scene, camera: cam, api: { wear(o) { b.wear(o); hop = Math.max(hop, 0.55); } },
    update({ t, dt, x, y }) {
      hop = Math.max(0, hop - dt * 1.5);
      const beat = Math.abs(Math.sin(t * 1.6)) * 0.1 + Math.sin(hop * Math.PI) * 0.55, sq = b.spring();
      b.root.position.y = -0.03 + beat; b.root.scale.set(1.4 / sq, 1.4 * sq, 1.4);
      b.root.rotation.set(-y * 0.1, x * 0.35 - 0.12, Math.sin(t * 1.6) * 0.035);
      s.set(beat); b.live(t, dt, x, y, wave ? 1 : 0);
    },
  };
};

/** Twelve months in a ring; two of them, half a year apart, are checkups. */
const months: MakeScene = (parts) => {
  const scene = new THREE.Scene(), cam = camera(15.6), ring = new THREE.Group(), R = 2.25; scene.add(ring);
  const pale = new THREE.Color(0xd3e4f4), lit = new THREE.Color(C.mint);
  const at = (i: number) => new THREE.Vector3(Math.sin((i / 12) * Math.PI * 2) * R, Math.cos((i / 12) * Math.PI * 2) * R, 0);
  const beads = Array.from({ length: 12 }, (_, i) => {
    const b = i % 6 ? null : buddy(parts, i ? 'bow' : 'glasses'), mat = gloss(0xffffff, 0.18);
    const o = b ? b.root : new THREE.Mesh(new THREE.SphereGeometry(0.29, 48, 32), mat);
    if (!b) o.castShadow = o.receiveShadow = true;
    o.position.copy(at(i)); ring.add(o); return { b, o, i, mat };
  });
  const brush = toothbrush(); brush.scale.setScalar(0.36); scene.add(brush);
  return {
    scene, camera: cam,
    update({ t, dt, p, x, y }) {
      const m = ease(0.2, 0.82, p) * 12;
      ring.rotation.set(-y * 0.12, x * 0.18, 0); brush.rotation.copy(ring.rotation);
      for (const { b, o, i, mat } of beads) {
        const done = THREE.MathUtils.clamp(m - i + 0.4, 0, 1), near = Math.max(0, 1 - Math.abs(m - i) * 1.2);
        if (b) { o.scale.setScalar(0.62 + near * 0.12 + done * 0.05); o.rotation.z = Math.sin(t * 6) * 0.1 * near; b.live(t + i, dt, x, y, near); }
        else { mat.color.lerpColors(pale, lit, done); o.scale.setScalar(0.85 + near * 0.35 + done * 0.1); }
      }
      brush.position.copy(at(m)).applyEuler(ring.rotation); brush.position.z += 0.95; brush.position.x += Math.sin(t * 9) * 0.05;
      brush.rotation.z = -(m / 12) * Math.PI * 2 + Math.PI;
    },
  };
};

const kids: MakeScene = (parts, host, onChange) => {
  const scene = new THREE.Scene(), cam = camera(10.4), hero = buddy(parts), pivot = new THREE.Group(), S = 1.5;
  pivot.add(hero.root); pivot.scale.setScalar(S); pivot.position.y = 0.15; scene.add(pivot); pivot.updateMatrixWorld(true);
  const brush = toothbrush(); brush.rotation.z = -0.5; brush.scale.setScalar(0.78); scene.add(brush);
  const ray = new THREE.Raycaster(), colors = [0x8a63d2, C.mint, C.coral, C.sky];
  const bugs = [[-0.62, 0.75], [0.05, 0.6], [0.66, 0.72], [-0.8, -0.3], [0.8, -0.35], [-0.32, -0.4], [0.35, -0.45], [-0.5, -1.05]].map(([x, y], i) => {
    ray.set(new THREE.Vector3(x * S, y * S + 0.15, 6), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(hero.root, true)[0], g = new THREE.Group(), skin = gloss(colors[i % 4], 0.3);
    g.position.set(x, y, hit ? hit.point.z / S + 0.04 : 0.7);
    const part = (r: number, m: THREE.Material, px: number, py: number, pz: number) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
    part(0.13, skin, 0, 0, 0).scale.set(1.15, 0.9, 0.8);
    for (const s of [-1, 1]) {
      part(0.045, gloss(C.white, 0.1), s * 0.05, 0.04, 0.09); part(0.022, gloss(C.ink, 0.1), s * 0.05, 0.04, 0.125);
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.08, 4, 8), skin); a.position.set(s * 0.07, 0.15, 0); a.rotation.z = -s * 0.4; g.add(a); part(0.026, skin, s * 0.09, 0.205, 0);
    }
    pivot.add(g); return { g, gone: 0, dead: false, i };
  });
  const bubble = new THREE.MeshPhysicalMaterial({ color: 0xeaf8ff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.6 });
  const foam = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bubble); m.visible = false; scene.add(m); return { m, life: 0, v: new THREE.Vector3(), r: 0 }; });
  const v = new THREE.Vector3(), goal = new THREE.Vector3(1.6, -0.4, 1.9);
  let n = 0, party = 0, rest = 0, until = 0, clock = 0;
  const left = () => bugs.filter((b) => !b.dead).length;
  const pop = (b: (typeof bugs)[number]) => {
    b.dead = true; b.g.getWorldPosition(v);
    for (let k = 0; k < 6; k++) { const f = foam[n++ % foam.length]; f.life = 1; f.r = 0.07 + Math.random() * 0.13; f.m.position.copy(v); f.v.set((Math.random() - 0.5) * 1.8, 0.7 + Math.random() * 1.5, 0.6 + Math.random()); }
    if (!left()) { party = 1.6; rest = 6; }
    onChange?.(left());
  };
  // A finger lifts between strokes, so touch keeps brushing for a moment afterwards.
  const use = (e: PointerEvent) => { until = clock + (e.pointerType === 'mouse' ? 1e9 : 0.7); };
  for (const k of ['pointerenter', 'pointermove', 'pointerdown'] as const) host.addEventListener(k, use);
  host.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') until = 0; });
  return {
    scene, camera: cam,
    update({ t, dt, x, y, rawX, rawY }) {
      clock += dt; party = Math.max(0, party - dt);
      const using = clock < until;
      if (!left() && (rest -= dt) <= 0) { bugs.forEach((b) => { b.dead = false; }); onChange?.(bugs.length); } // the bugs come back for another round
      hero.live(t, dt, x, y, party > 0 ? 1 : 0);
      pivot.rotation.set(-y * 0.06, x * 0.12 + (party > 0 ? ease(0, 1.6, 1.6 - party) * Math.PI * 2 : 0), Math.sin(t * 1.2) * 0.03);
      pivot.position.y = 0.15 + Math.abs(Math.sin(party * 4)) * 0.4 * Math.min(1, party); pivot.updateMatrixWorld();
      if (using) goal.set(rawX * 2.0, rawY * 2.0, 1.65); else goal.set(1.55, -0.3 + Math.sin(t) * 0.1, 1.9);
      const fromX = brush.position.x, fromY = brush.position.y;
      brush.position.lerp(goal, 1 - Math.exp(-dt * (using ? 32 : 8))); if (using) brush.position.x += Math.sin(t * 30) * 0.02;
      for (const b of bugs) {
        b.gone += ((b.dead ? 1 : 0) - b.gone) * (1 - Math.exp(-dt * 14));
        b.g.scale.setScalar(Math.max(0.0001, 1 - b.gone)); b.g.visible = b.gone < 0.98; b.g.rotation.z = Math.sin(t * 5 + b.i * 2) * 0.2;
        if (using && !b.dead) { b.g.getWorldPosition(v); 
          // Test the whole stroke since the last frame, so fast sweeps do not skip over a bug.
          const dx = brush.position.x - fromX, dy = brush.position.y - fromY, k = THREE.MathUtils.clamp(((v.x - fromX) * dx + (v.y - fromY) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1);
          if (Math.hypot(v.x - fromX - dx * k, v.y - fromY - dy * k) < 0.5) pop(b);
        }
      }
      for (const f of foam) { f.m.visible = f.life > 0; if (f.life > 0) { f.life -= dt * 0.8; f.m.position.addScaledVector(f.v, dt); f.m.scale.setScalar(Math.max(0.0001, f.r * Math.min(1, f.life * 3))); } }
    },
  };
};

const implant: MakeScene = (parts) => {
  const scene = new THREE.Scene(), cam = camera(13.4), g = new THREE.Group(); scene.add(g);
  const screw = implantScrew(), post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.8, 56), new THREE.MeshStandardMaterial({ color: C.gold, metalness: 1, roughness: 0.25 })); post.castShadow = true;
  const crown = parts('crown', tissue('enamel')); g.add(screw, post, crown);
  return {
    scene, camera: cam,
    // 0 the crown, 1 the connector, 2 the post. The part being described grows a little.
    update({ t, p, x, y }) {
      const on = (i: number) => 1 + 0.13 * Math.max(0, 1 - Math.abs(p - i));
      g.position.y = -0.1; g.rotation.set(0.22 - y * 0.08, t * 0.35 + x * 0.3, 0);
      crown.position.y = 1.05 + Math.sin(t * 1.1) * 0.04; post.position.y = 0.62; screw.position.y = -0.35;
      crown.scale.setScalar(on(0)); post.scale.setScalar(on(1)); screw.scale.setScalar(on(2));
    },
  };
};

const base = {
  tooth, months, kids, implant,
  family: crowd([{ wear: 'glasses', x: -3.1, size: 1.08 }, { x: -0.72, size: 1.22, wave: true }, { wear: 'bow', x: 1.62, size: 0.9 }, { wear: 'propeller', x: 3.3, size: 0.6 }], 12, 10.4),
  lost: solo('plaster'),
};
export type SceneName = keyof typeof base | CareName;

/** Finds a scene and the model files it needs. The treatment scenes load only on the pages that use them. */
export async function loadScene(name: SceneName): Promise<{ make: MakeScene; files: string[] }> {
  if (name in base) return { make: base[name as keyof typeof base], files: ['teeth'] };
  const { careScenes } = await import('./care');
  return { make: careScenes[name as CareName], files: ['teeth', 'care'] };
}
