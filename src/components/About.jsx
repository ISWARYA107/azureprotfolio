import { motion } from "framer-motion";
import { Code2, Database, Layers, GraduationCap, MapPin } from "lucide-react";
import portraitImg from "../assets/portrait.jpg";
import { profile, aboutHighlights } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

const HIGHLIGHT_ICONS = {
  mern: Layers,
  db: Database,
  code: Code2,
};

export default function About() {
  return (
    <section id="about" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <Butterfly className="right-[7%] top-16 hidden md:block" size={36} delay={0.5} variant="pink" />
      <Butterfly className="left-[4%] bottom-16 hidden lg:block" size={32} delay={1.3} variant="emerald" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="01"
          eyebrow="About Me"
          title="What I bring to the table"
          subtitle="A 3rd-year Computer Science & Engineering student dedicated to building practical full-stack applications and clean software."
        />

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: 3D Floating Glass Portrait Frame with Lotus & Butterfly */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="relative mx-auto w-full max-w-sm lg:col-span-5"
          >
            <TiltCard maxTilt={6} className="rounded-3xl">
              <div className="border-prism glass-lotus-card relative overflow-hidden rounded-3xl p-4 shadow-prism">
                <div className="relative aspect-[4/4.6] overflow-hidden rounded-2xl bg-darkgreen">
                  <img
                    src={portraitImg}
                    alt="Iswarya S — B.E. CSE Student"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-lg font-bold text-paper">
                        {profile.name}
                      </p>
                      <p className="font-mono text-[11px] text-cyan">
                        {profile.role}
                      </p>
                    </div>
                    <span className="rounded-full border border-neonpink/55 bg-void/80 px-3 py-1 font-mono text-[10px] text-softpink shadow-pink">
                      B.E. CSE
                    </span>
                  </div>
                </div>
              </div>
            </TiltCard>
            <GlowingFlower className="-bottom-6 -left-6 z-20" size={72} />
            <GlowingFlower className="-right-5 -top-5 z-20" size={54} delay={0.9} />
            <Butterfly className="-right-6 bottom-16 z-20" size={30} delay={0.4} variant="emerald" />
          </motion.div>

          {/* Right: Glassmorphism About Me Card & Highlights */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="space-y-5 lg:col-span-7"
          >
            <SpotlightCard className="border-prism glass-lotus-card rounded-3xl p-6 sm:p-8">
              <p className="font-body text-base leading-relaxed text-paper/90 sm:text-lg">
                {profile.summary}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-cyan/25 bg-darkgreen/70 p-4 backdrop-blur-md">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan">
                    <GraduationCap size={14} />
                    <span>Education</span>
                  </p>
                  <p className="mt-1.5 font-display text-sm font-semibold text-paper">
                    {profile.degree}
                  </p>
                  <p className="mt-0.5 font-body text-xs text-muted">
                    {profile.college} ({profile.graduationPeriod})
                  </p>
                </div>

                <div className="rounded-2xl border border-neonpink/30 bg-darkgreen/70 p-4 backdrop-blur-md">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-softpink">
                    <MapPin size={14} />
                    <span>Location</span>
                  </p>
                  <p className="mt-1.5 font-display text-sm font-semibold text-paper">
                    {profile.location}
                  </p>
                  <p className="mt-0.5 font-body text-xs text-muted">
                    Open to full-stack &amp; software internships
                  </p>
                </div>
              </div>
            </SpotlightCard>

            {/* Preserved 3 Core Highlights */}
            <div className="grid gap-4 sm:grid-cols-3">
              {aboutHighlights.map((h, i) => {
                const Icon = HIGHLIGHT_ICONS[h.id] || Code2;
                return (
                  <motion.div
                    key={h.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                  >
                    <SpotlightCard
                      as="article"
                      className="glass-lotus-card group h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-neonpink/55 hover:shadow-pink"
                    >
                      <div className="mb-3.5 inline-flex rounded-xl border border-cyan/25 bg-emeralddeep/70 p-2.5 text-cyan transition-colors group-hover:border-neonpink/50 group-hover:bg-neonpink/15 group-hover:text-softpink">
                        <Icon size={20} />
                      </div>
                      <h3 className="font-display text-base font-semibold text-paper">
                        {h.title}
                      </h3>
                      <p className="mt-1.5 font-body text-xs leading-relaxed text-muted">
                        {h.text}
                      </p>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
