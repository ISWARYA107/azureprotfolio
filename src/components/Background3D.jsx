import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import {
  createButterflyRig,
  getSparkleTexture,
  updateButterflyFlap,
} from "../three/butterflyUtils";

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Generates randomized closed smooth 3D Bezier-like CatmullRom flight paths
 * across the entire viewport so butterflies sweep through every section.
 */
function buildButterflyPaths(count) {
  const variants = ["pink", "emerald", "aurora", "pink", "emerald", "pink", "aurora", "emerald"];
  const items = [];

  for (let i = 0; i < count; i++) {
    const seed = i * 1.6180339;
    const radiusX = 4.2 + ((i * 1.37) % 2.8);
    const radiusY = 2.1 + ((i * 0.91) % 1.9);
    const baseZ = -2.2 + ((i * 0.73) % 3.1);
    const dir = i % 2 === 0 ? 1 : -1;

    const pts = [];
    const numPts = 7;
    for (let k = 0; k < numPts; k++) {
      const ang = (k / numPts) * Math.PI * 2 * dir + seed;
      const wobble = Math.sin(k * 2.1 + seed) * 1.15;
      pts.push(
        new THREE.Vector3(
          Math.cos(ang) * radiusX + Math.sin(ang * 2 + seed) * 0.9,
          Math.sin(ang) * radiusY + wobble * 0.55,
          baseZ + Math.cos(ang * 2 + seed) * 0.95
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    items.push({
      id: i,
      curve,
      variant: variants[i % variants.length],
      speed: 0.042 + ((i * 0.013) % 0.036),
      offset: (i / count + 0.13) % 1,
      scale: 0.25 + ((i * 0.047) % 0.14),
      flapRate: 8.2 + ((i * 1.7) % 4.4),
      hoverFreq: 0.9 + (i % 3) * 0.45,
    });
  }
  return items;
}

function GlobalButterfly({ config, reducedMotion, onEmitTrail }) {
  const groupRef = useRef(null);
  const rig = useMemo(
    () =>
      createButterflyRig(config.variant, {
        scale: config.scale,
        emissiveIntensity: 0.92,
      }),
    [config.variant, config.scale]
  );

  const localState = useRef({
    t: config.offset,
    flapPhase: config.id * 1.4,
    trailTimer: 0,
    prevPos: new THREE.Vector3(),
    initialized: false,
  });

  useEffect(() => {
    const host = groupRef.current;
    if (!host) return;
    host.add(rig.root);
    return () => {
      host.remove(rig.root);
      rig.dispose();
    };
  }, [rig]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const elapsed = state.clock.getElapsedTime();
    const s = localState.current;

    // Gentle hover slowdown cycles for natural butterfly flight
    const hoverMod = reducedMotion
      ? 0
      : 0.65 + 0.35 * Math.sin(elapsed * config.hoverFreq + config.id * 2.1);

    if (!reducedMotion) {
      s.t = (s.t + dt * config.speed * hoverMod) % 1;
    }

    const pos = config.curve.getPointAt(s.t);
    const lookAheadT = (s.t + 0.015) % 1;
    const nextPos = config.curve.getPointAt(lookAheadT);

    // Subtle vertical hover bobbing
    const bobY = reducedMotion ? 0 : Math.sin(elapsed * 2.1 + config.id) * 0.14;
    const scrollShift =
      typeof window !== "undefined" ? ((window.scrollY || 0) % 900) * 0.00045 : 0;

    const finalX = pos.x;
    const finalY = pos.y + bobY + Math.sin(scrollShift + config.id) * 0.18;
    const finalZ = pos.z;

    rig.root.position.set(finalX, finalY, finalZ);

    // Orient smoothly along Bezier tangent with gentle banking
    const tangent = new THREE.Vector3().subVectors(nextPos, pos).normalize();
    const heading = Math.atan2(tangent.y, tangent.x) - Math.PI / 2;
    const bank = Math.sin(elapsed * 1.8 + config.id) * 0.22;
    rig.root.rotation.set(0.45 + tangent.z * 0.35, bank, heading);

    // Wing flap (slows slightly when gliding/hovering)
    if (!reducedMotion) {
      s.flapPhase += dt * (config.flapRate + hoverMod * 3.2);
      updateButterflyFlap(rig, s.flapPhase, 0.88);
    } else {
      updateButterflyFlap(rig, 0.7, 0.55);
    }

    // Emit sparkling particle trail along flight path
    if (!reducedMotion && onEmitTrail) {
      s.trailTimer += dt;
      if (s.trailTimer > 0.065) {
        s.trailTimer = 0;
        onEmitTrail(
          finalX - tangent.x * 0.12,
          finalY - tangent.y * 0.12,
          finalZ - tangent.z * 0.12,
          config.variant
        );
      }
    }

    if (!s.initialized) {
      s.prevPos.set(finalX, finalY, finalZ);
      s.initialized = true;
    }
  });

  return <group ref={groupRef} />;
}

const MAX_TRAIL = 180;

function GlobalButterflyFlock({ isMobile, reducedMotion }) {
  const flockGroupRef = useRef(null);
  const count = isMobile ? 4 : 8;
  const configs = useMemo(() => buildButterflyPaths(count), [count]);

  const pointsRef = useRef(null);
  const trailStateRef = useRef(null);

  const trailMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: getSparkleTexture() },
          uPixelRatio: {
            value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1,
          },
        },
        vertexShader: `
          attribute float aSize;
          attribute float aAlpha;
          varying vec3 vColor;
          varying float vAlpha;
          uniform float uPixelRatio;
          void main() {
            vColor = color;
            vAlpha = aAlpha;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (9.0 / max(1.0, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vec4 tex = texture2D(uMap, gl_PointCoord);
            if (tex.a < 0.02 || vAlpha <= 0.01) discard;
            gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
          }
        `,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    const positions = new Float32Array(MAX_TRAIL * 3);
    const colors = new Float32Array(MAX_TRAIL * 3);
    const sizes = new Float32Array(MAX_TRAIL);
    const alphas = new Float32Array(MAX_TRAIL);
    const pool = Array.from({ length: MAX_TRAIL }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vy: 0,
      life: 0,
      maxLife: 1.1,
      size: 16,
      r: 1,
      g: 0.31,
      b: 0.64,
    }));

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    trailStateRef.current = { positions, colors, sizes, alphas, pool, head: 0, geo };
    if (pointsRef.current) {
      pointsRef.current.geometry = geo;
    }

    return () => {
      geo.dispose();
      trailMat.dispose();
      trailStateRef.current = null;
    };
  }, [trailMat]);

  const emitTrail = (x, y, z, variant) => {
    const tState = trailStateRef.current;
    if (!tState) return;
    const p = tState.pool[tState.head];
    tState.head = (tState.head + 1) % MAX_TRAIL;
    p.active = true;
    p.x = x + (Math.random() - 0.5) * 0.08;
    p.y = y + (Math.random() - 0.5) * 0.08;
    p.z = z;
    p.vy = -0.08 - Math.random() * 0.08;
    p.life = 0;
    p.maxLife = 0.75 + Math.random() * 0.55;
    p.size = 11 + Math.random() * 12;

    if (variant === "emerald") {
      p.r = 0.33;
      p.g = 0.91;
      p.b = 0.82;
    } else {
      p.r = 1.0;
      p.g = variant === "aurora" ? 0.68 : 0.31;
      p.b = variant === "aurora" ? 0.85 : 0.64;
    }
  };

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);

    // Subtle mouse parallax across the 3D garden
    if (flockGroupRef.current && !reducedMotion) {
      const targetX = state.pointer.x * 0.22;
      const targetY = state.pointer.y * 0.14;
      flockGroupRef.current.position.x += (targetX - flockGroupRef.current.position.x) * 0.03;
      flockGroupRef.current.position.y += (targetY - flockGroupRef.current.position.y) * 0.03;
    }

    const tState = trailStateRef.current;
    if (!tState) return;
    const { pool, positions, colors, sizes, alphas, geo } = tState;
    for (let i = 0; i < MAX_TRAIL; i++) {
      const p = pool[i];
      if (!p.active) {
        alphas[i] = 0;
        sizes[i] = 0;
        continue;
      }
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        alphas[i] = 0;
        sizes[i] = 0;
        continue;
      }
      const prog = p.life / p.maxLife;
      p.y += p.vy * dt;
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      colors[i * 3] = p.r;
      colors[i * 3 + 1] = p.g;
      colors[i * 3 + 2] = p.b;
      alphas[i] = Math.sin(prog * Math.PI) * 0.72;
      sizes[i] = p.size * (1 - prog * 0.5);
    }

    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
  });

  return (
    <group ref={flockGroupRef}>
      {/* Ambient Magical Sparkles */}
      <Sparkles
        count={isMobile ? 28 : 68}
        scale={[15, 10, 7]}
        size={1.9}
        speed={reducedMotion ? 0 : 0.32}
        opacity={0.55}
        color="#54E8D2"
      />
      <Sparkles
        count={isMobile ? 22 : 52}
        scale={[14, 9, 6]}
        size={2.3}
        speed={reducedMotion ? 0 : 0.26}
        opacity={0.55}
        color="#FF4FA3"
      />

      {/* Global 3D Butterflies */}
      {configs.map((cfg) => (
        <GlobalButterfly
          key={cfg.id}
          config={cfg}
          reducedMotion={reducedMotion}
          onEmitTrail={emitTrail}
        />
      ))}

      {/* Sparkling Particle Trails */}
      <points ref={pointsRef} material={trailMat} frustumCulled={false} />
    </group>
  );
}

