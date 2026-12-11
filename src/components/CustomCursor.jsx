import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createButterflyRig,
  getSparkleTexture,
  updateButterflyFlap,
} from "../three/butterflyUtils";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="interactive"]';

const MAX_PARTICLES = 150;

/**
 * Dedicated Three.js animated 3D Butterfly Mouse Cursor.
 * Completely independent from background butterflies; uses pointer-events: none.
 */
export default function CustomCursor() {
  const containerRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    const timer = setTimeout(() => setEnabled(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    document.documentElement.classList.add("butterfly-cursor-active");

    let width = window.innerWidth;
    let height = window.innerHeight;
    const fov = 38;
    const camZ = 10;
    const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * camZ;
    let halfW = halfH * (width / Math.max(1, height));

    const screenToWorld = (cx, cy) => ({
      x: ((cx / Math.max(1, width)) * 2 - 1) * halfW,
      y: -((cy / Math.max(1, height)) * 2 - 1) * halfH,
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / Math.max(1, height), 0.1, 40);
    camera.position.set(0, 0, camZ);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      document.documentElement.classList.remove("butterfly-cursor-active");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.pointerEvents = "none";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // Scene lighting for iridescent wing reflections
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    const pinkLight = new THREE.PointLight(0xff4fa3, 2.4, 24);
    pinkLight.position.set(3, 4, 6);
    const cyanLight = new THREE.PointLight(0x54e8d2, 2.0, 24);
    cyanLight.position.set(-4, -3, 6);
    scene.add(ambient, pinkLight, cyanLight);

    // Build 3D Cursor Butterfly (bright neon-pink + emerald iridescent)
    const baseScale = 0.23;
    const rig = createButterflyRig("pink", { scale: baseScale, emissiveIntensity: 1.05 });
    rig.root.visible = false;
    scene.add(rig.root);

    // Particle Trail System
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const colors = new Float32Array(MAX_PARTICLES * 3);
    const sizes = new Float32Array(MAX_PARTICLES);
    const alphas = new Float32Array(MAX_PARTICLES);

    const particles = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.7,
      baseSize: 16,
      r: 1,
      g: 0.31,
      b: 0.64,
    }));

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const pMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: getSparkleTexture() },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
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
          gl_PointSize = aSize * uPixelRatio * (10.0 / max(1.0, -mvPosition.z));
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
    });

    const particlePoints = new THREE.Points(pGeo, pMat);
    particlePoints.frustumCulled = false;
    scene.add(particlePoints);

    let particleHead = 0;
    const spawnSparkle = (x, y, z, vx, vy, vz, size, maxLife, palette = "pink") => {
      const p = particles[particleHead];
      particleHead = (particleHead + 1) % MAX_PARTICLES;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.life = 0;
      p.maxLife = maxLife;
      p.baseSize = size;

      if (palette === "cyan") {
        p.r = 0.33;
        p.g = 0.91;
        p.b = 0.82;
      } else if (palette === "soft") {
        p.r = 1.0;
        p.g = 0.72;
        p.b = 0.85;
      } else {
        p.r = 1.0;
        p.g = 0.31;
        p.b = 0.64;
      }
    };

    // Flight state
    const state = {
      visible: false,
      targetX: 0,
      targetY: 0,
      posX: 0,
      posY: 0,
      vx: 0,
      vy: 0,
      heading: 0.45,
      roll: 0,
      pitch: 0.32,
      scale: baseScale,
      emissive: 1.05,
      flapPhase: 0,
      lastMoveTime: performance.now(),
      interactiveHover: false,
      trailAccum: 0,
      curveSeed: 0,
    };

    const onPointerMove = (e) => {
      const world = screenToWorld(e.clientX, e.clientY);
      if (!state.visible) {
        state.visible = true;
        rig.root.visible = true;
        state.posX = world.x;
        state.posY = world.y;
      }
      state.targetX = world.x;
      state.targetY = world.y;
      state.lastMoveTime = performance.now();

      const el = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
      state.interactiveHover = Boolean(el);
    };

    const onPointerDown = (e) => {
      const world = screenToWorld(e.clientX, e.clientY);
      const count = 22;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = 0.75 + Math.random() * 1.45;
        const palette = i % 5 === 0 ? "cyan" : i % 2 === 0 ? "pink" : "soft";
        spawnSparkle(
          world.x,
          world.y,
          0.12,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          (Math.random() - 0.5) * 0.6,
          14 + Math.random() * 16,
          0.48 + Math.random() * 0.34,
          palette
        );
      }
      state.scale = baseScale * 1.38;
    };

    const onMouseLeave = () => {
      state.visible = false;
      rig.root.visible = false;
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const aspect = width / Math.max(1, height);
      halfW = halfH * aspect;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let prevTime = performance.now();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      const elapsed = now * 0.001;

      if (state.visible) {
        const dx = state.targetX - state.posX;
        const dy = state.targetY - state.posY;
        const dist = Math.hypot(dx, dy);
        const timeSinceMove = (now - state.lastMoveTime) * 0.001;
        const isHoveringIdle = timeSinceMove > 0.16 && dist < 0.06;

        // Curved Bezier-like organic steering:
        // Accelerates when the mouse moves quickly and arcs naturally
        const stiffness = THREE.MathUtils.clamp(15 + dist * 16, 15, 36);
        const damping = 0.78;
        const curveSign = Math.sin(elapsed * 2.4 + state.curveSeed);
        const perpX = dist > 0.01 ? (-dy / dist) * Math.min(0.36, dist * 0.34) * curveSign : 0;
        const perpY = dist > 0.01 ? (dx / dist) * Math.min(0.36, dist * 0.34) * curveSign : 0;

        state.vx = (state.vx + (dx + perpX) * stiffness * dt) * Math.pow(damping, dt * 60);
        state.vy = (state.vy + (dy + perpY) * stiffness * dt) * Math.pow(damping, dt * 60);

        state.posX += state.vx * dt;
        state.posY += state.vy * dt;

        const speed = Math.hypot(state.vx, state.vy);

        // Gentle figure-8 hover float when mouse pauses
        const hoverBlend = isHoveringIdle ? 1 : THREE.MathUtils.clamp(1 - speed * 0.8, 0, 1);
        const hoverBobY = Math.sin(elapsed * 2.7) * 0.045 * hoverBlend;
        const hoverDriftX = Math.cos(elapsed * 1.6) * 0.025 * hoverBlend;

        const renderX = state.posX + hoverDriftX;
        const renderY = state.posY + hoverBobY;

        // Rotate smoothly toward flight direction, or settle gracefully when hovering
        let targetHeading = state.heading;
        if (speed > 0.16) {
          targetHeading = Math.atan2(state.vy, state.vx) - Math.PI / 2;
        } else if (isHoveringIdle) {
          targetHeading = 0.35 + Math.sin(elapsed * 1.3) * 0.16;
        }

        let angleDiff = targetHeading - state.heading;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        state.heading += angleDiff * Math.min(1, dt * 11);

        // Bank/roll into turns & pitch forward with speed
        const targetRoll = THREE.MathUtils.clamp(-angleDiff * 0.85, -0.55, 0.55);
        const targetPitch = 0.36 + THREE.MathUtils.clamp(speed * 0.08, 0, 0.38);
        state.roll += (targetRoll - state.roll) * Math.min(1, dt * 10);
        state.pitch += (targetPitch - state.pitch) * Math.min(1, dt * 10);

        rig.root.position.set(renderX, renderY, 0.25);
        rig.root.rotation.set(state.pitch, state.roll, state.heading);

        // Grow & glow smoothly when hovering buttons, links, cards
        const targetScale = state.interactiveHover ? baseScale * 1.28 : baseScale;
        state.scale += (targetScale - state.scale) * Math.min(1, dt * 10);
        rig.root.scale.setScalar(state.scale);

        const targetEmissive = state.interactiveHover ? 1.75 : 1.05;
        state.emissive += (targetEmissive - state.emissive) * Math.min(1, dt * 10);
        rig.wingMat.emissiveIntensity = state.emissive;
        rig.haloMat.opacity = state.interactiveHover ? 0.72 : 0.42;
        rig.glowHalo.scale.setScalar(state.interactiveHover ? 1.25 : 0.92);

        // Wing flap speed accelerates with velocity & hover excitement
        const flapSpeed =
          10.5 + THREE.MathUtils.clamp(speed * 1.4, 0, 12) + (state.interactiveHover ? 2.5 : 0);
        state.flapPhase += dt * flapSpeed;
        updateButterflyFlap(rig, state.flapPhase, state.interactiveHover ? 0.94 : 0.84);

        // Emit sparkling neon-pink particle trail
        const spawnRate = speed > 0.25 ? 48 : 8;
        state.trailAccum += dt * spawnRate;
        while (state.trailAccum >= 1) {
          state.trailAccum -= 1;
          const tailOffset = 0.07;
          const backX = renderX + Math.sin(state.heading) * tailOffset;
          const backY = renderY - Math.cos(state.heading) * tailOffset;
          const spread = state.interactiveHover ? 0.08 : 0.05;
          const palette = Math.random() < 0.14 ? "cyan" : Math.random() < 0.55 ? "pink" : "soft";
          spawnSparkle(
            backX + (Math.random() - 0.5) * spread,
            backY + (Math.random() - 0.5) * spread,
            0.08,
            -state.vx * 0.12 + (Math.random() - 0.5) * 0.25,
            -state.vy * 0.12 + (Math.random() - 0.5) * 0.25 - 0.08,
            (Math.random() - 0.5) * 0.2,
            10 + Math.random() * 14,
            0.45 + Math.random() * 0.35,
            palette
          );
        }
      }

      // Update particle pool
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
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
        const progress = p.life / p.maxLife;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;

        positions[i * 3] = p.x;
        positions[i * 3 + 1] = p.y;
        positions[i * 3 + 2] = p.z;
        colors[i * 3] = p.r;
        colors[i * 3 + 1] = p.g;
        colors[i * 3 + 2] = p.b;
        alphas[i] = Math.sin(progress * Math.PI) * (1 - progress * 0.35);
        sizes[i] = p.baseSize * (1 - progress * 0.55);
      }

      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.color.needsUpdate = true;
      pGeo.attributes.aSize.needsUpdate = true;
      pGeo.attributes.aAlpha.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      document.documentElement.classList.remove("butterfly-cursor-active");
      rig.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-[999] hidden md:block"
      aria-hidden="true"
    />
  );
}
