import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Mail,
  ArrowUpRight,
  Command,
  Home,
  User,
  Sparkles,
  FolderKanban,
  Briefcase,
  Award,
  GraduationCap,
  Send,
  Settings,
  Info,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile } from "../data";
import MagneticButton from "./MagneticButton";
import { Butterfly } from "./FloatingBotanicals";

const LINKS = [
  { id: "home", label: "Home", Icon: Home },
  { id: "about", label: "About", Icon: User },
  { id: "skills", label: "Skills", Icon: Sparkles },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "certifications", label: "Certifications", Icon: Award },
  { id: "education", label: "Education", Icon: GraduationCap },
  { id: "contact", label: "Contact", Icon: Send },
];

export default function Navbar({
  onOpenPalette,
  cursorEnabled = true,
  butterflyActive = true,
  reducedMotion = false,
  isTouchDevice = false,
  onToggleCursor,
}) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const settingsRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -48% 0px", threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [settingsOpen]);

  const go = (id) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        scrolled ? "py-2.5" : "py-4"
      }`}
    >
      <div ref={settingsRef} className="relative mx-auto max-w-[1360px] px-4 sm:px-6">
        <nav
          className={`flex items-center justify-between gap-3 rounded-full px-3.5 py-2 transition-all duration-300 sm:px-5 ${
            scrolled
              ? "glass-emerald border-prism shadow-prism"
              : "border border-cyan/15 bg-darkgreen/45 backdrop-blur-xl shadow-glass"
          }`}
          aria-label="Primary Navigation"
        >
          {/* Left: Brand Crest with Tiny Glowing Butterfly */}
          <button
            type="button"
            onClick={() => go("home")}
            className="group relative flex shrink-0 items-center gap-2.5 font-display text-base font-bold tracking-tight text-paper sm:text-lg"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-neonpink/55 bg-gradient-to-br from-emeralddeep/90 to-void font-serif text-sm font-semibold text-softpink shadow-pink transition-transform group-hover:scale-105">
              IS
              <Butterfly
                size={16}
                className="absolute -right-2 -top-2"
                flapSpeed={0.9}
                drift={false}
              />
            </span>
            <span className="whitespace-nowrap">
              Iswarya <span className="text-neonpink">S</span>
            </span>
          </button>

          {/* Center: Floating Glass Pill Navigation */}
          <ul className="hidden items-center gap-0.5 rounded-full border border-cyan/20 bg-void/55 p-1 font-body text-[12px] backdrop-blur-xl xl:flex">
            {LINKS.map(({ id, label, Icon }) => {
              const isActive = activeId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    data-cursor="nav"
                    onClick={() => go(id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 transition-all duration-200 ${
                      isActive
                        ? "font-semibold text-white ring-1 ring-softpink/60"
                        : "text-muted hover:bg-neonpink/15 hover:text-white hover:ring-1 hover:ring-neonpink/55 hover:shadow-[0_0_16px_rgba(255,79,163,0.35)]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-full border border-softpink/60 bg-gradient-to-r from-neonpink via-[#FF3896] to-[#D6247C] shadow-[0_0_22px_rgba(255,79,163,0.75)]"
                      />
                    )}
                    <Icon
                      size={13}
                      className={isActive ? "text-white" : "text-cyan/75"}
                    />
                    <span>{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right: Settings + Quick Search + Let's Talk */}
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              className={`relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[11px] transition-all ${
                settingsOpen
                  ? "border-neonpink/70 bg-neonpink/15 text-softpink shadow-pink"
                  : "border-cyan/25 bg-darkgreen/75 text-cyan hover:border-neonpink/60 hover:text-softpink"
              }`}
              title="Website & Cursor Settings"
              aria-label="Website settings"
              aria-expanded={settingsOpen}
            >
              <Settings size={13} />
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  butterflyActive
                    ? "bg-neonpink shadow-[0_0_8px_#FF4FA3]"
                    : "bg-muted/60"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex items-center gap-1 rounded-full border border-cyan/25 bg-darkgreen/75 px-2.5 py-1.5 font-mono text-[11px] text-cyan transition-colors hover:border-neonpink/60 hover:text-softpink"
              title="Quick Command Palette (Ctrl+K)"
            >
              <Command size={12} />
              <span>K</span>
            </button>
            <MagneticButton
              onClick={() => go("contact")}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-softpink/45 bg-gradient-to-r from-neonpink to-[#FF79B8] px-4 py-2 text-xs font-semibold text-void shadow-[0_0_24px_rgba(255,79,163,0.55)] transition-all hover:brightness-110"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight size={14} />
            </MagneticButton>
          </div>

          {/* Mobile / Tablet Controls */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-darkgreen/80 text-cyan"
              aria-label="Website settings"
              aria-expanded={settingsOpen}
            >
              <Settings size={15} />
            </button>
            <button
              type="button"
              onClick={onOpenPalette}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-darkgreen/80 text-cyan"
              aria-label="Open quick search"
            >
              <Command size={15} />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neonpink/40 bg-darkgreen/80 text-paper"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {/* Cursor Settings Popover */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-label="Cursor Settings"
              className="absolute right-4 top-full z-50 mt-2.5 w-80 sm:right-6"
            >
              <div className="glass-emerald border-prism rounded-2xl p-4 shadow-prism">
              <div className="flex items-center justify-between border-b border-cyan/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <Settings size={15} className="text-softpink" />
                  <span className="font-display text-sm font-semibold text-paper">
                    Cursor Settings
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-lg p-1 text-muted transition-colors hover:bg-white/5 hover:text-paper"
                  aria-label="Close cursor settings"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-cyan/20 bg-void/65 px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Butterfly
                    size={22}
                    flapSpeed={butterflyActive ? 0.9 : 0}
                    drift={false}
                    className="shrink-0"
                  />
                  <div>
                    <p className="font-body text-xs font-semibold text-paper">
                      Animated Butterfly Cursor
                    </p>
                    <p className="font-mono text-[10px] text-cyan">
                      {reducedMotion
                        ? "OFF · Reduced Motion"
                        : isTouchDevice
                          ? "Touch Mode"
                          : cursorEnabled
                            ? "ON"
                            : "OFF"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={!reducedMotion && !isTouchDevice && cursorEnabled}
                  disabled={reducedMotion || isTouchDevice}
                  onClick={onToggleCursor}
                  aria-label="Toggle Animated Butterfly Cursor"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-all ${
                    reducedMotion || isTouchDevice
                      ? "cursor-not-allowed border-line bg-darkgreen/60 opacity-55"
                      : cursorEnabled
                        ? "border-softpink/70 bg-gradient-to-r from-neonpink to-[#FF79B8] shadow-[0_0_16px_rgba(255,79,163,0.65)]"
                        : "border-cyan/30 bg-darkgreen"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      !reducedMotion && !isTouchDevice && cursorEnabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-2.5 flex items-start gap-2 px-1 font-body text-[11px] text-muted">
                <Info size={13} className="mt-0.5 shrink-0 text-cyan/80" />
                <span>
                  {reducedMotion
                    ? "Reduced-motion preference detected. Using normal system cursor."
                    : isTouchDevice
                      ? "Mobile / touch device detected. Using normal touch interactions."
                      : cursorEnabled
                        ? "Turn OFF for normal system cursor."
                        : "Turn ON to activate the animated butterfly cursor."}
                </span>
              </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="glass-emerald border-prism mt-2.5 overflow-hidden rounded-2xl p-5 shadow-prism xl:hidden"
            >
              <ul className="grid grid-cols-2 gap-2 font-body text-sm sm:grid-cols-4">
                {LINKS.map(({ id, label, Icon }) => {
                  const isActive = activeId === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        data-cursor="nav"
                        onClick={() => go(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                          isActive
                            ? "border border-neonpink/60 bg-gradient-to-r from-neonpink/25 to-emeralddeep/60 text-white shadow-pink"
                            : "text-paper hover:bg-emeralddeep/40 hover:ring-1 hover:ring-neonpink/45"
                        }`}
                      >
                        <Icon
                          size={14}
                          className={isActive ? "text-softpink" : "text-cyan"}
                        />
                        <span>{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 font-mono text-xs text-cyan"
                >
                  <Mail size={14} />
                  {profile.email}
                </a>
                <div className="flex items-center gap-2">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-line p-2 text-muted hover:text-cyan"
                    aria-label="GitHub"
                  >
                    <FaGithub size={16} />
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-line p-2 text-muted hover:text-cyan"
                    aria-label="LinkedIn"
                  >
                    <FaLinkedin size={16} />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
