// Step-by-step treatment scenes. In each one, progress is the step number, starting at 0.
import * as THREE from 'three';
import type { MakeScene, Parts, StageScene } from './engine';
import { C, gloss, metal, tissue } from './materials';
import { camera, ease, implantScrew } from './props';

const { sin, cos, max, min, exp, PI } = Math;
/** 1 while the step is showing, falling to 0 on either side. */
const during = (p: number, a: number, b = a) => ease(a - 0.75, a - 0.25, p) * (1 - ease(b + 0.25, b + 0.75, p));
const show = (o: THREE.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(max(0.001, k)); };
const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; return m; };
/** Puts an object in a group that scales around the given point. */
const pivot = (o: THREE.Object3D, x: number, y: number, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); o.position.set(-x, -y, -z); g.add(o); return g; };

/** The shared set: something to turn by dragging, and a soft shadow behind it. */
function set(host: HTMLElement, z: number, wallZ = -2.1) {
  const scene = new THREE.Scene(), cam = camera(z), all = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16, color: 0x0b2925 }));
  wall.position.z = wallZ; wall.receiveShadow = true; scene.add(all, wall);
  let spin = 0, vel = 0, grab: number | null = null;
  host.addEventListener('pointerdown', (e) => { grab = e.clientX; });
  host.addEventListener('pointermove', (e) => { if (grab === null) return; vel = (e.clientX - grab) * 0.008; spin = THREE.MathUtils.clamp(spin + vel, -0.95, 0.95); grab = e.clientX; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) host.addEventListener(n, () => { grab = null; });
  return { scene, cam, all, turn(t: number, dt: number, x: number, y: number, tilt: number, yaw = 0) {
    if (grab === null) { spin += vel; vel *= exp(-dt * 4); spin *= exp(-dt * 0.9); }
    all.rotation.set(tilt - y * 0.05, yaw + sin(t * 0.5) * 0.08 + x * 0.12 + spin, 0);
  } };
}
const whole = (parts: Parts) => new THREE.Group().add(parts('enamel', tissue('enamel')), parts('cementumBack', tissue('cementum')), parts('cementumFront', tissue('cementum')));
const jaw = (parts: Parts) => new THREE.Group().add(parts('bone', tissue('bone')), parts('gum', tissue('gum')));
const longJaw = (parts: Parts) => new THREE.Group().add(parts('longBone', tissue('bone')), parts('longGum', tissue('gum')));

/** A handpiece pointing down, with its working tip at the origin. */
function handpiece(tip: 'bur' | 'light' | 'cup') {
  const g = new THREE.Group(), steel = metal(0xc9d2dc, 0.24), long = new THREE.Group();
  const profile = [[0.001, 0], [0.15, 0], [0.17, 0.06], [0.15, 0.5], [0.19, 1.1], [0.2, 2.6], [0.17, 2.9], [0.001, 2.9]].map(([r, y]) => new THREE.Vector2(r, y));
  long.add(mesh(new THREE.LatheGeometry(profile, 40), gloss(C.white, 0.25)), mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.1, 40), steel, 1.25));
  long.rotation.z = -1.05; long.position.set(0.05, 0.62, 0); g.add(long);
  if (tip === 'bur') g.add(mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.36, 36), steel, 0.6), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12), steel, 0.25), mesh(new THREE.CapsuleGeometry(0.05, 0.1, 6, 14), metal(0x8f9aa8, 0.5), 0.05));
  if (tip === 'cup') g.add(mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.36, 36), steel, 0.6), mesh(new THREE.CylinderGeometry(0.08, 0.17, 0.4, 32), gloss(C.mint, 0.5), 0.22));
  if (tip === 'light') {
    const glow = new THREE.MeshBasicMaterial({ color: 0x4aa8ff }), beam = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x5cb4ff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 0.05; g.add(mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.36, 36), steel, 0.58), mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 32), glow, 0.38), beam);
  }
  return g;
}
/** A ring of light that passes over something being scanned. */
function scanner(r: number) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x7fe3ff }), haze = new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 10, 90), m); ring.rotation.x = PI / 2;
  g.add(ring, new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.34, 80, 1, true), haze)); return g;
}

