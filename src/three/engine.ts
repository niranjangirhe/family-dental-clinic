// One WebGL renderer draws every 3D stage, then copies each frame into that stage's own 2D canvas.
// Stages scroll with the page like images, and off-screen stages cost nothing.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export type Frame = { t: number; dt: number; p: number; x: number; y: number; /** Pointer position without smoothing. */ rawX: number; rawY: number; aspect: number };
export type StageScene = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(f: Frame): void;
  api?: StageApi;
};
export type StageApi = { wear(outfit: string): void };
export type Parts = (name: string, material: THREE.Material) => THREE.Group;
export type MakeScene = (parts: Parts, host: HTMLElement, onChange?: (left: number) => void) => StageScene;

type Stage = StageScene & {
  host: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  progress: () => number; p: number; x: number; y: number; tx: number; ty: number; visible: boolean; drawn: boolean;
};

let renderer: THREE.WebGLRenderer | undefined;
let env: THREE.Texture;
const models = new Map<string, Promise<THREE.Object3D>>();
const stages = new Set<Stage>();
let raf = 0, last = 0, clock = 0;

/** A photo studio: a grey room with soft boxes, so white teeth get real highlights and shading. */
function studio(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 d; void main(){ float h = smoothstep(-1., 1., d.y); gl_FragColor = vec4(mix(vec3(.50,.40,.38), vec3(.66,.76,.90), h) * mix(.62, 1.05, h), 1.); }',
  }));
  s.add(room);
  const box = (color: number, power: number, pos: [number, number, number], w: number, h: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, uniforms: { c: { value: new THREE.Color(color).multiplyScalar(power) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 c; varying vec2 u; void main(){ vec2 e = smoothstep(0., .22, u) * smoothstep(0., .22, 1. - u); gl_FragColor = vec4(c, e.x * e.y); }',
    }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  box(0xffffff, 7, [-5, 6, 6], 6, 5);
  box(0xfff1dc, 5, [8, 2, 1], 2.4, 9);
  box(0xd6ecff, 4.5, [-8, 0, -2], 2.4, 10);
  box(0xffffff, 3, [2, 9, -3], 9, 3);
  const g = new THREE.PMREMGenerator(r), tex = g.fromScene(s, 0.015).texture;
  g.dispose();
  return tex;
}

function setup() {
  if (renderer) return renderer;
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(1);
  renderer.setScissorTest(true);
  renderer.localClippingEnabled = true;
  env = studio(renderer);
  return renderer;
}

const loadModels = (file: string) => models.get(file) ?? models.set(file, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${import.meta.env.BASE_URL}models/${file}.glb`).then((g) => {
  // Undo the file's compression, so materials can use true positions for their surface patterns.
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const n of ['position', 'normal']) {
      const a = o.geometry.getAttribute(n), out = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) out.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
      o.geometry.setAttribute(n, new THREE.BufferAttribute(out, 3));
    }
    o.geometry.applyMatrix4(o.matrixWorld);
    o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
  });
  return g.scene;
})).get(file)!;

export async function mountStage(host: HTMLElement, canvas: HTMLCanvasElement, make: MakeScene, progress: () => number, onChange?: (left: number) => void, files = ['teeth']) {
  setup();
  const sources = await Promise.all(files.map(loadModels));
  const parts: Parts = (name, material) => {
    const node = sources.map((s) => s.getObjectByName(name)).find(Boolean)!.clone();
    node.traverse((o) => { if (o instanceof THREE.Mesh) { o.material = material; o.castShadow = o.receiveShadow = true; } });
    return new THREE.Group().add(node);
  };
  const made = make(parts, host, onChange);
  made.scene.environment = env;
  made.scene.environmentIntensity = 0.86;
  const key = new THREE.DirectionalLight(0xfff6ea, 2.1), cam = key.shadow.camera;
  key.position.set(-2.8, 5, 9);
  key.castShadow = true; key.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048);
  key.shadow.radius = 9; key.shadow.normalBias = 0.035; key.shadow.bias = -0.002; key.shadow.intensity = 0.7;
  cam.left = cam.bottom = -4.8; cam.right = cam.top = 4.8; cam.near = 1; cam.far = 22;
  made.scene.add(key);
  const s: Stage = { ...made, host, canvas, ctx: canvas.getContext('2d')!, progress, p: progress(), x: 0, y: 0, tx: 0, ty: 0, visible: false, drawn: false };

  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    s.tx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5);
    s.ty = THREE.MathUtils.clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1.5, 1.5);
  };
  addEventListener('pointermove', move, { passive: true });
  // Let the graphics driver build the shaders in the background, so the page stays responsive meanwhile.
  await renderer!.compileAsync(made.scene, made.camera);
  const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) start(); }, { rootMargin: '80px' });
  io.observe(host);
  stages.add(s);
  return {
    api: made.api,
    destroy() {
      stages.delete(s); io.disconnect(); removeEventListener('pointermove', move);
      // Model geometry is shared between stages; everything else belongs to this scene.
      const shared = new Set<THREE.BufferGeometry>();
      for (const s of sources) s.traverse((o) => { if (o instanceof THREE.Mesh) shared.add(o.geometry); });
      made.scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        if (!shared.has(o.geometry)) o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      key.dispose();
    },
  };
}

function start() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function tick(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now; clock += dt;
  const live = [...stages].filter((s) => s.visible);
  if (!live.length || document.hidden) { raf = 0; return; }
  raf = requestAnimationFrame(tick);

  const ratio = THREE.MathUtils.clamp(devicePixelRatio, 1.5, innerWidth < 800 ? 1.6 : 2);
  const r = renderer!, size = r.getSize(new THREE.Vector2());
  const dims = live.map((s) => [Math.round(s.host.clientWidth * ratio), Math.round(s.host.clientHeight * ratio)]);
  const W = Math.max(size.x, ...dims.map((d) => d[0])), H = Math.max(size.y, ...dims.map((d) => d[1]));
  if (W > size.x || H > size.y) r.setSize(W, H, false);

  live.forEach((s, i) => {
    const [w, h] = dims[i];
    if (!w || !h) return;
    if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
    s.p += (s.progress() - s.p) * (1 - Math.exp(-dt * 7));
    s.x += (s.tx - s.x) * (1 - Math.exp(-dt * 9));
    s.y += (s.ty - s.y) * (1 - Math.exp(-dt * 9));
    s.camera.aspect = w / h;
    s.camera.updateProjectionMatrix();
    s.update({ t: clock, dt, p: s.p, x: s.x, y: s.y, rawX: s.tx, rawY: s.ty, aspect: w / h });
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.render(s.scene, s.camera);
    s.ctx.clearRect(0, 0, w, h);
    s.ctx.drawImage(r.domElement, 0, H - h, w, h, 0, 0, w, h);
    if (!s.drawn) { s.drawn = true; s.host.dataset.ready = 'true'; }
  });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
