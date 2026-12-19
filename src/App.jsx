import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Background3D from "./components/Background3D";
import Splash3D from "./components/Splash3D";
import ScrollProgress from "./components/ScrollProgress";
import CustomCursor from "./components/CustomCursor";
import CommandPalette from "./components/CommandPalette";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Certifications from "./components/Certifications";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

gsap.registerPlugin(ScrollTrigger);

const SPLASH_SESSION_KEY = "iswarya_splash_seen";
const CURSOR_PREF_KEY = "iswarya_butterfly_cursor";

export default function App() {
  const [cursorPref, setCursorPref] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return localStorage.getItem(CURSOR_PREF_KEY) !== "off";
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const [canUseCustomCursor, setCanUseCustomCursor] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 768
    );
  });

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqPointer = window.matchMedia("(pointer: fine)");

    const updateEnv = () => {
      setReducedMotion(mqMotion.matches);
      setCanUseCustomCursor(mqPointer.matches && window.innerWidth >= 768);
    };

    updateEnv();
    mqMotion.addEventListener("change", updateEnv);
    mqPointer.addEventListener("change", updateEnv);
    window.addEventListener("resize", updateEnv);

    return () => {
      mqMotion.removeEventListener("change", updateEnv);
      mqPointer.removeEventListener("change", updateEnv);
      window.removeEventListener("resize", updateEnv);
    };
  }, []);

  const handleToggleCursor = () => {
    setCursorPref((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CURSOR_PREF_KEY, next ? "on" : "off");
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  };

  const butterflyCursorActive = cursorPref && !reducedMotion && canUseCustomCursor;
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return false;
    const forceReplay = new URLSearchParams(window.location.search).get("splash") === "1";
    if (forceReplay) return true;
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [paletteOpen, setPaletteOpen] = useState(false);

  const handleSplashDone = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions in private browsing
    }
    setShowSplash(false);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Smooth scrolling via Lenis synced with GSAP ScrollTrigger
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {showSplash && <Splash3D onDone={handleSplashDone} />}
      <Background3D />
      <ScrollProgress />
      <CustomCursor enabled={butterflyCursorActive} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        cursorEnabled={cursorPref}
        butterflyActive={butterflyCursorActive}
        reducedMotion={reducedMotion}
        isTouchDevice={!canUseCustomCursor}
        onToggleCursor={handleToggleCursor}
      />

      <div className="relative z-10 min-h-screen text-paper">
        <Navbar
          onOpenPalette={() => setPaletteOpen(true)}
          cursorEnabled={cursorPref}
          butterflyActive={butterflyCursorActive}
          reducedMotion={reducedMotion}
          isTouchDevice={!canUseCustomCursor}
          onToggleCursor={handleToggleCursor}
        />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Certifications />
          <Education />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