/** 0 infected, 1 opened, 2 cleaned, 3 filled, 4 crowned. The tooth is cut in half to show the canals. */
const rootcanal: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 12), pulpMat = tissue('pulp'), core = tissue('dentin');
  const pulp = pivot(parts('pulp', pulpMat), 0, 0.7), fill = pivot(parts('rcFill', tissue('cementum')), 0, 0.24), plug = pivot(parts('rcPlug', core), 0, 1.1), bad = pivot(parts('decay', tissue('cementum')), 0, 0.9), crown = parts('crown', tissue('enamel'));
  const sore = [-1, 1].map((s) => { const m = mesh(new THREE.SphereGeometry(0.2, 32, 24), gloss(0xe0313f, 0.35)); m.position.set(s * 0.52 + 0.16, -2.42, 0); return m; });
  const file = new THREE.Group(); // a fine hand file
  file.add(mesh(new THREE.CylinderGeometry(0.03, 0.012, 2.5, 12), metal(0xd5dce5, 0.3), 1.25), mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.55, 24), gloss(C.sun, 0.4), 2.75));
  for (let i = 0; i < 20; i++) { const r = mesh(new THREE.TorusGeometry(0.022 + i * 0.0006, 0.007, 6, 16), metal(0xaab4c0, 0.4), 0.1 + i * 0.085); r.rotation.x = PI / 2 + 0.35; file.add(r); }
  const drill = handpiece('bur');
  all.add(parts('rcEnamel', tissue('enamel')), parts('rcDentin', tissue('dentin')), parts('cementumBack', tissue('cementum')), pulp, fill, plug, bad, crown, file, drill, ...sore);
  const sick = new THREE.Color(0x8a4a4a), pale = new THREE.Color(0xffffff);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    turn(t, dt, x, y, 0.1, 0.12);
    const open = ease(0.3, 0.8, p), clean = ease(1.4, 1.95, p), filled = ease(2.35, 2.95, p), top = ease(3.3, 3.95, p), opening = during(p, 1), filing = during(p, 2);
    all.position.y = 0.36 - top * 0.05; cam.position.z = 12 + 1.7 * max(opening, filing);
    pulpMat.color.lerpColors(sick, pale, 0); pulpMat.userData.pulse.value = (1 - open) * 0.12 * (0.5 + 0.5 * sin(t * 4));
    pulp.visible = clean < 0.99; pulp.scale.set(1 - clean * 0.7, max(0.001, 1 - clean), 1 - clean * 0.7);
    show(bad, 1 - open); show(plug, open < 0.5 ? 1 - open * 2 : ease(2.7, 3.2, p));
    fill.visible = filled > 0.01; fill.scale.set(1, max(0.001, filled), 1);
    sore.forEach((s, i) => show(s, (1 - ease(1.6, 3.6, p)) * (1 + sin(t * 4 + i) * 0.08)));
    drill.visible = opening > 0.02; drill.position.set(sin(t * 3) * 0.12, 0.95 + sin(t * 2) * 0.12 + (1 - opening) * 3, 0.12); drill.scale.setScalar(0.9);
    const side = sin(t * 0.7) > 0 ? 1 : -1, stroke = Math.abs(sin(t * 0.7)) ** 0.5; file.visible = filing > 0.02;
    file.rotation.z = side * 0.13; file.position.set(side * 0.66, -1.95 + (1 - stroke) * 1.6 + sin(t * 9) * 0.07 + (1 - filing) * 3, 0.1);
    crown.visible = top > 0.01; crown.position.y = (1 - top) * 2.4; crown.scale.setScalar(1.025);
  } };
};

/** 0 a gap, 1 the post goes in, 2 bone heals around it, 3 the connector, 4 the crown. */
const implantSteps: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 13.2), S = 0.86, at = -0.4;
  const screw = implantScrew(), post = mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.85, 56), metal(C.gold, 0.25)), cap = mesh(new THREE.SphereGeometry(0.36, 40, 20, 0, PI * 2, 0, PI / 2), metal(0xd5dce5, 0.2)), crown = parts('crown', tissue('enamel'));
  screw.scale.setScalar(S);
  const grown = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.35, 12, 48), new THREE.MeshPhysicalMaterial({ color: 0xffd9a0, emissive: 0xff9a3d, emissiveIntensity: 0.35, roughness: 0.5, transparent: true, opacity: 0.4, depthWrite: false })); grown.position.y = -1.38;
  const left = whole(parts), right = whole(parts); left.position.x = -2.12; right.position.x = 2.12; right.scale.x = -1;
  all.add(longJaw(parts), left, right, screw, post, cap, crown, grown);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    turn(t, dt, x, y, 0.16);
    const down = ease(0.25, 0.95, p), heal = during(p, 2), join = ease(2.4, 2.95, p), top = ease(3.3, 3.95, p);
    all.position.y = 0.95; cam.position.z = 13.2;
    screw.visible = down > 0.01; screw.position.y = at + (1 - down) * 3.6; screw.rotation.y = -(1 - down) * 14;
    show(cap, during(p, 2)); cap.position.y = at; grown.visible = heal > 0.01; grown.scale.setScalar(max(0.001, (0.7 + 0.3 * heal) * (1 + sin(t * 2.4) * 0.02))); (grown.material as THREE.MeshPhysicalMaterial).opacity = heal * 0.42;
    post.visible = join > 0.01; post.position.y = at + 0.42 + (1 - join) * 2.4;
    crown.visible = top > 0.01; crown.position.y = -0.16 + (1 - top) * 2.6; crown.scale.set(0.97, 1.1, 0.97);
  } };
};

