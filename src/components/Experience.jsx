import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { Briefcase, Terminal, Sparkles, CheckCircle2 } from "lucide-react";
import { experienceItems } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const containerRef = useRef(null);
  const spineRef = useRef(null);
  const timelineButterflyRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !containerRef.current || !spineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineRef.current,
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

      if (timelineButterflyRef.current) {
        gsap.fromTo(
          timelineButterflyRef.current,
          { top: "2%" },
          {
            top: "92%",
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 75%",
              end: "bottom 75%",
              scrub: 0.6,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <Butterfly className="right-[6%] top-20 hidden lg:block" size={36} delay={0.5} variant="pink" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="04"
          eyebrow="Experience & Training"
          title="Learning, building & growing"
          subtitle="Hands-on full-stack MERN builds, applied ML development, and structured technical training."
        />

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Animated Vertical Timeline with Butterfly Following Spine */}
          <div ref={containerRef} className="relative pl-6 sm:pl-9 lg:col-span-7">
            <div className="absolute bottom-3 left-2.5 top-3 w-px bg-line sm:left-3.5" />
            <div
              ref={spineRef}
              className="absolute bottom-3 left-2.5 top-3 w-[2px] origin-top bg-gradient-to-b from-cyan via-softpink to-neonpink shadow-[0_0_12px_rgba(255,79,163,0.65)] sm:left-3.5"
            />

            {/* Butterfly gently following the vertical timeline */}
            <div
              ref={timelineButterflyRef}
              className="pointer-events-none absolute -left-2 z-20 -translate-y-1/2 sm:-left-1"
              style={{ top: "4%" }}
              aria-hidden="true"
            >
              <Butterfly size={30} variant="pink" flapSpeed={0.72} drift={false} />
            </div>

            <div className="space-y-6">
              {experienceItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: i * 0.08, duration: 0.55 }}
                  className="relative"
                >
                  <span className="absolute -left-[22px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-neonpink/70 bg-void shadow-pink sm:-left-[31px] sm:h-6 sm:w-6">
                    <span className="h-2 w-2 rounded-full bg-cyan" />
                  </span>

                  <SpotlightCard className="border-prism glass-lotus-card rounded-2xl p-6 transition-all hover:shadow-prism">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-cyan">
                        <Briefcase size={13} className="text-neonpink" />
                        <span>{item.period}</span>
                      </span>
                      <span className="rounded-full border border-neonpink/35 bg-neonpink/10 px-3 py-0.5 font-mono text-[10px] text-softpink">
                        {item.type}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold text-paper sm:text-xl">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 font-body text-xs font-medium text-cyan/90">
                      {item.organization}
                    </p>
                    <p className="mt-2.5 font-body text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-cyan/20 bg-darkgreen/85 px-2.5 py-1 font-mono text-[10px] text-cyan"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: 3D Developer Focus Visual Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="relative lg:col-span-5"
          >
            <TiltCard maxTilt={5} className="rounded-3xl">
              <div className="border-prism glass-lotus-card relative overflow-hidden rounded-3xl p-7 shadow-prism">
                <div className="mb-5 flex items-center justify-between border-b border-cyan/15 pb-3.5">
                  <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                    <Terminal size={14} className="text-neonpink" />
                    <span>internship_readiness.ts</span>
                  </div>
                  <Sparkles size={14} className="text-softpink" />
                </div>

                <div className="space-y-3 font-mono text-xs sm:text-[13px]">
                  <p className="text-muted">
                    <span className="text-neonpink">const</span>{" "}
                    <span className="text-cyan">focus</span> = {"{"}
                  </p>
                  <p className="pl-4 text-paper">
                    stack:{" "}
                    <span className="text-softpink">
                      &quot;MERN &amp; Python Backend&quot;
                    </span>
                    ,
                  </p>
                  <p className="pl-4 text-paper">
                    databases:{" "}
                    <span className="text-cyan">
                      &quot;MongoDB Atlas, MySQL, SQL&quot;
                    </span>
                    ,
                  </p>
                  <p className="pl-4 text-paper">
                    workflow:{" "}
                    <span className="text-softpink">
                      &quot;Git branching &amp; REST APIs&quot;
                    </span>
                    ,
                  </p>
                  <p className="pl-4 text-paper">
                    openToInternships:{" "}
                    <span className="text-cyan">true</span>
                  </p>
                  <p className="text-muted">{"}"};</p>
                </div>

                <div className="mt-6 space-y-2.5 rounded-2xl border border-cyan/20 bg-void/70 p-4">
                  {[
                    "Clean REST API design & UI-to-API integration",
                    "Version control with Git & GitHub",
                    "Eager to contribute from day one",
                  ].map((point) => (
                    <div
                      key={point}
                      className="flex items-center gap-2 font-body text-xs text-paper/90"
                    >
                      <CheckCircle2 size={13} className="shrink-0 text-cyan" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TiltCard>
            <GlowingFlower className="-bottom-6 -right-4 z-20" size={62} delay={0.7} />
            <Butterfly className="-left-4 -top-5 z-20" size={30} delay={1.0} variant="emerald" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
