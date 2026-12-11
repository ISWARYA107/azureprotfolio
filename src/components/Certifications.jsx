import { motion } from "framer-motion";
import { Award, BadgeCheck, Cpu, Cloud, BarChart3, Sparkles } from "lucide-react";
import { certifications } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import TiltCard from "./TiltCard";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

const CERT_ICONS = {
  "ibm-ml": Cpu,
  salesforce: Cloud,
  "nptel-hci": Sparkles,
  "nonformal-ml": Award,
  "nonformal-powerbi": BarChart3,
};

export default function Certifications() {
  return (
    <section id="certifications" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <GlowingFlower className="bottom-10 left-6 hidden opacity-85 lg:block" size={60} />
      <Butterfly className="right-[6%] top-20 hidden lg:block" size={34} delay={0.7} variant="emerald" />
      <Butterfly className="left-[8%] top-24 hidden lg:block" size={28} delay={1.4} variant="pink" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="05"
          eyebrow="My Certifications"
          title="Verified credentials & training"
          subtitle="Certifications and structured training across Machine Learning, Deep Learning, Human-Computer Interaction, Cloud, and Power BI."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, i) => {
            const Icon = CERT_ICONS[cert.id] || BadgeCheck;
            return (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                className="relative"
              >
                <TiltCard maxTilt={5} className="h-full rounded-2xl">
                  <SpotlightCard
                    as="article"
                    className="border-prism glass-lotus-card group flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-prism"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="inline-flex rounded-xl border border-neonpink/45 bg-darkgreen/90 p-2.5 text-neonpink shadow-pink transition-transform group-hover:scale-105 group-hover:text-cyan">
                          <Icon size={18} />
                        </div>
                        <span className="rounded-full border border-cyan/30 bg-darkgreen/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan">
                          {cert.category}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold leading-snug text-paper">
                        {cert.title}
                      </h3>

                      <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-softpink">
                        <BadgeCheck size={13} className="text-neonpink" />
                        <span>{cert.issuer}</span>
                      </p>

                      <p className="mt-3 font-body text-sm leading-relaxed text-muted">
                        {cert.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Glowing 3D Platform Pedestal Bar */}
        <div className="mx-auto mt-10 h-2 w-2/3 rounded-full bg-gradient-to-r from-transparent via-neonpink/50 to-transparent blur-[2px]" />
      </div>
    </section>
  );
}
