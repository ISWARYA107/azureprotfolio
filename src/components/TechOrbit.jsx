import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaJava,
  FaGitAlt,
  FaHtml5,
  FaCss3Alt,
} from "react-icons/fa";
import {
  SiMongodb,
  SiExpress,
  SiTailwindcss,
  SiJavascript,
  SiMysql,
} from "react-icons/si";
import { GlowingFlower } from "./FloatingBotanicals";

const NODES = [
  { Icon: FaReact, label: "React.js", color: "#54E8D2", size: 25, top: "7%", left: "50%" },
  { Icon: SiMongodb, label: "MongoDB", color: "#54E8D2", size: 24, top: "18%", left: "79%" },
  { Icon: FaNodeJs, label: "Node.js", color: "#FF4FA3", size: 24, top: "44%", left: "92%" },
  { Icon: SiExpress, label: "Express.js", color: "#F4FBF9", size: 21, top: "72%", left: "84%" },
  { Icon: FaPython, label: "Python", color: "#FFB8D8", size: 24, top: "89%", left: "62%" },
  { Icon: FaJava, label: "Java", color: "#FF4FA3", size: 23, top: "89%", left: "34%" },
  { Icon: SiJavascript, label: "JavaScript", color: "#54E8D2", size: 22, top: "72%", left: "12%" },
  { Icon: FaGitAlt, label: "Git", color: "#FF4FA3", size: 22, top: "44%", left: "6%" },
  { Icon: SiMysql, label: "MySQL", color: "#54E8D2", size: 22, top: "18%", left: "18%" },
  { Icon: SiTailwindcss, label: "Tailwind", color: "#54E8D2", size: 21, top: "29%", left: "36%" },
  { Icon: FaHtml5, label: "HTML5", color: "#FFB8D8", size: 20, top: "32%", left: "65%" },
  { Icon: FaCss3Alt, label: "CSS3", color: "#54E8D2", size: 20, top: "64%", left: "60%" },
];

export default function TechOrbit() {
  const [activeTech, setActiveTech] = useState("MERN + Python");

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[310px] sm:max-w-[390px]">
      {/* Counter-rotating orbital rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 42, ease: "linear" }}
        className="absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-cyan/35"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
        className="absolute left-1/2 top-1/2 h-[54%] w-[54%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dotted border-neonpink/45"
      />

      {/* Glowing 3D center platform */}
      <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-teal/35 to-neonpink/25 blur-2xl" />
      <div className="border-prism glass-emerald absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full px-2 text-center shadow-prism sm:h-28 sm:w-28">
        <span className="font-mono text-[9px] uppercase tracking-widest text-softpink">
          3D Stack
        </span>
        <span className="mt-1 font-display text-xs font-semibold text-paper sm:text-sm">
          {activeTech}
        </span>
      </div>

      {NODES.map(({ Icon, label, color, size, top, left }, i) => (
        <motion.button
          type="button"
          key={label}
          aria-label={label}
          onMouseEnter={() => setActiveTech(label)}
          onFocus={() => setActiveTech(label)}
          onMouseLeave={() => setActiveTech("MERN + Python")}
          className="glass-emerald absolute z-20 flex items-center justify-center rounded-2xl p-2.5 shadow-prism transition-all hover:border-neonpink/70 hover:shadow-pink sm:p-3"
          style={{ top, left, transform: "translate(-50%, -50%)" }}
          animate={{ y: [0, i % 2 === 0 ? -7 : 7, 0] }}
          transition={{
            repeat: Infinity,
            duration: 3.6 + (i % 4) * 0.5,
            ease: "easeInOut",
            delay: i * 0.14,
          }}
          whileHover={{ scale: 1.18 }}
        >
          <Icon size={size} color={color} />
        </motion.button>
      ))}

      <GlowingFlower className="-bottom-4 -right-2 z-10 opacity-80" size={44} />
    </div>
  );
}
