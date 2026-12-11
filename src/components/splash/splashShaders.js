import * as THREE from "three";

/**
 * Deterministic seeded PRNG for pure, reproducible particle geometry.
 */
function createSeededRandom(seed = 4219) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Samples 3D particle target coordinates forming the "IS" monogram
 * using an offscreen 2D canvas.
 */
export function sampleISPoints(count = 1400) {
  const rand = createSeededRandom(9021);
  const targets = new Float32Array(count * 3);
  if (typeof document === "undefined") return targets;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return targets;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 178px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("IS", canvas.width / 2, canvas.height / 2 + 6);

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const coords = [];

  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;
      if (imgData[idx + 3] > 140) {
        const nx = (x / canvas.width - 0.5) * 2.55;
        const ny = (0.5 - y / canvas.height) * 1.28;
        coords.push(nx, ny);
      }
    }
  }

  const totalSamples = coords.length / 2;
  if (totalSamples === 0) return targets;

  for (let i = 0; i < count; i++) {
    const pick = Math.floor(rand() * totalSamples);
    const px = coords[pick * 2];
    const py = coords[pick * 2 + 1];
    const pz = (rand() - 0.5) * 0.16;
    targets[i * 3] = px;
    targets[i * 3 + 1] = py;
    targets[i * 3 + 2] = pz;
  }

  return targets;
}

export function buildGalaxyAttributes(count) {
  const rand = createSeededRandom(1337);
  const pos = new Float32Array(count * 3);
  const sc = new Float32Array(count);
  const ph = new Float32Array(count);
  const col = new Float32Array(count * 3);

  const palette = [
    PALETTE_THREE.cyan,
    PALETTE_THREE.emerald,
    PALETTE_THREE.neonPink,
    PALETTE_THREE.softPink,
  ];

  for (let i = 0; i < count; i++) {
    const radius = 1.6 + Math.pow(rand(), 0.7) * 9.5;
    const branchAngle = (i % 3) * ((Math.PI * 2) / 3);
    const spin = radius * 0.48;
    const angle = branchAngle + spin + (rand() - 0.5) * 0.9;

    pos[i * 3] = Math.cos(angle) * radius;
    pos[i * 3 + 1] = (rand() - 0.5) * 4.8;
    pos[i * 3 + 2] = Math.sin(angle) * radius - 1.5;

    sc[i] = 0.55 + rand() * 1.45;
    ph[i] = rand() * Math.PI * 2;

    const c = palette[i % palette.length];
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  return { positions: pos, scales: sc, phases: ph, colors: col };
}

export function buildMorphAttributes(morphCount) {
  const rand = createSeededRandom(7789);
  const start = new Float32Array(morphCount * 3);
  const target = sampleISPoints(morphCount);
  const col = new Float32Array(morphCount * 3);
  const ph = new Float32Array(morphCount);

  for (let i = 0; i < morphCount; i++) {
    const r = 2.4 + rand() * 4.5;
    const theta = rand() * Math.PI * 2;
    const phi = (rand() - 0.5) * Math.PI;
    start[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    start[i * 3 + 1] = Math.sin(phi) * r;
    start[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;

    ph[i] = rand() * Math.PI * 2;
    const isPink = i % 2 === 0;
    const c = isPink ? PALETTE_THREE.neonPink : PALETTE_THREE.cyan;
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }

  return { startPositions: start, targetPositions: target, colors: col, phases: ph };
}

export const galaxyVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWarp;
  uniform float uIntroFade;

  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    // Gentle spiral galaxy rotation
    float angle = uTime * (0.14 + 0.08 * aScale) + length(pos.xz) * 0.12;
    float s = sin(angle);
    float c = cos(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.8 + aPhase) * 0.18;

    // Portal warp speed rush on final transition
    pos.z += uWarp * (6.0 + aScale * 10.0);
    if (pos.z > 8.0) {
      pos.z = mod(pos.z + 8.0, 16.0) - 8.0;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(1.0, -mvPosition.z);
    // Simulated bokeh depth-of-field: distant particles soften & expand slightly
    float dofBlur = smoothstep(5.0, 14.0, depth);
    gl_PointSize = aScale * (26.0 + dofBlur * 18.0) * uPixelRatio / depth;

    float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + aPhase);
    vAlpha = uIntroFade * twinkle * (1.0 - dofBlur * 0.45);
  }
`;

export const galaxyFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    // Soft glowing radial bloom core
    float core = smoothstep(0.5, 0.04, dist);
    float halo = pow(core, 1.8);
    gl_FragColor = vec4(vColor, halo * vAlpha);
  }
`;

export const morphVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uScatter;
  uniform float uPixelRatio;
  uniform float uOpacity;

  attribute vec3 aTarget;
  attribute vec3 aColor;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Swirling start cloud
    float swirl = (1.0 - uMorph) * (uTime * 1.3 + aPhase);
    vec3 startPos = position;
    float cs = cos(swirl * 0.35);
    float sn = sin(swirl * 0.35);
    startPos.xz = mat2(cs, -sn, sn, cs) * startPos.xz;

    vec3 pos = mix(startPos, aTarget, smoothstep(0.0, 1.0, uMorph));

    // Subtle micro-shimmer when assembled
    pos.z += sin(uTime * 2.0 + aPhase) * 0.025 * uMorph;

    // Final portal burst outward
    vec3 radial = normalize(vec3(pos.xy, 0.2) + vec3(0.001));
    pos += radial * uScatter * (3.5 + mod(aPhase, 3.0));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(1.0, -mvPosition.z);
    gl_PointSize = (22.0 + 14.0 * uMorph) * uPixelRatio / depth;
    vAlpha = uOpacity * (0.75 + 0.25 * sin(uTime * 3.0 + aPhase));
  }
`;

export const morphFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.02, d), 1.6);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export const waveVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const waveFragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;

  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;

    float ring1 = exp(-pow((dist - uProgress * 1.15) * 11.0, 2.0));
    float ring2 = exp(-pow((dist - max(0.0, uProgress - 0.16) * 1.2) * 14.0, 2.0));

    float pulse = 0.7 + 0.3 * sin(uTime * 6.0);
    vec3 col = mix(uColorInner, uColorOuter, dist);
    float alpha = (ring1 * 0.85 + ring2 * 0.55) * (1.0 - smoothstep(0.75, 1.0, uProgress)) * pulse;

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const PALETTE_THREE = {
  emerald: new THREE.Color("#087F75"),
  cyan: new THREE.Color("#54E8D2"),
  neonPink: new THREE.Color("#FF4FA3"),
  softPink: new THREE.Color("#FFB8D8"),
};
