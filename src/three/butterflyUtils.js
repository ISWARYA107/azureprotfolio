import * as THREE from "three";

const TEXTURE_CACHE = new Map();
let SPARKLE_TEX_CACHE = null;
let DARK_BACKDROP_TEX_CACHE = null;

/**
 * Soft radial dark-obsidian contrast backdrop texture for high-visibility cursor mode.
 */
export function getDarkBackdropTexture() {
  if (DARK_BACKDROP_TEX_CACHE) return DARK_BACKDROP_TEX_CACHE;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(2, 10, 11, 0.92)");
  grad.addColorStop(0.45, "rgba(3, 18, 17, 0.58)");
  grad.addColorStop(1, "rgba(2, 10, 11, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  DARK_BACKDROP_TEX_CACHE = tex;
  return tex;
}

/**
 * Soft radial glow sprite texture for sparkling particle trails.
 */
export function getSparkleTexture() {
  if (SPARKLE_TEX_CACHE) return SPARKLE_TEX_CACHE;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.22, "rgba(255, 184, 216, 0.92)");
  grad.addColorStop(0.55, "rgba(255, 79, 163, 0.35)");
  grad.addColorStop(1, "rgba(255, 79, 163, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate 4-point star flare in the center
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.32, size * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  SPARKLE_TEX_CACHE = tex;
  return tex;
}

/**
 * Generates procedural iridescent wing color & alpha textures with delicate veins,
 * translucent membranes, and glowing neon edges.
 */
function getWingTextures(variant = "pink") {
  if (TEXTURE_CACHE.has(variant)) return TEXTURE_CACHE.get(variant);

  const w = 256;
  const h = 256;

  // Color + Emissive canvas
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");

  // Alpha transparency canvas (white = opaque, gray = translucent, black = cut)
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext("2d");

  const palettes = {
    pink: {
      inner: "#54E8D2",
      mid: "#FF4FA3",
      outer: "#FFB8D8",
      rim: "#FF2E93",
      vein: "rgba(6, 30, 28, 0.72)",
      spot: "#FFF0F7",
    },
    emerald: {
      inner: "#087F75",
      mid: "#54E8D2",
      outer: "#FF4FA3",
      rim: "#7BF5E2",
      vein: "rgba(4, 22, 20, 0.75)",
      spot: "#FFB8D8",
    },
    aurora: {
      inner: "#FF4FA3",
      mid: "#54E8D2",
      outer: "#FFB8D8",
      rim: "#FF4FA3",
      vein: "rgba(8, 28, 28, 0.68)",
      spot: "#FFFFFF",
    },
    cursor: {
      inner: "#18F2C0",
      mid: "#FF2E93",
      outer: "#FF70B8",
      rim: "#54E8D2",
      vein: "rgba(2, 10, 11, 0.92)",
      spot: "#FFFFFF",
    },
  };

  const p = palettes[variant] || palettes.pink;

  // Base radial iridescent fill radiating from the hinge (x=0, y=h*0.52)
  const grad = cCtx.createRadialGradient(12, h * 0.5, 8, w * 0.52, h * 0.45, w * 0.92);
  grad.addColorStop(0, p.inner);
  grad.addColorStop(0.38, p.mid);
  grad.addColorStop(0.75, p.outer);
  grad.addColorStop(1, p.rim);

  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  // Translucent glasswing membrane patches
  aCtx.fillStyle = "#CCCCCC";
  aCtx.fillRect(0, 0, w, h);

  const memGrad = aCtx.createRadialGradient(w * 0.48, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.7);
  memGrad.addColorStop(0, "rgba(185, 185, 185, 1)");
  memGrad.addColorStop(0.6, "rgba(215, 215, 215, 1)");
  memGrad.addColorStop(1, "rgba(255, 255, 255, 1)");
  aCtx.fillStyle = memGrad;
  aCtx.fillRect(0, 0, w, h);

  // Delicate butterfly wing veins radiating outward
  const veinTargets = [
    [0.95, 0.14],
    [0.98, 0.28],
    [0.95, 0.44],
    [0.88, 0.58],
    [0.78, 0.74],
    [0.62, 0.88],
    [0.42, 0.94],
  ];

  veinTargets.forEach(([tx, ty], idx) => {
    const endX = tx * w;
    const endY = ty * h;
    const cpX = w * 0.38;
    const cpY = h * (0.48 + (ty - 0.5) * 0.35);

    cCtx.strokeStyle = p.vein;
    cCtx.lineWidth = idx < 3 ? 3.2 : 2.4;
    cCtx.lineCap = "round";
    cCtx.beginPath();
    cCtx.moveTo(4, h * 0.52);
    cCtx.quadraticCurveTo(cpX, cpY, endX, endY);
    cCtx.stroke();

    // Opaque veins on alpha mask for crisp organic structure
    aCtx.strokeStyle = "#FFFFFF";
    aCtx.lineWidth = 3.5;
    aCtx.beginPath();
    aCtx.moveTo(4, h * 0.52);
    aCtx.quadraticCurveTo(cpX, cpY, endX, endY);
    aCtx.stroke();

    // Luminous sparkle dot near outer wing margin
    const dotX = endX * 0.87;
    const dotY = h * 0.52 + (endY - h * 0.52) * 0.87;
    cCtx.fillStyle = p.spot;
    cCtx.beginPath();
    cCtx.arc(dotX, dotY, 4.2, 0, Math.PI * 2);
    cCtx.fill();

    // Secondary smaller pearl spot
    cCtx.fillStyle = "rgba(255,255,255,0.72)";
    cCtx.beginPath();
    cCtx.arc(dotX - 18, dotY + (ty < 0.5 ? 6 : -6), 2.1, 0, Math.PI * 2);
    cCtx.fill();
  });

  // Glowing outer rim border highlight
  cCtx.strokeStyle =
    variant === "cursor" ? "rgba(84, 232, 210, 0.92)" : "rgba(255, 255, 255, 0.55)";
  cCtx.lineWidth = variant === "cursor" ? 7 : 5;
  cCtx.strokeRect(2, 2, w - 4, h - 4);

  if (variant === "cursor") {
    cCtx.strokeStyle = "rgba(255, 46, 147, 0.95)";
    cCtx.lineWidth = 3;
    cCtx.strokeRect(6, 6, w - 12, h - 12);
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.needsUpdate = true;

  const alphaTex = new THREE.CanvasTexture(alphaCanvas);
  alphaTex.needsUpdate = true;

  const result = { colorTex, alphaTex };
  TEXTURE_CACHE.set(variant, result);
  return result;
}

/**
 * Builds sculpted forewing or hindwing BufferGeometry with organic camber
 * and normalized [0..1] UVs mapped from hinge (u=0) to wingtip (u=1).
 */
function createSculptedWingGeometry(type = "fore") {
  const shape = new THREE.Shape();

  if (type === "fore") {
    // Forewing: graceful sweep from thorax hinge outward & upward
    shape.moveTo(0, 0.04);
    shape.bezierCurveTo(0.14, 0.34, 0.48, 0.56, 0.78, 0.44);
    shape.bezierCurveTo(0.95, 0.37, 0.98, 0.16, 0.84, 0.02);
    shape.bezierCurveTo(0.68, -0.1, 0.34, -0.1, 0.02, -0.02);
    shape.closePath();
  } else {
    // Hindwing: rounded lower sweep with subtle swallowtail curve
    shape.moveTo(0, 0.01);
    shape.bezierCurveTo(0.24, 0.04, 0.56, -0.04, 0.66, -0.2);
    shape.bezierCurveTo(0.72, -0.34, 0.54, -0.58, 0.34, -0.62);
    shape.bezierCurveTo(0.24, -0.64, 0.22, -0.52, 0.14, -0.44);
    shape.bezierCurveTo(0.05, -0.34, 0.01, -0.18, 0, -0.03);
    shape.closePath();
  }

  const geo = new THREE.ShapeGeometry(shape, 18);
  const pos = geo.attributes.position;

  // Normalize UVs and add natural 3D camber/cupping across span
  const uvs = new Float32Array(pos.count * 2);
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const spanX = Math.max(0.001, maxX - minX);
  const spanY = Math.max(0.001, maxY - minY);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x - minX) / spanX;
    const v = 1 - (y - minY) / spanY;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;

    // Gentle aerodynamic arch (z-camber)
    const arch = Math.sin(u * Math.PI) * 0.055 - u * u * 0.025;
    pos.setZ(i, arch);
  }

  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

let SHARED_FORE_GEO = null;
let SHARED_HIND_GEO = null;

function getWingGeometries() {
  if (!SHARED_FORE_GEO) SHARED_FORE_GEO = createSculptedWingGeometry("fore");
  if (!SHARED_HIND_GEO) SHARED_HIND_GEO = createSculptedWingGeometry("hind");
  return { foreGeo: SHARED_FORE_GEO, hindGeo: SHARED_HIND_GEO };
}

/**
 * Constructs a detailed 3D butterfly assembly with articulated fore/hind wings,
 * sculpted thorax, abdomen, head, curved antennae with glowing tips, and aura.
 */
export function createButterflyRig(
  variant = "pink",
  { scale = 1, emissiveIntensity = 0.85, cursorMode = false } = {}
) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const { foreGeo, hindGeo } = getWingGeometries();
  const { colorTex, alphaTex } = getWingTextures(variant);

  const wingMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    alphaMap: alphaTex,
    emissiveMap: colorTex,
    emissive: new THREE.Color(variant === "emerald" ? "#54E8D2" : "#FF4FA3"),
    emissiveIntensity,
    roughness: cursorMode ? 0.18 : 0.25,
    metalness: cursorMode ? 0.28 : 0.2,
    transparent: true,
    opacity: cursorMode ? 0.98 : 0.94,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Articulated wing pivot groups
  const rightForePivot = new THREE.Group();
  rightForePivot.position.set(0.025, 0.04, 0.02);
  const rightForeMesh = new THREE.Mesh(foreGeo, wingMat);
  rightForePivot.add(rightForeMesh);

  const leftForePivot = new THREE.Group();
  leftForePivot.position.set(-0.025, 0.04, 0.02);
  const leftForeMesh = new THREE.Mesh(foreGeo, wingMat);
  leftForeMesh.scale.x = -1;
  leftForePivot.add(leftForeMesh);

  const rightHindPivot = new THREE.Group();
  rightHindPivot.position.set(0.02, -0.02, 0.008);
  const rightHindMesh = new THREE.Mesh(hindGeo, wingMat);
  rightHindPivot.add(rightHindMesh);

  const leftHindPivot = new THREE.Group();
  leftHindPivot.position.set(-0.02, -0.02, 0.008);
  const leftHindMesh = new THREE.Mesh(hindGeo, wingMat);
  leftHindMesh.scale.x = -1;
  leftHindPivot.add(leftHindMesh);

  // Rotate wing plane so butterfly lies naturally in X-Z (wings spread left/right, head +Y or +Z)
  // Using local orientation: head toward +Y, dorsal up toward +Z
  bodyGroup.add(rightForePivot, leftForePivot, rightHindPivot, leftHindPivot);

  // Sculpted body materials
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#09211E",
    emissive: variant === "emerald" ? "#087F75" : "#4A1030",
    emissiveIntensity: 0.6,
    roughness: 0.4,
    metalness: 0.35,
  });

  const tipMat = new THREE.MeshBasicMaterial({
    color: variant === "emerald" ? "#54E8D2" : "#FFB8D8",
  });

  // Thorax
  const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.12, 6, 12), bodyMat);
  thorax.position.set(0, 0.02, 0.01);
  bodyGroup.add(thorax);

  // Tapered Abdomen
  const abdomen = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.24, 6, 12), bodyMat);
  abdomen.position.set(0, -0.18, -0.005);
  abdomen.rotation.x = 0.08;
  bodyGroup.add(abdomen);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), bodyMat);
  head.position.set(0, 0.125, 0.016);
  bodyGroup.add(head);

  // Curved Antennae
  const antMat = new THREE.MeshBasicMaterial({ color: "#FFB8D8" });
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.012, 0.145, 0.02),
      new THREE.Vector3(side * 0.05, 0.23, 0.055),
      new THREE.Vector3(side * 0.1, 0.3, 0.075),
    ]);
    const antGeo = new THREE.TubeGeometry(curve, 10, 0.0045, 5, false);
    const antMesh = new THREE.Mesh(antGeo, antMat);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), tipMat);
    tip.position.set(side * 0.1, 0.3, 0.075);
    bodyGroup.add(antMesh, tip);
  });

  // Soft glowing aura behind thorax
  const haloMat = new THREE.SpriteMaterial({
    map: getSparkleTexture(),
    color: variant === "emerald" ? "#54E8D2" : "#FF4FA3",
    transparent: true,
    opacity: cursorMode ? 0.65 : 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowHalo = new THREE.Sprite(haloMat);
  glowHalo.scale.set(cursorMode ? 1.38 : 0.95, cursorMode ? 1.38 : 0.95, 1);
  glowHalo.position.set(0, 0, -0.04);
  bodyGroup.add(glowHalo);

  // Optional dual emerald highlight + dark contrast halo for cursor visibility
  let emeraldHaloMat = null;
  let emeraldHalo = null;
  let contrastMat = null;
  let contrastHalo = null;

  if (cursorMode) {
    contrastMat = new THREE.SpriteMaterial({
      map: getDarkBackdropTexture(),
      color: "#020A0B",
      transparent: true,
      opacity: 0.38,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    contrastHalo = new THREE.Sprite(contrastMat);
    contrastHalo.scale.set(1.55, 1.55, 1);
    contrastHalo.position.set(0, 0, -0.07);
    bodyGroup.add(contrastHalo);

    emeraldHaloMat = new THREE.SpriteMaterial({
      map: getSparkleTexture(),
      color: "#22F5C8",
      transparent: true,
      opacity: 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    emeraldHalo = new THREE.Sprite(emeraldHaloMat);
    emeraldHalo.scale.set(0.92, 0.92, 1);
    emeraldHalo.position.set(0, 0.02, -0.02);
    bodyGroup.add(emeraldHalo);
  }

  return {
    root,
    bodyGroup,
    wingMat,
    haloMat,
    emeraldHaloMat,
    emeraldHalo,
    contrastMat,
    contrastHalo,
    rightForePivot,
    leftForePivot,
    rightHindPivot,
    leftHindPivot,
    glowHalo,
    dispose: () => {
      wingMat.dispose();
      bodyMat.dispose();
      tipMat.dispose();
      antMat.dispose();
      haloMat.dispose();
      if (emeraldHaloMat) emeraldHaloMat.dispose();
      if (contrastMat) contrastMat.dispose();
    },
  };
}

/**
 * Updates realistic asymmetric butterfly wing-flapping & counter-heave kinematics.
 */
export function updateButterflyFlap(rig, phase, amplitude = 0.88) {
  // Asymmetric beat: faster downstroke, slightly lingering upstroke for realism
  const s = Math.sin(phase);
  const foreAngle = s * amplitude + 0.18;
  const hindAngle = Math.sin(phase - 0.26) * (amplitude * 0.86) + 0.12;

  rig.rightForePivot.rotation.y = -foreAngle;
  rig.leftForePivot.rotation.y = foreAngle;

  rig.rightHindPivot.rotation.y = -hindAngle;
  rig.leftHindPivot.rotation.y = hindAngle;

  // Counter-heave on downstroke
  rig.bodyGroup.position.z = -s * 0.025;
}
