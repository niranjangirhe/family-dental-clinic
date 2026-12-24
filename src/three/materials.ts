import * as THREE from 'three';

export const C = { white: 0xfffefb, ink: 0x1d2350, sun: 0xffc02e, coral: 0xff5d66, mint: 0x14bfa3, sky: 0x6cc8f5, gold: 0xffc247 };
export const gloss = (color: number, roughness = 0.3) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.7, clearcoatRoughness: 0.12 });
export const metal = (color: number, roughness = 0.22) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

const noise = /* glsl */ `
varying vec3 vP;
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.55 + vn(p*2.1)*.29 + vn(p*4.3)*.16; }
`;

type Look = {
  rough: number; coat: number;
  /** Surface height, and colour variation, as GLSL using the point `p`. */
  height: string; albedo?: string;
  /** Tint at glancing angles, and light that seems to come from inside. */
  edge: number; edgeAmount: number; inner: number; innerAmount: number;
};
const looks: Record<string, Look> = {
  // Faint horizontal growth lines, bluish see-through edges.
  enamel: { rough: 0.24, coat: 1, height: 'fbm(p * 2.6) * .014 + fbm(p * vec3(5., 26., 5.)) * .0012', edge: 0xc9defa, edgeAmount: 0.5, inner: 0xffe3bd, innerAmount: 0.05 },
  // Fine tubules running outwards from the pulp.
  dentin: { rough: 0.5, coat: 0.25, height: 'vn(vec3(p.x * 6., p.y * 70., p.z * 6.)) * .0009 + fbm(p * 8.) * .004', albedo: 'mix(.965, 1.02, vn(vec3(p.x * 5., p.y * 62. + abs(p.x) * 14., p.z * 5.))) * mix(.95, 1.04, fbm(p * 3.))', edge: 0xffe9b4, edgeAmount: 0.35, inner: 0xffa733, innerAmount: 0.07 },
  cementum: { rough: 0.6, coat: 0.15, height: 'fbm(p * vec3(10., 5., 10.)) * .007', albedo: 'mix(.95, 1.04, fbm(p * vec3(6., 3., 6.)))', edge: 0xffe6c4, edgeAmount: 0.35, inner: 0xff9c5e, innerAmount: 0.05 },
  pulp: { rough: 0.28, coat: 1, height: 'fbm(p * 9.) * .02', albedo: 'mix(.78, 1.12, fbm(p * 6.))', edge: 0xff9aa0, edgeAmount: 0.45, inner: 0xff1f3d, innerAmount: 0.16 },
  bone: { rough: 0.62, coat: 0.2, height: 'fbm(p * 13.) * .012', albedo: 'mix(.88, 1.06, fbm(p * 7.))', edge: 0xfff3dc, edgeAmount: 0.3, inner: 0xff9a55, innerAmount: 0.05 },
  gum: { rough: 0.36, coat: 1, height: 'smoothstep(.35, .8, vn(p * 26.)) * -.006 + fbm(p * 5.) * .012', albedo: 'mix(.88, 1.08, fbm(p * 5.))', edge: 0xffc0c2, edgeAmount: 0.4, inner: 0xff3350, innerAmount: 0.12 },
  // The characters: smooth porcelain.
  porcelain: { rough: 0.27, coat: 1, height: '0.', edge: 0xd5e6fb, edgeAmount: 0.45, inner: 0xffe2cf, innerAmount: 0.06 },
};

/** Living-tissue look: baked colour and shading, fine relief, soft edges and a little inner light. */
export function tissue(kind: keyof typeof looks) {
  const k = looks[kind], m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: k.rough, clearcoat: k.coat, clearcoatRoughness: 0.08, ior: 1.5 });
  const pulse = { value: 0 };
  m.userData.pulse = pulse;
  m.customProgramCacheKey = () => kind;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uEdge: { value: new THREE.Color(k.edge) }, uInner: { value: new THREE.Color(k.inner) }, uPulse: pulse });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${noise}\nuniform vec3 uEdge, uInner; uniform float uPulse;\nfloat relief(vec3 p){ return ${k.height}; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 p = vP; diffuseColor.rgb *= ${k.albedo ?? '1.'}; }`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { float h = relief(vP); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * smoothstep(.12, .45, dot(normal, normalize(vViewPosition))); normal = normalize(abs(det) * normal - g); }
        float facing = saturate(dot(normal, normalize(vViewPosition)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .35 + uEdge * .65, pow(1. - facing, 2.2) * ${k.edgeAmount.toFixed(2)});`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += uInner * vColor.rgb * (${k.innerAmount.toFixed(3)} + uPulse) * (.4 + .6 * facing);`);
  };
  return m;
}

/** Soft shadow on the ground under a character. */
export function groundShadow(size = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2 * size, 1.7 * size), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { a: { value: 0.3 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float a; varying vec2 u; void main(){ float d = 1. - smoothstep(0., 1., length(u)); gl_FragColor = vec4(.1, .14, .32, a * d * d); }',
  }));
  m.rotation.x = -Math.PI / 2;
  return { mesh: m, set(height: number) { m.material.uniforms.a.value = 0.34 / (1 + height * 2.2); m.scale.setScalar(1 + height * 0.18); } };
}