/** 0 numb, 1 loosen, 2 lift out, 3 clot, 4 healed. */
const extraction: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 12.6), tooth = whole(parts), clotMat = tissue('pulp'), clot = pivot(parts('clot', clotMat), 0, -1.6, -0.3);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 10, 80), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, depthWrite: false })); r.rotation.x = PI / 2; return r; });
  const fresh = new THREE.Color(0xd8283a), healed = new THREE.Color(0xf6dcbc);
  const cap = pivot(parts('gumCap', tissue('gum')), 0, -0.45, -0.4);
  all.add(jaw(parts), tooth, clot, cap, ...rings);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    turn(t, dt, x, y, 0.2);
    const loose = during(p, 1), up = ease(1.3, 2, p), gone = ease(2.3, 2.8, p), red = ease(2.45, 3, p), well = ease(3.3, 4, p);
    all.position.y = 0.95 - up * 1.4 + gone * 1.8; cam.position.z = 12.6 + 4.9 * up * (1 - gone);
    tooth.visible = gone < 0.98; tooth.position.y = up * 2.35 + gone * 3 + loose * 0.06; tooth.rotation.z = sin(t * 3.2) * 0.07 * loose + up * 0.12; tooth.rotation.x = sin(t * 2.3) * 0.04 * loose; tooth.scale.setScalar(max(0.001, 1 - gone));
    show(clot, red * (1 + 0.012 * sin(t * 3) * (1 - well))); clotMat.color.lerpColors(fresh, healed, well); clotMat.userData.pulse.value = 0.06 * (1 - well);
    cap.visible = well > 0.01; cap.scale.set(1, max(0.001, well), 1);
    rings.forEach((r, i) => { const k = (t * 0.45 + i / 3) % 1, a = 1 - ease(0.2, 0.7, p); r.visible = a > 0.01; r.position.y = 0.12; r.scale.setScalar(0.95 + k * 0.85); (r.material as THREE.MeshBasicMaterial).opacity = a * (1 - k) * 0.9; });
  } };
};

/** 0 a simple extraction, 1 a tooth broken at the gum, 2 a tilted wisdom tooth, 3 one lying flat. */
const wisdom: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 13.2), left = whole(parts), mid = whole(parts), last = whole(parts), stump = parts('broken', tissue('cementum'));
  left.position.x = -2.12; all.add(longJaw(parts), left, mid, last, stump);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    turn(t, dt, x, y, 0.16);
    const snap = during(p, 1), back = ease(1.3, 1.9, p), flat = ease(2.3, 2.95, p), lift = 1 - ease(0.2, 0.7, p);
    all.position.set(-1.35 * back, 1.0 - 0.75 * lift, 0); cam.position.z = 13.2 - 1.2 * back + lift * 1.2;
    mid.visible = snap < 0.5; mid.position.y = lift * (1.15 + 0.12 * sin(t * 1.4)); mid.rotation.z = lift * 0.07 * sin(t * 1.4);
    stump.visible = snap >= 0.5;
    last.scale.setScalar(0.84 - 0.1 * back);
    last.position.set(2.14 + 0.28 * back - 0.02 * flat, -0.02 - 0.72 * back - 0.72 * flat, 0); last.rotation.z = 0.72 * back + (PI / 2 - 0.72) * flat;
  } };
};

/** 0 decay, 1 cleaned out, 2 filled and set with light, 3 shaped and polished. */
const filling: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 10.6), bad = pivot(parts('decay', tissue('cementum')), 0, 0.55), fill = pivot(parts('filling', tissue('enamel')), 0, 0.5), drill = handpiece('bur'), light = handpiece('light'), cup = handpiece('cup');
  all.add(parts('drilled', tissue('enamel')), bad, fill, drill, light, cup);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    turn(t, dt, x, y, 0.72, -0.2); all.position.y = 0.12;
    const cut = during(p, 1), set = during(p, 2), shine = during(p, 3), full = ease(1.4, 1.9, p);
    cam.position.z = 10.6 + 1.6 * max(cut, set, shine);
    show(bad, 1 - ease(0.45, 1, p)); fill.visible = full > 0.01; fill.scale.set(0.9 + 0.1 * full, max(0.001, full), 0.9 + 0.1 * full);
    drill.visible = cut > 0.02; drill.position.set(-0.05 + sin(t * 2.6) * 0.26, 0.72 + (1 - cut) * 3, cos(t * 3.1) * 0.12);
    light.visible = set > 0.02; light.position.set(0, 1.55 + (1 - set) * 3, 0);
    cup.visible = shine > 0.02; cup.position.set(sin(t * 1.7) * 0.4, 1.08 + (1 - shine) * 3, sin(t * 2.3) * 0.2);
  } };
};

