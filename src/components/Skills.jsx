import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaCode,
  FaReact,
  FaNodeJs,
  FaJava,
  FaPython,
  FaHtml5,
  FaCss3Alt,
  FaGitAlt,
  FaPhp,
  FaDatabase,
} from "react-icons/fa";
import {
  SiC,
  SiCplusplus,
  SiJavascript,
  SiTailwindcss,
  SiExpress,
  SiFlask,
  SiFastapi,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiVercel,
} from "react-icons/si";
import { BarChart3, TerminalSquare, Layers, Wrench, Server, Sparkles } from "lucide-react";
import { skillCategories } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import TechOrbit from "./TechOrbit";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

const FEATURED_STACK = [
  { name: "React", Icon: FaReact, color: "#54E8D2", category: "frontend" },
  { name: "Node.js", Icon: FaNodeJs, color: "#8EE87B", category: "backend" },
  { name: "Express.js", Icon: SiExpress, color: "#F4FBF9", category: "backend" },
  { name: "MongoDB", Icon: SiMongodb, color: "#54E8D2", category: "database" },
  { name: "JavaScript", Icon: SiJavascript, color: "#FFE066", category: "frontend" },
  { name: "Python", Icon: FaPython, color: "#FFB8D8", category: "languages" },
  { name: "Java", Icon: FaJava, color: "#FF78B9", category: "languages" },
  { name: "C / C++", Icon: SiCplusplus, color: "#54E8D2", category: "languages" },
];

const TECH_ICONS = {
  C: SiC,
  "C++": SiCplusplus,
  Java: FaJava,
  Python: FaPython,
  PHP: FaPhp,
  HTML: FaHtml5,
  CSS: FaCss3Alt,
  JavaScript: SiJavascript,
  "React.js": FaReact,
  TailwindCSS: SiTailwindcss,
  "Node.js": FaNodeJs,
  "Express.js": SiExpress,
  "REST APIs": Server,
  Flask: SiFlask,
  "FastAPI (learning)": SiFastapi,
  "MongoDB Atlas": SiMongodb,
  MySQL: SiMysql,
  "SQL (PostgreSQL-compatible)": SiPostgresql,
  "Git & GitHub": FaGitAlt,
  "VS Code": TerminalSquare,
  "Power BI": BarChart3,
  Vercel: SiVercel,
};

const CATEGORY_ICONS = {
  languages: FaCode,
  frontend: Layers,
  backend: Server,
  database: FaDatabase,
  tools: Wrench,
};

const LEVEL_STYLES = {
  Core: "border-cyan/40 bg-cyan/10 text-cyan",
  Proficient: "border-neonpink/40 bg-neonpink/15 text-softpink",
  Applied: "border-teal bg-emeralddeep/80 text-paper",
  Learning: "border-softpink/30 bg-darkgreen text-muted",
};

