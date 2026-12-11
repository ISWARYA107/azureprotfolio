import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import portraitImg from "../assets/portrait.jpg";

// Lazy-load heavy Three.js / R3F / Drei scene module
const SplashCanvas3D = lazy(() => import("./splash/SplashCanvas3D"));

class SplashErrorBoundary extends Component {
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

function Circular3DProgress({ progress }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  // Compute active tip particle coordinates on circumference
  const angleRad = ((clamped / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = 44 + radius * Math.cos(angleRad);
  const tipY = 44 + radius * Math.sin(angleRad);

  return (
    <div className="relative flex flex-col items-center gap-2.5">
      <div
        className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border border-cyan/25 bg-darkgreen/65 shadow-prism backdrop-blur-xl"
        style={{ transform: "perspective(500px) rotateX(14deg)" }}
      >
        <svg className="h-[88px] w-[88px] -rotate-90" viewBox="0 0 88 88">
          <defs>
            <linearGradient id="splashRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#54E8D2" />
              <stop offset="55%" stopColor="#FFB8D8" />
              <stop offset="100%" stopColor="#FF4FA3" />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke="rgba(84, 232, 210, 0.14)"
            strokeWidth="3.5"
          />

          {/* Animated Progress Arc */}
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke="url(#splashRingGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>

        {/* Orbiting micro particles around circumference */}
        <svg
          className="pointer-events-none absolute inset-0 h-[88px] w-[88px]"
          viewBox="0 0 88 88"
        >
          <circle cx={tipX} cy={tipY} r="3.4" fill="#FF4FA3" />
          <circle cx={tipX} cy={tipY} r="6.5" fill="#FF4FA3" fillOpacity="0.28" />
          <circle
            cx={44 + radius * Math.cos(angleRad - 0.38)}
            cy={44 + radius * Math.sin(angleRad - 0.38)}
            r="1.8"
            fill="#54E8D2"
          />
          <circle
            cx={44 + radius * Math.cos(angleRad - 0.72)}
            cy={44 + radius * Math.sin(angleRad - 0.72)}
            r="1.3"
            fill="#FFB8D8"
          />
        </svg>

        <span className="absolute font-mono text-xs font-semibold text-paper">
          {Math.round(clamped)}%
        </span>
      </div>

      <p className="font-mono text-[11px] tracking-[0.18em] text-cyan">
        Preparing My Creative World...
      </p>
    </div>
  );
}

export default function Splash3D({ onDone }) {
  const [isMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [exiting, setExiting] = useState(false);
  const [showLogoBadge, setShowLogoBadge] = useState(false);
  const [showISCrest, setShowISCrest] = useState(false);
  const [showName, setShowName] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(12);
  const [timelineReady, setTimelineReady] = useState(false);

  // Track real loading checkpoints
  const [checks, setChecks] = useState({
    chunk: false,
    canvas: false,
    fonts: false,
    assets: false,
  });

  const finishedRef = useRef(false);
  const animRef = useRef({
    galaxyFade: 0,
    butterflyProgress: 0,
    flowerBloom: 0,
    flowerDissolve: 0,
    sphereScale: 0.05,
    logoOpacity: 0,
    logoMorph: 0,
    waveProgress: 0,
    cameraShake: 0,
    cameraZ: 6.8,
    portalScale: 1,
    warp: 0,
  });

  const triggerPortalExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        setExiting(true);
        setTimeout(onDone, 520);
      },
    });

    tl.to(animRef.current, {
      cameraZ: 0.35,
      portalScale: 4.4,
      warp: 2.5,
      duration: 0.95,
      ease: "power3.in",
    });
  }, [onDone]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    setTimeout(onDone, 360);
  }, [onDone]);

  // 1. Respect prefers-reduced-motion immediately
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone();
    }
  }, [onDone]);

  // 2. Real loading signals: fonts, document/image assets, and lazy chunk
  useEffect(() => {
    let active = true;

    import("./splash/SplashCanvas3D")
      .then(() => active && setChecks((c) => ({ ...c, chunk: true })))
      .catch(() => active && setChecks((c) => ({ ...c, chunk: true, canvas: true })));

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setChecks((c) => ({ ...c, fonts: true }));
      });
    } else {
      setTimeout(() => active && setChecks((c) => ({ ...c, fonts: true })), 0);
    }

    const img = new Image();
    img.src = portraitImg;
    const markAssets = () => {
      if (active) setChecks((c) => ({ ...c, assets: true }));
    };
    if (img.complete) {
      setTimeout(markAssets, 0);
    } else {
      img.onload = markAssets;
      img.onerror = markAssets;
    }

    // Safety fallback so splash never blocks indefinitely
    const maxTimeout = setTimeout(() => {
      if (active) {
        setChecks({ chunk: true, canvas: true, fonts: true, assets: true });
        setTimelineReady(true);
      }
    }, 8500);

    return () => {
      active = false;
      clearTimeout(maxTimeout);
    };
  }, []);

  // 3. Master GSAP Coordinated 3D Sequence Timeline
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline();

    // Seq 1: Particle universe opens from dark screen
    tl.to(animRef.current, {
      galaxyFade: 1,
      duration: 1.2,
      ease: "power2.out",
    });

    // Seq 2: 3D butterflies fly in along curved paths
    tl.to(
      animRef.current,
      {
        butterflyProgress: 1,
        duration: 3.1,
        ease: "power1.inOut",
      },
      0.55
    );

    // Seq 3: 3D flowers bloom & dissolve into center-spiraling particles
    tl.to(
      animRef.current,
      {
        flowerBloom: 1,
        duration: 1.2,
        ease: "back.out(1.4)",
      },
      1.2
    );
    tl.to(
      animRef.current,
      {
        flowerDissolve: 1,
        duration: 1.0,
        ease: "power2.in",
      },
      2.55
    );

    // Seq 4: Emerald sphere, neon rings & particle-morphed IS monogram reveal
    tl.to(
      animRef.current,
      {
        sphereScale: 1,
        logoOpacity: 1,
        duration: 1.0,
        ease: "power3.out",
      },
      2.1
    );
    tl.to(
      animRef.current,
      {
        logoMorph: 1,
        duration: 1.65,
        ease: "power3.inOut",
        onStart: () => setShowLogoBadge(true),
        onComplete: () => setShowISCrest(true),
      },
      2.25
    );

    // Seq 5 & 6: Emerald + Pink energy wave collision & Name reveal
    tl.to(
      animRef.current,
      {
        waveProgress: 1,
        duration: 1.35,
        ease: "power2.out",
        onStart: () => setShowName(true),
      },
      3.55
    );
    tl.to(
      animRef.current,
      {
        cameraShake: 0.045,
        duration: 0.16,
        yoyo: true,
        repeat: 1,
      },
      3.85
    );

    tl.call(() => setTimelineReady(true), [], 4.95);

    return () => tl.kill();
  }, []);

  // Compute real progress target from verified loading milestones
  const realTarget = useMemo(() => {
    let pct = 15;
    if (checks.chunk) pct += 25;
    if (checks.canvas) pct += 20;
    if (checks.fonts) pct += 15;
    if (checks.assets) pct += 15;
    if (timelineReady) pct += 10;
    return Math.min(100, pct);
  }, [checks, timelineReady]);

  // Smoothly interpolate progress UI toward real loading target
  useEffect(() => {
    let rafId;
    const step = () => {
      setDisplayProgress((prev) => {
        if (Math.abs(realTarget - prev) < 0.4) return realTarget;
        return prev + (realTarget - prev) * 0.12;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [realTarget]);

  // Trigger portal zoom once both real loading & timeline reach 100%
  useEffect(() => {
    if (realTarget >= 100 && displayProgress >= 99 && !finishedRef.current) {
      const t = setTimeout(triggerPortalExit, 240);
      return () => clearTimeout(t);
    }
  }, [realTarget, displayProgress, triggerPortalExit]);

  const nameLetters = "ISWARYA S".split("");

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          className="fixed inset-0 z-[100] overflow-hidden bg-void"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Ambient deep emerald & pink light backdrop */}
          <div className="pointer-events-none absolute inset-0 bg-emerald-glow opacity-75" />
          <div className="pointer-events-none absolute inset-0 bg-pink-glow opacity-75" />

          {/* Lazy-Loaded 3D Three.js Universe */}
          <div className="absolute inset-0">
            <SplashErrorBoundary>
              <Suspense fallback={null}>
                <SplashCanvas3D
                  animRef={animRef}
                  isMobile={isMobile}
                  onCanvasCreated={() =>
                    setChecks((c) => ({ ...c, canvas: true }))
                  }
                />
              </Suspense>
            </SplashErrorBoundary>
          </div>

          {/* Skip Intro Button (always accessible) */}
          <button
            type="button"
            onClick={handleSkip}
            className="glass-subtle absolute right-5 top-5 z-30 rounded-full border border-softpink/35 px-4 py-1.5 font-mono text-xs text-softpink transition-all hover:border-neonpink hover:text-paper sm:right-8 sm:top-8"
          >
            Skip Intro →
          </button>

          {/* Center HUD Overlay */}
          <div className="pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-between px-4 py-10 text-center sm:py-12">
            {/* Top Welcome Eyebrow */}
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={showLogoBadge ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.6 }}
              className="mt-6 font-serif text-lg italic tracking-wider text-softpink drop-shadow-[0_0_14px_rgba(255,79,163,0.45)] sm:text-2xl"
            >
              Welcome to My Creative World
            </motion.p>

            {/* Polished Metallic Pink & Emerald Glass IS Monogram centered in 3D sphere */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={
                showISCrest
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.85 }
              }
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 select-none"
            >
              <span
                className="font-serif text-6xl font-bold tracking-tight text-pink-sweep sm:text-7xl"
                style={{
                  filter:
                    "drop-shadow(0 0 22px rgba(255,79,163,0.75)) drop-shadow(0 0 12px rgba(84,232,210,0.45))",
                }}
              >
                IS
              </span>
            </motion.div>

            {/* Center 3D Extruded Name Reveal positioned below 3D IS Sphere */}
            <div className="mt-36 flex flex-col items-center sm:mt-44">
              {showName && (
                <>
                  <h1
                    className="flex flex-wrap justify-center overflow-hidden font-display text-3xl font-bold tracking-[0.14em] sm:text-5xl md:text-6xl"
                    style={{
                      textShadow:
                        "0 2px 0 rgba(8,127,117,0.8), 0 6px 26px rgba(255,79,163,0.45)",
                    }}
                  >
                    {nameLetters.map((ch, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, y: 36, rotateX: 45 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{
                          delay: idx * 0.05,
                          duration: 0.55,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`text-pink-sweep inline-block ${
                          ch === " " ? "w-3 sm:w-5" : ""
                        }`}
                      >
                        {ch === " " ? "\u00A0" : ch}
                      </motion.span>
                    ))}
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, letterSpacing: "0.45em", y: 8 }}
                    animate={{ opacity: 1, letterSpacing: "0.28em", y: 0 }}
                    transition={{ delay: 0.42, duration: 0.65, ease: "easeOut" }}
                    className="mt-2.5 font-mono text-xs font-medium uppercase text-cyan drop-shadow-[0_0_12px_rgba(84,232,210,0.55)] sm:text-sm"
                  >
                    FULL-STACK DEVELOPER
                  </motion.p>
                </>
              )}
            </div>

            {/* Bottom Interactive 3D Circular Progress Indicator */}
            <div className="mb-2">
              <Circular3DProgress progress={displayProgress} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
