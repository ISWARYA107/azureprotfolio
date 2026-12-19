import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  createButterflyRig,
  getSparkleTexture,
  updateButterflyFlap,
} from "../three/butterflyUtils";

const MAX_PARTICLES = 150;
const LINK_EMISSIVE = new THREE.Color("#22F5C8");
const PINK_EMISSIVE = new THREE.Color("#FF4FA3");
const CARD_EMISSIVE = new THREE.Color("#FF6EC7");
const NAV_EMISSIVE = new THREE.Color("#54E8D2");

/**
 * Classifies the element under the cursor so buttons, links, project cards,
 * and navigation items each trigger tailored cursor feedback.
 */
function classifyHoverTarget(target) {
  if (!(target instanceof Element)) return "default";
  if (target.closest('[data-cursor="nav"], nav ul button, nav ul a')) return "nav";
  if (
    target.closest(
      'button, [role="button"], input[type="submit"], input[type="button"], [data-cursor="button"]'
    )
  ) {
    return "button";
  }
  if (target.closest('a, [data-cursor="link"]')) return "link";
  if (target.closest('[data-cursor="project-card"]')) return "card";
  if (target.closest('input, textarea, select, [data-cursor="interactive"]')) {
    return "button";
  }
  return "default";
}

/**
 * Estimates perceived surface brightness (0..1) under (clientX, clientY)
 * by inspecting elementsFromPoint colors, gradients, and images.
 */
function estimateSurfaceBrightness(x, y) {
  if (typeof document === "undefined") return 0;
  const elements = document.elementsFromPoint(x, y);
  let maxBright = 0;

  for (let i = 0; i < Math.min(elements.length, 6); i++) {
    const el = elements[i];
    if (!(el instanceof Element)) continue;
    if (el.hasAttribute("data-cursor-overlay")) continue;

    const tag = el.tagName;
    if (tag === "IMG" || tag === "VIDEO") {
      maxBright = Math.max(maxBright, 0.85);
      continue;
    }

    const style = window.getComputedStyle(el);
    if (!style) continue;

    // Check background color luminance weighted by alpha
    const bg = style.backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (m) {
        const r = Number(m[1]);
        const g = Number(m[2]);
        const b = Number(m[3]);
        const a = m[4] !== undefined ? Number(m[4]) : 1;
        if (a > 0.15) {
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          maxBright = Math.max(maxBright, lum * Math.min(1, a * 1.15));
        }
      }
    }

    // Check gradient / bright CSS backgrounds (e.g. pink/cyan pill buttons)
    const bgImg = style.backgroundImage;
    if (bgImg && bgImg !== "none") {
      const rgbMatches = bgImg.match(/rgba?\([^)]+\)/g);
      if (rgbMatches) {
        for (let k = 0; k < Math.min(rgbMatches.length, 4); k++) {
          const m = rgbMatches[k].match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (m) {
            const a = m[4] !== undefined ? Number(m[4]) : 1;
            if (a > 0.25) {
              const lum =
                (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
              maxBright = Math.max(maxBright, lum * a);
            }
          }
        }
      }
    }

    // Bright hero headings or large light-colored text directly under cursor
    if (tag === "H1" || tag === "H2" || tag === "SPAN" || tag === "P") {
      const color = style.color;
      const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        const fontSize = parseFloat(style.fontSize) || 14;
        if (lum > 0.72 && fontSize >= 24) {
          maxBright = Math.max(maxBright, 0.55);
        }
      }
    }
  }

  return Math.min(1, maxBright);
}

/**
 * Dedicated Three.js animated 3D Butterfly Mouse Cursor + zero-lag exact click indicator.
 * Completely independent from background butterflies; uses pointer-events: none.
 */
