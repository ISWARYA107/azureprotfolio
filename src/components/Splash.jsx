import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Splash({ onDone }) {
  const [stage, setStage] = useState(0); // 0: monogram, 1: name reveal, 2: curtain open
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onDone();
      return;
    }

    const t1 = setTimeout(() => setStage(1), 520);
    const t2 = setTimeout(() => setStage(2), 1650);
    const t3 = setTimeout(() => setExiting(true), 2150);
    const t4 = setTimeout(onDone, 2650);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [onDone]);

  const letters = "Iswarya S.".split("");

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          className="fixed inset-0 z-[100] overflow-hidden bg-ink"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Split curtain panels */}
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 border-r border-white/5 bg-ink"
            animate={stage === 2 ? { x: "-100%" } : { x: 0 }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 border-l border-white/5 bg-ink"
            animate={stage === 2 ? { x: "100%" } : { x: 0 }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          />

          <div className="pointer-events-none absolute inset-0 bg-violet-glow" />
          <div className="pointer-events-none absolute inset-0 bg-mint-glow" />

          <button
            onClick={onDone}
            className="absolute right-6 top-6 z-20 rounded-full border border-line/80 bg-surface/60 px-3.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-mint/50 hover:text-paper"
          >
            Skip intro
          </button>

          <div className="relative flex h-full w-full flex-col items-center justify-center px-6">
            <AnimatePresence mode="wait">
              {stage === 0 ? (
                <motion.div
                  key="monogram"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.12, filter: "blur(6px)" }}
                  transition={{ duration: 0.38, ease: "easeOut" }}
                  className="flex flex-col items-center"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-violet/40 bg-surface/80 shadow-glow">
                    <span className="font-display text-4xl font-bold text-gradient">
                      IS
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="name" className="flex flex-col items-center text-center">
                  <div className="flex overflow-hidden font-display text-4xl font-bold tracking-tight text-paper sm:text-6xl">
                    {letters.map((ch, i) => (
                      <motion.span
                        key={i}
                        initial={{ y: "115%" }}
                        animate={{ y: "0%" }}
                        transition={{
                          delay: i * 0.035,
                          duration: 0.5,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={ch === " " ? "w-3 sm:w-4" : ""}
                      >
                        {ch === " " ? "\u00A0" : ch}
                      </motion.span>
                    ))}
                  </div>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38, duration: 0.45 }}
                    className="mt-3 font-mono text-xs uppercase tracking-[0.28em] text-mint sm:text-sm"
                  >
                    CSE Student • MERN Stack Developer
                  </motion.p>

                  <div className="mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-line/70">
                    <motion.div
                      initial={{ x: "-100%" }}
                      animate={{ x: "0%" }}
                      transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full w-full bg-gradient-to-r from-violet via-violet-soft to-mint"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
