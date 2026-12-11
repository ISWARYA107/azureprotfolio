import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { GraduationCap, Briefcase, Award } from "lucide-react";
import { timelineItems } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

const TYPE_ICONS = {
  Education: GraduationCap,
  "Practical Experience": Briefcase,
  "Training & Certifications": Award,
};

export default function Timeline() {
  const containerRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !containerRef.current || !lineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            end: "bottom 75%",
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="timeline" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          index="05"
          eyebrow="Education & Journey"
          title="Academic path & practical builds"
          subtitle="A chronological overview of my engineering education, full-stack project builds, and technical training."
        />

        <div ref={containerRef} className="relative pl-6 sm:pl-10">
          {/* Background track */}
          <div className="absolute bottom-2 left-2.5 top-2 w-px bg-line sm:left-4" />
          {/* Scroll-drawn GSAP spine */}
          <div
            ref={lineRef}
            className="absolute bottom-2 left-2.5 top-2 w-px origin-top bg-gradient-to-b from-violet via-violet-soft to-mint sm:left-4"
          />

          <div className="space-y-8">
            {timelineItems.map((item, i) => {
              const Icon = TYPE_ICONS[item.type] || GraduationCap;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: i * 0.08, duration: 0.55 }}
                  className="relative"
                >
                  {/* Timeline node */}
                  <span className="absolute -left-[22px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-mint/60 bg-ink shadow-mint-glow sm:-left-[34px] sm:h-6 sm:w-6">
                    <span className="h-2 w-2 rounded-full bg-mint" />
                  </span>

                  <SpotlightCard as="article" className="rounded-2xl p-6 transition-colors hover:border-violet/45">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 font-mono text-xs text-mint">
                        <Icon size={14} className="text-violet-soft" />
                        <span>{item.type}</span>
                        <span className="text-line">•</span>
                        <span>{item.period}</span>
                      </div>

                      <span className="rounded-full border border-violet/30 bg-violet/10 px-3 py-0.5 font-mono text-[11px] text-violet-soft">
                        {item.status}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold text-paper">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-body text-sm font-medium text-paper/80">
                      {item.organization}
                    </p>
                    <p className="mt-3 font-body text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-surface/80 px-2.5 py-1 font-mono text-[11px] text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