export default function Skills() {
  const [selectedId, setSelectedId] = useState("all");

  const visibleCategories =
    selectedId === "all"
      ? skillCategories
      : skillCategories.filter((c) => c.id === selectedId);

  return (
    <section id="skills" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <Butterfly className="left-[5%] top-20 hidden lg:block" size={38} delay={0.9} variant="pink" />
      <GlowingFlower className="right-6 bottom-12 hidden opacity-80 lg:block" size={58} />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="02"
          eyebrow="My Skills"
          title="Languages & technologies"
          subtitle="Floating interactive showcase of the languages, frameworks, databases, and tools powering my projects."
        />

        {/* Featured Core Stack Showcase with Small Butterflies Flying Between Icons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="border-prism glass-lotus-card relative mb-10 overflow-hidden rounded-3xl p-5 shadow-prism sm:p-7"
        >
          {/* Small butterflies flying between the technology icons */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-[18%] top-3 z-20"
            animate={{ x: [0, 140, 260, 110, 0], y: [0, 32, -8, 42, 0] }}
            transition={{ repeat: Infinity, duration: 13, ease: "easeInOut" }}
          >
            <Butterfly size={26} variant="pink" flapSpeed={0.62} drift={false} />
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-[20%] z-20 hidden sm:block"
            animate={{ x: [0, -130, -240, -90, 0], y: [0, -34, 8, -24, 0] }}
            transition={{ repeat: Infinity, duration: 15, ease: "easeInOut", delay: 1.2 }}
          >
            <Butterfly size={24} variant="emerald" flapSpeed={0.7} drift={false} />
          </motion.div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-softpink">
              <Sparkles size={14} className="text-neonpink" />
              <span>Core Stack Highlights</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId("all")}
              className="rounded-full border border-cyan/30 bg-darkgreen/80 px-3.5 py-1 font-mono text-[11px] text-cyan transition-colors hover:border-neonpink hover:text-softpink"
            >
              Show All Categories
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
            {FEATURED_STACK.map(({ name, Icon, color, category }, i) => (
              <motion.button
                type="button"
                key={name}
                onClick={() => setSelectedId(category)}
                animate={{ y: [0, i % 2 === 0 ? -5 : 5, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 3.8 + (i % 4) * 0.4,
                  ease: "easeInOut",
                  delay: i * 0.15,
                }}
                whileHover={{ scale: 1.04, y: -4 }}
                className="group flex items-center gap-3 rounded-2xl border border-cyan/25 bg-darkgreen/75 px-4 py-3 text-left backdrop-blur-md transition-all hover:border-neonpink/60 hover:shadow-pink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan/20 bg-void/75 transition-transform group-hover:scale-110">
                  <Icon size={21} style={{ color }} />
                </span>
                <span className="font-display text-sm font-semibold text-paper group-hover:text-softpink">
                  {name}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Category transition pills */}
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedId("all")}
            className={`rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
              selectedId === "all"
                ? "bg-gradient-to-r from-neonpink to-[#FF78B9] font-semibold text-white shadow-pink"
                : "border border-line bg-darkgreen/75 text-muted hover:border-cyan/50 hover:text-cyan"
            }`}
          >
            All Skills
          </button>
          {skillCategories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => setSelectedId(cat.id)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                selectedId === cat.id
                  ? "bg-gradient-to-r from-neonpink to-[#FF78B9] font-semibold text-white shadow-pink"
                  : "border border-line bg-darkgreen/75 text-muted hover:border-cyan/50 hover:text-cyan"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* 3D Glass Skill Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            <AnimatePresence mode="popLayout">
              {visibleCategories.map((cat, idx) => {
                const CatIcon = CATEGORY_ICONS[cat.id] || FaCode;

                return (
                  <motion.div
                    key={cat.id}
                    layout
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: idx * 0.06, duration: 0.45 }}
                    className={
                      cat.id === "tools" && visibleCategories.length === 5
                        ? "sm:col-span-2"
                        : ""
                    }
                  >
                    <TiltCard maxTilt={4} className="h-full rounded-2xl">
                      <SpotlightCard className="border-prism glass-lotus-card group h-full rounded-2xl p-6 transition-all duration-300 hover:shadow-prism">
                        <div className="mb-5 flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-paper">
                              {cat.title}
                            </h3>
                            <p className="mt-0.5 font-body text-xs text-muted">
                              {cat.subtitle}
                            </p>
                          </div>
                          <div className="rounded-xl border border-neonpink/35 bg-darkgreen/90 p-2.5 text-neonpink shadow-pink transition-transform group-hover:rotate-6 group-hover:scale-105">
                            <CatIcon size={17} />
                          </div>
                        </div>

                        <div
                          className={`grid gap-3 ${
                            cat.id === "tools" && visibleCategories.length === 5
                              ? "sm:grid-cols-2"
                              : ""
                          }`}
                        >
                          {cat.items.map((skill, sIdx) => {
                            const SkillIcon = TECH_ICONS[skill.name] || FaCode;
                            const badgeStyle =
                              LEVEL_STYLES[skill.level] || LEVEL_STYLES.Applied;

                            return (
                              <div
                                key={skill.name}
                                className="rounded-xl border border-cyan/15 bg-void/65 p-3 transition-colors hover:border-neonpink/45"
                              >
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <SkillIcon
                                      size={16}
                                      className="shrink-0 text-cyan"
                                    />
                                    <span className="truncate font-body text-sm font-medium text-paper">
                                      {skill.name}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] ${badgeStyle}`}
                                  >
                                    {skill.level}
                                  </span>
                                </div>

                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-darkgreen">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    whileInView={{ width: `${skill.fill}%` }}
                                    viewport={{ once: true, amount: 0.4 }}
                                    transition={{
                                      duration: 0.85,
                                      delay: 0.08 + sIdx * 0.05,
                                      ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="h-full rounded-full bg-gradient-to-r from-teal via-cyan to-neonpink"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </SpotlightCard>
                    </TiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Interactive 3D Orbit Pedestal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="border-prism glass-lotus-card flex flex-col items-center rounded-3xl p-6 shadow-prism lg:sticky lg:top-28 lg:col-span-4"
          >
            <div className="mb-3 w-full text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-softpink">
                Interactive 3D Orbit
              </p>
              <p className="mt-1 font-body text-xs text-muted">
                Hover any floating node to inspect
              </p>
            </div>
            <TechOrbit />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
