import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Download, Mail, Rocket, Terminal } from "lucide-react";
import { FaGithub, FaLinkedin, FaReact, FaNodeJs, FaPython } from "react-icons/fa";
import { SiMongodb } from "react-icons/si";
import portraitImg from "../assets/portrait.jpg";
import { profile, roles } from "../data";
import useTypewriter from "../hooks/useTypewriter";
import MagneticButton from "./MagneticButton";
import { Butterfly, GlowingFlower, FloatingPetal } from "./FloatingBotanicals";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const typed = useTypewriter(roles);
  const heroRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleParallax = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 11, ry: px * 13 });
  };

  const resetParallax = () => setTilt({ rx: 0, ry: 0 });

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen items-center overflow-hidden px-4 pt-28 pb-20 sm:px-6 lg:pt-32"
    >
      {/* Far-left vertical Scroll Down glass pill (matching reference image) */}
      <button
        type="button"
        onClick={() =>
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
        }
        className="glass-emerald border-prism fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-full px-2.5 py-4 font-mono text-[10px] tracking-[0.2em] text-softpink shadow-pink transition-all hover:scale-105 hover:text-cyan 2xl:flex"
        aria-label="Scroll down to About section"
      >
        <span className="[writing-mode:vertical-rl]">Scroll Down</span>
        <ArrowDown size={13} className="animate-bounce text-neonpink" />
      </button>

      {/* Ambient Floating Butterflies & Lotus Accents */}
      <Butterfly className="left-[5%] top-[16%] hidden lg:block" size={44} delay={0.2} variant="pink" />
      <Butterfly className="right-[5%] top-[14%]" size={40} delay={1.1} variant="emerald" />
      <FloatingPetal className="left-[44%] top-[13%] hidden md:block" delay={0.6} />
      <GlowingFlower className="bottom-4 left-4 hidden opacity-90 sm:block" size={74} />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: Luminous Developer Hero Intro */}
        <div className="lg:col-span-7">
          {/* Script Greeting with Glowing Heart & Flourish */}
          <div className="hero-reveal flex items-center gap-3">
            <p className="font-serif text-3xl italic text-softpink sm:text-4xl">
              Hello, I&apos;m
            </p>
            <svg
              width="98"
              height="28"
              viewBox="0 0 98 28"
              fill="none"
              aria-hidden="true"
              className="drop-shadow-[0_0_10px_rgba(255,79,163,0.75)]"
            >
              <path
                d="M14 20C14 20 5 13.5 5 8C5 4.8 7.5 2.5 10.5 2.5C12.3 2.5 13.6 3.5 14 4.8C14.4 3.5 15.7 2.5 17.5 2.5C20.5 2.5 23 4.8 23 8C23 13.5 14 20 14 20Z"
                stroke="#FFB8D8"
                strokeWidth="1.7"
                fill="rgba(255,79,163,0.22)"
              />
              <path
                d="M25 13C40 12 46 23 62 20C74 18 82 10 95 14"
                stroke="url(#heroFlourish)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="heroFlourish" x1="25" y1="13" x2="95" y2="14">
                  <stop offset="0%" stopColor="#FF4FA3" />
                  <stop offset="65%" stopColor="#FFB8D8" />
                  <stop offset="100%" stopColor="#54E8D2" stopOpacity="0.2" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <h1
            className="hero-reveal mt-1 font-display text-5xl font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-[4.65rem]"
            style={{
              textShadow:
                "0 0 38px rgba(84, 232, 210, 0.22), 0 0 46px rgba(255, 79, 163, 0.22)",
            }}
          >
            <span className="text-gradient">{profile.name}</span>
          </h1>

          <div className="hero-reveal mt-2.5 flex flex-wrap items-center gap-3">
            <p className="font-display text-2xl font-bold tracking-tight text-paper sm:text-3xl">
              Full-Stack{" "}
              <span className="text-neonpink drop-shadow-[0_0_16px_rgba(255,79,163,0.55)]">
                Developer
              </span>
            </p>
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-darkgreen/75 px-3 py-1 font-mono text-xs text-cyan backdrop-blur-md">
              <Terminal size={13} className="text-neonpink" />
              <span>{typed}</span>
              <span className="inline-block h-3.5 w-[2px] animate-pulse bg-neonpink" />
            </span>
          </div>

          <p className="hero-reveal mt-5 max-w-xl font-body text-base leading-relaxed text-paper/85 sm:text-[1.06rem]">
            {profile.tagline}{" "}
            <span className="text-muted">
              3rd-year B.E. CSE student at {profile.college} crafting responsive MERN
              apps, clean REST APIs, and applied ML systems.
            </span>
          </p>

          {/* Primary Action Buttons */}
          <div className="hero-reveal mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              onClick={() =>
                document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex items-center gap-2.5 rounded-full border border-softpink/55 bg-gradient-to-r from-neonpink via-[#FF3E9B] to-[#FF78B9] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_rgba(255,79,163,0.65)] transition-all hover:brightness-110"
            >
              <Rocket size={16} />
              <span>View My Projects</span>
              <ArrowRight size={16} />
            </MagneticButton>

            <MagneticButton
              as="a"
              href={profile.resumeUrl}
              download="Iswarya_S_Resume.pdf"
              className="glass-emerald inline-flex items-center gap-2 rounded-full border border-cyan/40 px-6 py-3.5 text-sm font-medium text-paper transition-all hover:border-neonpink/70 hover:text-softpink hover:shadow-pink"
            >
              <Download size={15} className="text-cyan" />
              <span>Download Resume</span>
            </MagneticButton>
          </div>

          {/* Social Links */}
          <div className="hero-reveal mt-7 flex items-center gap-3.5">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-emerald flex h-11 w-11 items-center justify-center rounded-full border border-cyan/30 text-paper/90 transition-all hover:-translate-y-0.5 hover:border-cyan hover:text-cyan hover:shadow-emerald"
              aria-label="GitHub profile"
            >
              <FaGithub size={19} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-emerald flex h-11 w-11 items-center justify-center rounded-full border border-neonpink/35 text-paper/90 transition-all hover:-translate-y-0.5 hover:border-neonpink hover:text-softpink hover:shadow-pink"
              aria-label="LinkedIn profile"
            >
              <FaLinkedin size={19} />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="glass-emerald flex h-11 w-11 items-center justify-center rounded-full border border-cyan/30 text-paper/90 transition-all hover:-translate-y-0.5 hover:border-neonpink hover:text-softpink hover:shadow-pink"
              aria-label="Email"
            >
              <Mail size={19} />
            </a>
          </div>
        </div>

        {/* Right: Magical Portrait Stage with Orbiting Pink Butterfly Trails */}
        <div
          className="hero-reveal relative flex items-center justify-center lg:col-span-5"
          onMouseMove={handleParallax}
          onMouseLeave={resetParallax}
        >
          <div
            className="relative flex h-[380px] w-[350px] items-center justify-center sm:h-[450px] sm:w-[430px]"
            style={{
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {/* Ambient Emerald & Neon Pink Halo */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-teal/40 via-transparent to-neonpink/35 blur-3xl" />

            {/* Luminous Glowing Pink Orbital Butterfly Trails */}
            <motion.svg
              viewBox="0 0 420 420"
              className="pointer-events-none absolute inset-0 h-full w-full"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
            >
              <defs>
                <linearGradient id="orbitTrailPink" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF4FA3" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#FFB8D8" stopOpacity="0.7" />
                  <stop offset="85%" stopColor="#54E8D2" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#FF4FA3" stopOpacity="0" />
                </linearGradient>
              </defs>
              <ellipse
                cx="210"
                cy="210"
                rx="192"
                ry="116"
                transform="rotate(-22 210 210)"
                fill="none"
                stroke="url(#orbitTrailPink)"
                strokeWidth="2.4"
                strokeDasharray="18 6 4 6"
                className="drop-shadow-[0_0_10px_rgba(255,79,163,0.8)]"
              />
              <circle cx="385" cy="142" r="4.5" fill="#FFB8D8" />
              <circle cx="385" cy="142" r="10" fill="#FF4FA3" fillOpacity="0.32" />
            </motion.svg>

            <motion.svg
              viewBox="0 0 420 420"
              className="pointer-events-none absolute inset-0 h-full w-full"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 34, ease: "linear" }}
            >
              <ellipse
                cx="210"
                cy="210"
                rx="178"
                ry="104"
                transform="rotate(24 210 210)"
                fill="none"
                stroke="rgba(84, 232, 210, 0.55)"
                strokeWidth="1.8"
                strokeDasharray="12 10 3 8"
                className="drop-shadow-[0_0_8px_rgba(84,232,210,0.6)]"
              />
              <circle cx="48" cy="140" r="3.8" fill="#54E8D2" />
            </motion.svg>

            {/* Orbiting Butterflies Around Portrait */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
            >
              <div className="absolute right-2 top-16">
                <Butterfly size={36} variant="pink" flapSpeed={0.62} drift={false} />
              </div>
              <div className="absolute bottom-16 left-2">
                <Butterfly size={30} variant="emerald" flapSpeed={0.74} drift={false} />
              </div>
            </motion.div>

            {/* Floating Tech Stack Badges */}
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }}
              className="glass-emerald absolute left-1 top-12 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan/45 shadow-emerald"
              title="React.js"
            >
              <FaReact size={21} className="text-cyan" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{ repeat: Infinity, duration: 4.8, ease: "easeInOut", delay: 0.4 }}
              className="glass-emerald absolute right-2 top-14 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-neonpink/45 shadow-pink"
              title="Node.js"
            >
              <FaNodeJs size={21} className="text-softpink" />
            </motion.div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.8 }}
              className="glass-emerald absolute bottom-14 left-1 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan/45 shadow-emerald"
              title="MongoDB"
            >
              <SiMongodb size={21} className="text-cyan" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1.1 }}
              className="glass-emerald absolute bottom-14 right-2 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-neonpink/45 shadow-pink"
              title="Python"
            >
              <FaPython size={21} className="text-softpink" />
            </motion.div>

            {/* Preserved Original Profile Photograph */}
            <div className="border-prism relative z-10 h-[280px] w-[280px] overflow-hidden rounded-full bg-darkgreen/75 p-1.5 shadow-[0_0_55px_rgba(255,79,163,0.28),0_0_45px_rgba(84,232,210,0.2)] sm:h-[330px] sm:w-[330px]">
              <div className="relative h-full w-full overflow-hidden rounded-full bg-emeralddeep/40">
                <img
                  src={portraitImg}
                  alt="Iswarya S portrait"
                  className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    boxShadow:
                      "inset 0 0 38px rgba(3, 27, 25, 0.52), inset 0 -26px 40px rgba(255, 79, 163, 0.22)",
                  }}
                />
              </div>
            </div>

            {/* Magical Lotus Flowers Framing Portrait Base */}
            <GlowingFlower className="-bottom-3 right-8 z-20" size={68} delay={0.5} />
            <GlowingFlower className="-bottom-2 left-8 z-20" size={50} delay={1.2} />
            <Butterfly className="-right-3 top-1/2 z-20" size={34} delay={0.6} variant="pink" />
          </div>
        </div>
      </div>
    </section>
  );
}