export default function CustomCursor({ enabled = true }) {
  const containerRef = useRef(null);
  const pointerRef = useRef(null);

  useEffect(() => {
    if (!enabled || !containerRef.current) {
      document.documentElement.classList.remove("butterfly-cursor-active");
      return;
    }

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

    // Dual neon-pink & emerald lighting for vivid iridescent visibility
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    const pinkLight = new THREE.PointLight(0xff4fa3, 2.8, 24);
    pinkLight.position.set(3, 4, 6);
    const emeraldLight = new THREE.PointLight(0x22f5c8, 2.4, 24);
    emeraldLight.position.set(-4, -3, 6);
    scene.add(ambient, pinkLight, emeraldLight);

    // Larger, high-contrast 3D Cursor Butterfly with neon-pink outer glow + emerald highlight
    const baseScale = 0.31;
    const rig = createButterflyRig("cursor", {
      scale: baseScale,
      emissiveIntensity: 1.32,
      cursorMode: true,
    });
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
      maxLife: 0.65,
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

      if (palette === "emerald") {
        p.r = 0.14;
        p.g = 0.96;
        p.b = 0.78;
      } else if (palette === "soft") {
        p.r = 1.0;
        p.g = 0.72;
        p.b = 0.85;
      } else {
        p.r = 1.0;
        p.g = 0.25;
        p.b = 0.62;
      }
    };

    const currentEmissiveColor = PINK_EMISSIVE.clone();

    // Flight & pointer state
    const state = {
      visible: false,
      clientX: 0,
      clientY: 0,
      pointerWorldX: 0,
      pointerWorldY: 0,
      posX: 0,
      posY: 0,
      vx: 0,
      vy: 0,
      heading: 0.42,
      roll: 0,
      pitch: 0.34,
      scale: baseScale,
      emissive: 1.32,
      flapPhase: 0,
      lastMoveTime: performance.now(),
      lastBrightCheck: 0,
      targetBrightBoost: 0,
      brightBoost: 0,
      hoverKind: "default", // default | button | link | card | nav
      clickPulse: 0,
      trailAccum: 0,
      offsetDirX: -0.78,
      offsetDirY: -0.62,
    };

    const updateDomPointer = () => {
      const el = pointerRef.current;
      if (!el) return;
      el.style.opacity = state.visible ? "1" : "0";
      el.style.transform = `translate3d(${state.clientX}px, ${state.clientY}px, 0)`;
      el.dataset.hover = state.hoverKind;
      el.dataset.bright = state.targetBrightBoost > 0.4 ? "true" : "false";
    };

    const onPointerMove = (e) => {
      state.clientX = e.clientX;
      state.clientY = e.clientY;
      const world = screenToWorld(e.clientX, e.clientY);

      if (!state.visible) {
        state.visible = true;
        rig.root.visible = true;
        state.posX = world.x - 0.18;
        state.posY = world.y - 0.14;
      }

      const moveDx = world.x - state.pointerWorldX;
      const moveDy = world.y - state.pointerWorldY;
      const moveDist = Math.hypot(moveDx, moveDy);
      if (moveDist > 0.015) {
        // Keep butterfly subtly behind the current motion direction
        state.offsetDirX = THREE.MathUtils.lerp(state.offsetDirX, -moveDx / moveDist, 0.35);
        state.offsetDirY = THREE.MathUtils.lerp(state.offsetDirY, -moveDy / moveDist, 0.35);
      }

      state.pointerWorldX = world.x;
      state.pointerWorldY = world.y;
      state.lastMoveTime = performance.now();
      state.hoverKind = classifyHoverTarget(e.target);

      const now = performance.now();
      if (now - state.lastBrightCheck > 55) {
        state.lastBrightCheck = now;
        state.targetBrightBoost = estimateSurfaceBrightness(e.clientX, e.clientY);
      }

      updateDomPointer();
    };

    const onPointerDown = (e) => {
      state.clientX = e.clientX;
      state.clientY = e.clientY;
      const world = screenToWorld(e.clientX, e.clientY);
      state.pointerWorldX = world.x;
      state.pointerWorldY = world.y;
      state.clickPulse = 1;

      const count = 20;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = 0.7 + Math.random() * 1.25;
        const palette = i % 3 === 0 ? "emerald" : i % 2 === 0 ? "pink" : "soft";
        spawnSparkle(
          world.x,
          world.y,
          0.12,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          (Math.random() - 0.5) * 0.5,
          14 + Math.random() * 15,
          0.42 + Math.random() * 0.3,
          palette
        );
      }
      state.scale = baseScale * 1.42;

      if (pointerRef.current) {
        pointerRef.current.dataset.pressed = "true";
        setTimeout(() => {
          if (pointerRef.current) pointerRef.current.dataset.pressed = "false";
        }, 150);
      }
      updateDomPointer();
    };

    const onMouseLeave = () => {
      state.visible = false;
      rig.root.visible = false;
      updateDomPointer();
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
        // Smoothly interpolate bright-background visibility boost
        state.brightBoost += (state.targetBrightBoost - state.brightBoost) * Math.min(1, dt * 10);

        const timeSinceMove = (now - state.lastMoveTime) * 0.001;
        const isIdle = timeSinceMove > 0.14;

        // Rest smoothly slightly behind/below-left of the exact click dot so the dot stays clear
        const restDirX = -0.78;
        const restDirY = -0.62;
        const dirX = isIdle ? THREE.MathUtils.lerp(state.offsetDirX, restDirX, 0.06) : state.offsetDirX;
        const dirY = isIdle ? THREE.MathUtils.lerp(state.offsetDirY, restDirY, 0.06) : state.offsetDirY;
        const dirLen = Math.hypot(dirX, dirY) || 1;
        const followRadius = 0.21;

        const targetX = state.pointerWorldX + (dirX / dirLen) * followRadius;
        const targetY = state.pointerWorldY + (dirY / dirLen) * followRadius;

        const dx = targetX - state.posX;
        const dy = targetY - state.posY;
        const dist = Math.hypot(dx, dy);

        // Snappy, responsive spring tracking without excessive delay or far drift
        const stiffness = THREE.MathUtils.clamp(42 + dist * 34, 42, 74);
        const damping = 0.72;
        state.vx = (state.vx + dx * stiffness * dt) * Math.pow(damping, dt * 60);
        state.vy = (state.vy + dy * stiffness * dt) * Math.pow(damping, dt * 60);

        state.posX += state.vx * dt;
        state.posY += state.vy * dt;

        // Hard-clamp maximum distance from the exact pointer so it never drifts far away
        const fromPointerX = state.posX - state.pointerWorldX;
        const fromPointerY = state.posY - state.pointerWorldY;
        const fromPointerDist = Math.hypot(fromPointerX, fromPointerY);
        const maxDrift = 0.42;
        if (fromPointerDist > maxDrift) {
          const clampRatio = maxDrift / fromPointerDist;
          state.posX = state.pointerWorldX + fromPointerX * clampRatio;
          state.posY = state.pointerWorldY + fromPointerY * clampRatio;
        }

        const speed = Math.hypot(state.vx, state.vy);

        // Very subtle alive hover flutter without drifting away from the pointer
        const hoverBlend = isIdle ? 1 : THREE.MathUtils.clamp(1 - speed * 0.9, 0, 1);
        const hoverBobY = Math.sin(elapsed * 3.1) * 0.022 * hoverBlend;
        const hoverDriftX = Math.cos(elapsed * 2.1) * 0.014 * hoverBlend;

        const renderX = state.posX + hoverDriftX;
        const renderY = state.posY + hoverBobY;

        // Point butterfly gracefully toward the pointer dot when idle, or flight vector when moving
        let targetHeading;
        if (speed > 0.22) {
          targetHeading = Math.atan2(state.vy, state.vx) - Math.PI / 2;
        } else {
          const toPointerX = state.pointerWorldX - renderX;
          const toPointerY = state.pointerWorldY - renderY;
          targetHeading =
            Math.atan2(toPointerY, toPointerX) - Math.PI / 2 + Math.sin(elapsed * 1.6) * 0.09;
        }

        let angleDiff = targetHeading - state.heading;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        state.heading += angleDiff * Math.min(1, dt * 14);

        const targetRoll = THREE.MathUtils.clamp(-angleDiff * 0.75, -0.5, 0.5);
        const targetPitch = 0.34 + THREE.MathUtils.clamp(speed * 0.06, 0, 0.32);
        state.roll += (targetRoll - state.roll) * Math.min(1, dt * 12);
        state.pitch += (targetPitch - state.pitch) * Math.min(1, dt * 12);

        rig.root.position.set(renderX, renderY, 0.35);
        rig.root.rotation.set(state.pitch, state.roll, state.heading);

        // Interactive hover scale & glow transitions
        const hoverScaleMult =
          state.hoverKind === "button"
            ? 1.32
            : state.hoverKind === "nav"
              ? 1.22
              : state.hoverKind === "link"
                ? 1.2
                : state.hoverKind === "card"
                  ? 1.16
                  : 1.0;

        const targetScale = baseScale * hoverScaleMult;
        state.scale += (targetScale - state.scale) * Math.min(1, dt * 13);
        rig.root.scale.setScalar(state.scale);

        // Shift butterfly wing emissive glow per element type + boost on bright backgrounds
        const targetColor =
          state.hoverKind === "link"
            ? LINK_EMISSIVE
            : state.hoverKind === "nav"
              ? NAV_EMISSIVE
              : state.hoverKind === "card"
                ? CARD_EMISSIVE
                : PINK_EMISSIVE;
        currentEmissiveColor.lerp(targetColor, Math.min(1, dt * 11));
        rig.wingMat.emissive.copy(currentEmissiveColor);

        const hoverEmissiveBonus =
          state.hoverKind === "button"
            ? 0.55
            : state.hoverKind === "link"
              ? 0.65
              : state.hoverKind === "nav"
                ? 0.5
                : state.hoverKind === "card"
                  ? 0.35
                  : 0;
        const brightEmissiveBonus = state.brightBoost * 0.72;
        const targetEmissive = 1.32 + hoverEmissiveBonus + brightEmissiveBonus;
        state.emissive += (targetEmissive - state.emissive) * Math.min(1, dt * 11);
        rig.wingMat.emissiveIntensity = state.emissive;

        // Neon-pink outer glow + emerald-green highlight + dark contrast halo
        rig.haloMat.color.copy(
          state.hoverKind === "link" ? LINK_EMISSIVE : PINK_EMISSIVE
        );
        rig.haloMat.opacity = Math.min(
          0.95,
          0.62 + (state.hoverKind !== "default" ? 0.16 : 0) + state.brightBoost * 0.24
        );
        rig.glowHalo.scale.setScalar(
          1.38 + (state.hoverKind === "button" ? 0.32 : 0.1) + state.brightBoost * 0.26
        );

        if (rig.emeraldHaloMat && rig.emeraldHalo) {
          rig.emeraldHaloMat.opacity = Math.min(
            0.88,
            0.46 +
              (state.hoverKind === "link" || state.hoverKind === "nav" ? 0.28 : 0.08) +
              state.brightBoost * 0.18
          );
          rig.emeraldHalo.scale.setScalar(
            0.94 + (state.hoverKind === "link" ? 0.28 : 0) + state.brightBoost * 0.18
          );
        }

        if (rig.contrastMat && rig.contrastHalo) {
          rig.contrastMat.opacity = THREE.MathUtils.clamp(
            0.4 + state.brightBoost * 0.52,
            0.4,
            0.92
          );
          rig.contrastHalo.scale.setScalar(1.62 + state.brightBoost * 0.38);
        }

        // Wing flap speed accelerates with velocity & hover excitement
        const flapSpeed =
          11.2 +
          THREE.MathUtils.clamp(speed * 1.2, 0, 12) +
          (state.hoverKind !== "default" ? 2.6 : 0);
        state.flapPhase += dt * flapSpeed;
        updateButterflyFlap(rig, state.flapPhase, state.hoverKind !== "default" ? 0.94 : 0.85);

        // Emit sparkling neon-pink & emerald trail behind butterfly
        const spawnRate = speed > 0.25 ? 46 : 7;
        state.trailAccum += dt * spawnRate;
        while (state.trailAccum >= 1) {
          state.trailAccum -= 1;
          const tailOffset = 0.08;
          const backX = renderX + Math.sin(state.heading) * tailOffset;
          const backY = renderY - Math.cos(state.heading) * tailOffset;
          const spread = state.hoverKind !== "default" ? 0.07 : 0.045;
          const emeraldChance = state.hoverKind === "link" ? 0.48 : 0.24;
          const palette =
            Math.random() < emeraldChance
              ? "emerald"
              : Math.random() < 0.65
                ? "pink"
                : "soft";
          spawnSparkle(
            backX + (Math.random() - 0.5) * spread,
            backY + (Math.random() - 0.5) * spread,
            0.1,
            -state.vx * 0.1 + (Math.random() - 0.5) * 0.2,
            -state.vy * 0.1 + (Math.random() - 0.5) * 0.2 - 0.06,
            (Math.random() - 0.5) * 0.18,
            10 + Math.random() * 13,
            0.4 + Math.random() * 0.3,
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
        p.vx *= 0.95;
        p.vy *= 0.95;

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
    <>
      <div
        ref={containerRef}
        data-cursor-overlay="true"
        className="pointer-events-none fixed inset-0 z-[9998] hidden md:block"
        aria-hidden="true"
      />

      {/* Exact mouse pointer position indicator: zero-lag circular aura + hover ring + glowing dot */}
      <div
        ref={pointerRef}
        data-cursor-overlay="true"
        data-hover="default"
        data-bright="false"
        data-pressed="false"
        style={{ opacity: 0 }}
        className="butterfly-pointer-root pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block"
        aria-hidden="true"
      >
        <span className="butterfly-pointer-aura" />
        <span className="butterfly-pointer-ring" />
        <span className="butterfly-pointer-dot" />
      </div>
    </>
  );
}
