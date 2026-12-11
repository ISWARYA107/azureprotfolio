import { motion } from "framer-motion";
import { GraduationCap, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { educationItems } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

export default function Education() {
  return (
    <section id="education" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <Butterfly className="right-[7%] top-20 hidden lg:block" size={36} delay={0.8} variant="pink" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="06"
          eyebrow="Education"
          title="My academic journey"
          subtitle="Undergraduate Computer Science engineering studies and schooling in Perundurai."
        />

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: 3D Academic Visual Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="relative lg:col-span-5"
          >
            <TiltCard maxTilt={5} className="rounded-3xl">
              <div className="border-prism glass-lotus-card relative overflow-hidden rounded-3xl p-8 text-center shadow-prism">
                <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-neonpink/50 bg-darkgreen/90 shadow-pink">
                  <GraduationCap size={40} className="text-cyan" />
                </div>
                <p className="font-serif text-xl italic text-softpink">
                  Kongu Engineering College
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-paper">
                  B.E. Computer Science &amp; Engineering
                </h3>
                <p className="mt-2 font-mono text-xs text-cyan">2024 – 2028</p>
                <div className="mx-auto mt-6 h-px w-3/4 bg-gradient-to-r from-transparent via-neonpink/50 to-transparent" />
                <p className="mt-4 font-body text-xs leading-relaxed text-muted">
                  Building strong foundations in software development, databases,
                  full-stack MERN applications, and machine learning.
                </p>
              </div>
            </TiltCard>
            <GlowingFlower className="-bottom-6 -left-5 z-20" size={64} delay={0.4} />
            <Butterfly className="-right-4 -top-4 z-20" size={30} delay={1.1} variant="emerald" />
          </motion.div>

          {/* Right: Animated Vertical Education Timeline */}
          <div className="relative pl-6 sm:pl-9 lg:col-span-7">
            <div className="absolute bottom-4 left-2.5 top-4 w-[2px] bg-gradient-to-b from-cyan via-neonpink to-teal/40 sm:left-3.5" />

            <div className="space-y-6">
              {educationItems.map((edu, i) => (
                <motion.div
                  key={edu.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: i * 0.1, duration: 0.55 }}
                  className="relative"
                >
                  <span className="absolute -left-[22px] top-7 flex h-5 w-5 items-center justify-center rounded-full border border-cyan/70 bg-void shadow-emerald sm:-left-[31px] sm:h-6 sm:w-6">
                    <span className="h-2 w-2 rounded-full bg-neonpink" />
                  </span>

                  <TiltCard maxTilt={3.5} className="rounded-2xl">
                    <SpotlightCard className="border-prism glass-lotus-card rounded-2xl p-6 transition-all hover:shadow-prism sm:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan">
                          <Calendar size={13} className="text-neonpink" />
                          <span>{edu.period}</span>
                        </span>
                        <span className="rounded-full border border-neonpink/35 bg-neonpink/15 px-3 py-0.5 font-mono text-[11px] text-softpink">
                          {edu.status}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold text-paper">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 font-body text-sm font-medium text-cyan">
                        {edu.institution}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                        <MapPin size={12} className="text-softpink" />
                        <span>{edu.location}</span>
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-cyan/15 pt-4">
                        {edu.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-center gap-2 font-body text-sm text-paper/85"
                          >
                            <CheckCircle2 size={14} className="shrink-0 text-cyan" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </SpotlightCard>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