/** 0 a weak tooth, 1 shaped, 2 scanned, 3 the crown is made, 4 fixed in place. */
const crowning: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 13), skin = tissue('enamel'), flat = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), plane = new THREE.Plane();
  skin.clippingPlanes = [plane]; skin.clipShadows = true;
  const weak = parts('drilled', skin), bad = pivot(parts('decay', tissue('cementum')), 0, 0.55), stump = new THREE.Group().add(parts('dentinBack', tissue('dentin')), parts('dentinFront', tissue('dentin'))), crown = parts('crown', tissue('enamel')), drill = handpiece('bur'), scan = scanner(1.5);
  all.add(jaw(parts), weak, bad, stump, crown, drill, scan);
  return { scene, camera: cam, update({ t, dt, p, x, y }) {
    const shape = ease(0.3, 1, p), cutting = during(p, 1), scanning = during(p, 2), made = ease(2.35, 2.95, p), on = ease(3.3, 3.95, p);
    turn(t, dt, x, y, 0.62 - 0.38 * shape);
    all.position.y = 0.75 - 1.05 * made * (1 - on); cam.position.z = 12.8 + max(1.3 * cutting, 3.4 * made * (1 - on));
    show(bad, 1 - ease(0.2, 0.5, p)); stump.visible = shape > 0.05; stump.scale.setScalar(0.995);
    flat.constant = 1.75 - shape * 1.83; all.updateMatrixWorld(); plane.copy(flat).applyMatrix4(all.matrixWorld);
    drill.visible = cutting > 0.02; drill.position.set(0.75 + sin(t * 1.8) * 0.18, 0.75 + sin(t * 2.7) * 0.25 + (1 - cutting) * 3, 0.62);
    scan.visible = scanning > 0.02; scan.position.y = 0.45 + sin(t * 1.8) * 0.75; scan.scale.setScalar(max(0.001, scanning));
    crown.visible = made > 0.01; crown.position.y = 1.55 * (1 - on) + (1 - made) * 2.4 + sin(t * 1.4) * 0.05 * (1 - on); crown.rotation.y = (1 - made) * 2; crown.scale.setScalar(1.01);
  } };
};

// Where each front tooth belongs, and how far out of line it starts: [part, x, sideways, forward, turn, tilt].
const row: [string, number, number, number, number, number][] = [
  ['central', -0.43, 0.07, 0.13, 0.34, -0.05], ['central', 0.43, -0.06, -0.08, 0.22, 0.07], ['lateral', -1.195, 0.1, -0.24, -0.3, 0.1], ['lateral', 1.195, -0.08, 0.17, -0.42, -0.08],
  ['canine', -1.9, 0, 0.14, 0.2, -0.1], ['canine', 1.9, 0, 0.12, 0.25, 0.12], ['premolar', -2.5, 0, 0, 0.12, 0], ['premolar', 2.5, 0, -0.06, -0.14, 0]];
/** Far enough back to fit the whole arch, whatever the shape of the picture. */
const fitArch = (aspect: number) => 6.75 / 2 / Math.tan((13 * PI) / 180) / min(aspect, 1.5);
function arch(parts: Parts) {
  const g = new THREE.Group(), white = tissue('enamel');
  const teeth = row.map(([name, x, dx, dz, ry, rz]) => { const o = parts(name, white), a = Math.atan(0.34 * x); o.scale.x = Math.sign(x); g.add(o); return { o, x, z: -0.17 * x * x, a, dx, dz, ry, rz }; });
  g.add(parts('archGum', tissue('gum')));
  return { g, white, /** 0 is straight, 1 is as crooked as it gets. */ crook(k: number) { for (const q of teeth) { q.o.position.set(q.x + q.dx * k, 0, q.z + q.dz * k); q.o.rotation.set(0, q.a + q.ry * k, q.rz * k); } } };
}