/**
 * Fixed Atmospheric Magical Garden Backdrop:
 * Emerald-green & dark teal depth, cascading waterfall mist, glowing crystal glass dome,
 * pink lotus silhouettes, green lily leaves, and reflective water horizon.
 */
function GardenAtmosphere() {
  return (
    <>
      {/* Deep emerald-teal atmospheric glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 22% 18%, rgba(8, 127, 117, 0.30), transparent 60%), radial-gradient(ellipse 70% 60% at 84% 22%, rgba(255, 79, 163, 0.16), transparent 58%), radial-gradient(ellipse 90% 50% at 50% 96%, rgba(6, 59, 50, 0.55), transparent 70%), linear-gradient(180deg, #020A0A 0%, #031B19 46%, #021211 100%)",
        }}
      />

      {/* Subtle magical grid */}
      <div className="bg-grid-pattern absolute inset-0 bg-[size:56px_56px] opacity-20" />

      {/* Left Crystal Glass Terrarium Dome Silhouette with Lotus Glow */}
      <div className="pointer-events-none absolute -left-24 top-[22%] hidden h-[420px] w-[260px] rounded-t-full border border-cyan/20 bg-gradient-to-b from-cyan/10 via-emeralddeep/20 to-transparent shadow-[inset_0_0_45px_rgba(84,232,210,0.12)] blur-[0.3px] lg:block">
        <div className="absolute left-6 top-16 h-48 w-6 rounded-full bg-gradient-to-b from-white/15 to-transparent blur-sm" />
        <div className="absolute bottom-14 left-12 h-24 w-24 rounded-full bg-neonpink/25 blur-2xl" />
      </div>

      {/* Right Cascading Emerald-Teal Waterfall Shimmer */}
      <div className="pointer-events-none absolute -right-10 top-[14%] hidden h-[520px] w-[220px] overflow-hidden opacity-55 sm:block">
        <div className="animate-waterfall absolute inset-x-8 top-0 h-[140%] bg-gradient-to-b from-transparent via-cyan/20 to-transparent blur-xl" />
        <div
          className="animate-waterfall absolute inset-x-14 top-0 h-[140%] bg-gradient-to-b from-transparent via-teal/35 to-transparent blur-md"
          style={{ animationDelay: "1.8s" }}
        />
        <div className="absolute bottom-6 right-4 h-32 w-44 rounded-full bg-cyan/15 blur-2xl" />
      </div>

      {/* Bottom Reflective Water & Lotus Pond Mist */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#020B0B] via-[#042420]/70 to-transparent" />
        <div className="animate-water-ripple absolute bottom-6 left-[10%] h-2 w-56 rounded-full bg-gradient-to-r from-transparent via-neonpink/35 to-transparent blur-sm" />
        <div
          className="animate-water-ripple absolute bottom-10 right-[12%] h-2 w-64 rounded-full bg-gradient-to-r from-transparent via-cyan/35 to-transparent blur-sm"
          style={{ animationDelay: "2.2s" }}
        />
        <div className="absolute -bottom-8 left-[22%] h-24 w-72 rounded-full bg-neonpink/15 blur-3xl" />
        <div className="absolute -bottom-8 right-[20%] h-24 w-72 rounded-full bg-cyan/15 blur-3xl" />
      </div>
    </>
  );
}

export default function Background3D() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mqMotion.matches);
    const updateSize = () => setIsMobile(window.innerWidth < 768);

    updateMotion();
    updateSize();
    mqMotion.addEventListener("change", updateMotion);
    window.addEventListener("resize", updateSize);
    return () => {
      mqMotion.removeEventListener("change", updateMotion);
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <GardenAtmosphere />

      <WebGLErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 7.2], fov: 50 }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          className="opacity-95"
        >
          <ambientLight intensity={0.75} />
          <pointLight position={[5, 4, 4]} color="#FF4FA3" intensity={2.0} />
          <pointLight position={[-5, -3, 4]} color="#54E8D2" intensity={1.8} />
          <Suspense fallback={null}>
            <GlobalButterflyFlock isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
