import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  Calendar,
  Activity,
  ShoppingBag,
  Users,
  BrainCircuit,
  BookOpen,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  GalleryHorizontal,
} from "lucide-react";
import { FaGithub, FaReact, FaNodeJs, FaPython, FaJava } from "react-icons/fa";
import { SiMongodb, SiExpress, SiTensorflow, SiMysql } from "react-icons/si";
import { projects } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import { CornerLandingButterfly, GlowingFlower, Butterfly } from "./FloatingBotanicals";

const CATEGORIES = ["All", "Full-Stack MERN", "Python & ML", "Java & SQL"];

const STACK_ICON_MAP = {
  React: FaReact,
  "Node.js": FaNodeJs,
  "Express.js": SiExpress,
  MongoDB: SiMongodb,
  Python: FaPython,
  TensorFlow: SiTensorflow,
  Java: FaJava,
  SQL: SiMysql,
};

function ProjectPreview({ project, tall = false }) {
  const { previewType, title, type, url, stack } = project;
  const hostLabel =
    type === "live"
      ? url.replace("https://", "").replace(/\/$/, "")
      : "github.com/ISWARYA107";

  return (
    <div
      className={`relative overflow-hidden border-b border-cyan/15 bg-gradient-to-br from-emeralddeep/85 via-darkgreen to-void p-4 sm:p-5 ${
        tall ? "h-56 sm:h-60" : "h-48"
      }`}
    >
      {/* Glowing radial halos */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-neonpink/25 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-cyan/20 blur-2xl" />

      {/* Top mini browser chrome */}
      <div className="relative z-10 mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neonpink/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-softpink/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-cyan/80" />
          </div>
          <span className="truncate rounded-md border border-cyan/20 bg-void/75 px-2.5 py-0.5 font-mono text-[10px] text-muted">
            {hostLabel}
          </span>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
            type === "live"
              ? "border-cyan/45 bg-cyan/15 text-cyan"
              : "border-neonpink/45 bg-neonpink/15 text-softpink"
          }`}
        >
          {type === "live" ? "Live Demo" : "GitHub"}
        </span>
      </div>

      {/* Animated preview card with zoom on hover */}
      <div className="relative z-10 rounded-xl border border-cyan/20 bg-void/85 p-3.5 shadow-glass transition-transform duration-500 group-hover:scale-[1.03]">
        {previewType === "club" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan">
                <Users size={13} /> Club Registration &amp; Events
              </span>
              <span className="rounded bg-neonpink/20 px-2 py-0.5 font-mono text-[9px] text-softpink">
                MongoDB Atlas
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
              <div className="rounded-lg border border-cyan/15 bg-darkgreen/80 p-2">
                <p className="text-muted">Portal</p>
                <p className="mt-0.5 text-paper">Student Clubs</p>
              </div>
              <div className="rounded-lg border border-cyan/15 bg-darkgreen/80 p-2">
                <p className="text-muted">Enrollment</p>
                <p className="mt-0.5 text-cyan">Active ✓</p>
              </div>
              <div className="rounded-lg border border-cyan/15 bg-darkgreen/80 p-2">
                <p className="text-muted">APIs</p>
                <p className="mt-0.5 text-softpink">RESTful</p>
              </div>
            </div>
          </div>
        )}

        {previewType === "food" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-softpink">
                <ShoppingBag size={13} /> Food Delivery Platform
              </span>
              <span className="rounded bg-cyan/15 px-2 py-0.5 font-mono text-[9px] text-cyan">
                Auth &amp; Cart
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
              <div className="flex items-center justify-between rounded-lg border border-cyan/15 bg-darkgreen/80 px-2.5 py-2">
                <span className="text-paper/90">Menu Browsing</span>
                <span className="text-cyan">200</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-neonpink/20 bg-darkgreen/80 px-2.5 py-2">
                <span className="text-paper/90">Order Flow</span>
                <span className="text-softpink">201</span>
              </div>
            </div>
          </div>
        )}

        {previewType === "hospital" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan">
                <Activity size={13} /> Hospital Workflows
              </span>
              <span className="rounded bg-neonpink/20 px-1.5 py-0.5 font-mono text-[9px] text-softpink">
                MERN
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
              <div className="rounded-md border border-cyan/15 bg-darkgreen/80 p-2">
                <p className="text-muted">Appointments</p>
                <p className="mt-0.5 text-paper">Managed</p>
              </div>
              <div className="rounded-md border border-cyan/15 bg-darkgreen/80 p-2">
                <p className="text-muted">Records</p>
                <p className="mt-0.5 text-cyan">Synced ✓</p>
              </div>
            </div>
          </div>
        )}

        {previewType === "ml" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-softpink">
                <BrainCircuit size={13} /> TensorFlow / Keras OOP
              </span>
              <span className="rounded bg-cyan/15 px-1.5 py-0.5 font-mono text-[9px] text-cyan">
                Deep Learning
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 font-mono text-[9px] text-muted">
              <span className="rounded bg-darkgreen px-2 py-1 text-paper">
                Preprocess
              </span>
              <span className="text-neonpink">→</span>
              <span className="rounded bg-darkgreen px-2 py-1 text-softpink">
                Keras
              </span>
              <span className="text-cyan">→</span>
              <span className="rounded bg-darkgreen px-2 py-1 text-cyan">
                Evaluate
              </span>
            </div>
          </div>
        )}

        {previewType === "library" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan">
                <BookOpen size={13} /> Java + JDBC Console
              </span>
              <span className="rounded bg-neonpink/20 px-1.5 py-0.5 font-mono text-[9px] text-softpink">
                SQL CRUD
              </span>
            </div>
            <div className="rounded bg-darkgreen px-2.5 py-1.5 font-mono text-[10px] text-paper/90">
              <span className="text-softpink">SELECT</span> *{" "}
              <span className="text-softpink">FROM</span> books{" "}
              <span className="text-cyan">WHERE</span> status = &apos;open&apos;;
            </div>
          </div>
        )}
      </div>

      {/* Floating micro tech icons */}
      <div className="mt-2.5 flex items-center justify-end gap-1.5">
        {stack.slice(0, 3).map((tech) => {
          const Icon = STACK_ICON_MAP[tech];
          if (!Icon) return null;
          return (
            <span
              key={tech}
              className="flex h-6 w-6 items-center justify-center rounded-lg border border-cyan/20 bg-void/80 text-cyan"
              title={tech}
            >
              <Icon size={12} />
            </span>
          );
        })}
      </div>

      <span className="sr-only">{title} preview</span>
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  if (!project) return null;
  const isLive = project.type === "live";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-void/85 px-4 py-8 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="border-prism glass-emerald relative w-full max-w-2xl overflow-hidden rounded-3xl shadow-prism"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-neonpink/40 bg-void/85 text-paper transition-colors hover:border-cyan hover:text-cyan"
          aria-label="Close project details"
        >
          <X size={16} />
        </button>

        <ProjectPreview project={project} tall />

        <div className="p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
            <span className="text-softpink">{project.category}</span>
            {project.period && (
              <>
                <span className="text-line">•</span>
                <span className="inline-flex items-center gap-1 text-cyan">
                  <Calendar size={12} />
                  {project.period}
                </span>
              </>
            )}
          </div>

          <h3 className="font-display text-2xl font-bold text-paper sm:text-3xl">
            {project.title}
          </h3>

          <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
            {project.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-cyan/25 bg-darkgreen px-3 py-1 font-mono text-xs text-cyan"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-cyan/15 pt-5">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-cyan/35 bg-darkgreen px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-cyan hover:text-cyan"
            >
              <FaGithub size={16} />
              <span>View GitHub</span>
            </a>
            {isLive && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neonpink to-[#FF78B9] px-6 py-2.5 text-sm font-semibold text-void shadow-pink transition-all hover:brightness-110"
              >
                <ExternalLink size={15} />
                <span>Open Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProjectCard({ project, onExpand, active = false, index = 0 }) {
  const isLive = project.type === "live";
  const [cardHovered, setCardHovered] = useState(false);

  return (
    <TiltCard maxTilt={5} className="relative h-full rounded-2xl">
      {/* Butterfly lands on card corner and flies away on hover */}
      <CornerLandingButterfly
        hovered={cardHovered}
        variant={index % 2 === 0 ? "pink" : "emerald"}
        className="absolute -right-2 -top-3 z-30"
      />

      <div
        onMouseEnter={() => setCardHovered(true)}
        onMouseLeave={() => setCardHovered(false)}
        data-cursor="project-card"
        className="h-full"
      >
        <SpotlightCard
          as="article"
          className={`border-prism glass-lotus-card project-card-glow group flex h-full flex-col rounded-2xl transition-all duration-300 ${
            active ? "shadow-prism ring-1 ring-neonpink/45" : "hover:shadow-prism"
          }`}
        >
        <ProjectPreview project={project} />

        <div className="flex flex-1 flex-col p-6">
          <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
            <span className="text-softpink">{project.category}</span>
            {project.period && (
              <span className="inline-flex items-center gap-1 text-cyan/80">
                <Calendar size={11} />
                {project.period}
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-semibold text-paper transition-colors group-hover:text-cyan">
              {project.title}
            </h3>
            <button
              type="button"
              onClick={() => onExpand(project)}
              className="shrink-0 rounded-lg border border-cyan/25 bg-darkgreen/80 p-1.5 text-muted transition-colors hover:border-neonpink/60 hover:text-softpink"
              aria-label={`Expand ${project.title}`}
              title="Expand project details"
            >
              <Maximize2 size={14} />
            </button>
          </div>

          <p className="mt-2.5 flex-1 font-body text-sm leading-relaxed text-muted">
            {project.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-cyan/20 bg-darkgreen/90 px-2.5 py-1 font-mono text-[11px] text-cyan"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2.5 border-t border-cyan/15 pt-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 rounded-full border border-cyan/35 bg-darkgreen/85 px-4 py-2 text-xs font-semibold text-paper transition-all hover:border-cyan hover:text-cyan ${
                isLive ? "flex-1" : "w-full"
              }`}
            >
              <FaGithub size={14} />
              <span>GitHub</span>
            </a>

            {isLive && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neonpink to-[#FF78B9] px-4 py-2 text-xs font-semibold text-void shadow-pink transition-all hover:brightness-110"
              >
                <ExternalLink size={14} />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </SpotlightCard>
      </div>
    </TiltCard>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("carousel"); // carousel | grid
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const trackRef = useRef(null);

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((p) => p.category === filter);

  const safeIndex = activeIndex >= filtered.length ? 0 : activeIndex;

  const slideTo = (index) => {
    const next = (index + filtered.length) % filtered.length;
    setActiveIndex(next);
    const el = trackRef.current?.children?.[next];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  return (
    <section id="projects" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <GlowingFlower className="right-6 top-24 hidden opacity-80 lg:block" size={62} />
      <Butterfly className="left-[5%] top-28 hidden lg:block" size={34} delay={0.7} variant="emerald" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="03"
          eyebrow="My Projects"
          title="Selected 3D project showcase"
          subtitle="Deployed MERN applications open live demos. Others link to source code on GitHub."
        />

        {/* Controls Bar: Category Filter + Carousel/Grid Toggle */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setFilter(cat);
                  setActiveIndex(0);
                }}
                className={`rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                  filter === cat
                    ? "bg-gradient-to-r from-neonpink to-[#FF78B9] font-semibold text-void shadow-pink"
                    : "border border-line bg-darkgreen/75 text-muted hover:border-cyan/50 hover:text-cyan"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-line bg-darkgreen/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("carousel")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  viewMode === "carousel"
                    ? "bg-emeralddeep text-cyan"
                    : "text-muted hover:text-paper"
                }`}
              >
                <GalleryHorizontal size={13} />
                <span>Carousel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  viewMode === "grid"
                    ? "bg-emeralddeep text-cyan"
                    : "text-muted hover:text-paper"
                }`}
              >
                <LayoutGrid size={13} />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal 3D Carousel View */}
        {viewMode === "carousel" ? (
          <div>
            <div
              ref={trackRef}
              className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filtered.map((project, idx) => (
                <div
                  key={project.id}
                  className="w-[88vw] shrink-0 snap-center sm:w-[400px] lg:w-[375px]"
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <ProjectCard
                    project={project}
                    onExpand={setSelectedProject}
                    active={idx === safeIndex}
                    index={idx}
                  />
                </div>
              ))}
            </div>

            {/* Carousel Controls */}
            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => slideTo(safeIndex - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan/35 bg-darkgreen/80 text-cyan transition-colors hover:border-neonpink hover:text-softpink"
                aria-label="Previous project"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-2">
                {filtered.map((p, idx) => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => slideTo(idx)}
                    aria-label={`Focus ${p.title}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-7 bg-gradient-to-r from-cyan to-neonpink"
                        : "w-2 bg-line hover:bg-muted"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => slideTo(safeIndex + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan/35 bg-darkgreen/80 text-cyan transition-colors hover:border-neonpink hover:text-softpink"
                aria-label="Next project"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        ) : (
          /* Grid View */
          <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                onExpand={setSelectedProject}
                index={idx}
              />
            ))}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