/** 0 tartar at the gumline, 1 scaled off, 2 polished, 3 clean. */
const cleaning: MakeScene = (parts, host) => {
  const { scene, cam, all, turn } = set(host, 14.4, -3), teeth = arch(parts), mat = tissue('cementum'), flat = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), plane = new THREE.Plane();
  mat.clippingPlanes = [plane]; teeth.crook(0);
  const scaler = new THREE.Group(), steel = metal(0xd2dae3, 0.2); // a curved tip on a slim handle
  scaler.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, -0.16, 0.18), new THREE.Vector3(0.16, -0.55, 0.3), new THREE.Vector3(0.3, -0.95, 0.34)]), 40, 0.035, 12), steel));
  const grip = mesh(new THREE.CapsuleGeometry(0.13, 2.1, 10, 32), gloss(C.white, 0.25)); grip.position.set(0.82, -2.0, 0.36); grip.rotation.z = 0.45; scaler.add(grip);
  const cup = handpiece('cup'); cup.rotation.x = PI / 2 + 0.2; const holder = new THREE.Group().add(cup);
  const foam = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xf2fbff, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.65 })); all.add(m); return { m, i }; });
  all.add(teeth.g, parts('tartar', mat), scaler, holder);
  const dull = new THREE.Color(0xf6e6c8), bright = new THREE.Color(0xffffff); let edge = -3.4;
  return { scene, camera: cam, update({ t, dt, p, x, y, aspect }) {
    turn(t, dt, x, y, -0.04); all.position.y = 0.15; cam.position.z = fitArch(aspect);
    // The scaler works across at a steady speed, however quickly the step was chosen.
    const goal = p > 0.4 ? 3.4 : -3.4; edge = p < 0.4 || p > 1.6 ? edge + (goal - edge) * (1 - exp(-dt * 6)) : min(goal, edge + dt * 2.3);
    flat.constant = -edge; all.updateMatrixWorld(); plane.copy(flat).applyMatrix4(all.matrixWorld);
    const working = during(p, 1), polish = during(p, 2), ex = THREE.MathUtils.clamp(edge, -2.7, 2.7), px = sin(t * 0.9) * 1.9;
    scaler.visible = working > 0.02; scaler.position.set(ex, -0.22 + sin(t * 14) * 0.03 - (1 - working) * 3, 0.42 - 0.17 * ex * ex);
    holder.visible = polish > 0.02; holder.position.set(px, -0.7 + sin(t * 2.6) * 0.2, 0.4 - 0.17 * px * px + (1 - polish) * 3); holder.rotation.y = Math.atan(0.34 * px);
    foam.forEach(({ m, i }) => { const k = (t * 0.6 + i / 16) % 1, a = i * 2.4; show(m, polish * 0.11 * sin(k * PI) * (0.6 + (i % 4) * 0.25)); m.position.set(px + Math.cos(a) * 0.45 * (0.4 + k), -0.7 + sin(a) * 0.4 * (0.4 + k), 0.55 - 0.17 * px * px); });
    teeth.white.color.lerpColors(dull, bright, ease(1.4, 2.6, p));
  } };
};

/** 0 crowded, 1 scanned, 2 the tray goes on, 3 the teeth move, 4 straight. */
const aligner: MakeScene = (parts, host): StageScene => {
  const { scene, cam, all, turn } = set(host, 14.4, -3), teeth = arch(parts), scan = scanner(1);
  const tray = parts('tray', new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.42, depthWrite: false }));
  tray.traverse((o) => { o.castShadow = o.receiveShadow = false; }); scan.rotation.z = PI / 2; scan.scale.setScalar(1.9);
  all.add(teeth.g, tray, scan);
  return { scene, camera: cam, update({ t, dt, p, x, y, aspect }) {
    turn(t, dt, x, y, 0.04); all.position.y = 0.15; cam.position.z = fitArch(aspect);
    const scanning = during(p, 1), on = ease(1.3, 1.95, p), off = ease(3.35, 3.95, p);
    teeth.crook(1 - 0.45 * ease(1.7, 2.2, p) - 0.55 * ease(2.3, 3.3, p));
    scan.visible = scanning > 0.02; scan.scale.setScalar(max(0.001, scanning * 1.9)); scan.position.set(sin(t * 1.1) * 2.6, -0.1, -0.6);
    tray.visible = on > 0.01 && off < 0.99; tray.position.y = -(1 - on) * 2.4 - off * 2.4; tray.position.z = (1 - on + off) * 0.6;
  } };
};

export const careScenes = { rootcanal, implantSteps, extraction, wisdom, filling, crowning, cleaning, aligner };
export type CareName = keyof typeof careScenes;
