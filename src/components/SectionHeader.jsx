import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function SectionHeader({ index, eyebrow, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mb-14 text-center"
    >
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-neonpink/35 bg-darkgreen/75 px-4 py-1 font-mono text-xs uppercase tracking-[0.2em] text-softpink shadow-pink">
        <Sparkles size={12} className="text-neonpink" />
        {index && <span className="text-cyan">{index}</span>}
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display text-3xl font-bold tracking-tight text-paper sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-3.5 max-w-2xl font-body text-sm leading-relaxed text-muted sm:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
