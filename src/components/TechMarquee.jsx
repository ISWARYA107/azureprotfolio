import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaJava,
  FaGitAlt,
  FaGithub,
  FaHtml5,
  FaCss3Alt,
} from "react-icons/fa";
import {
  SiMongodb,
  SiExpress,
  SiJavascript,
  SiMysql,
  SiCplusplus,
  SiTailwindcss,
  SiTensorflow,
  SiVercel,
} from "react-icons/si";
import { BarChart3 } from "lucide-react";

const ROW_ONE = [
  { name: "React.js", Icon: FaReact, color: "#61DAFB" },
  { name: "Node.js", Icon: FaNodeJs, color: "#A78BFA" },
  { name: "Express.js", Icon: SiExpress, color: "#F1F0FB" },
  { name: "MongoDB Atlas", Icon: SiMongodb, color: "#2EE6B8" },
  { name: "JavaScript", Icon: SiJavascript, color: "#F7DF1E" },
  { name: "Python", Icon: FaPython, color: "#F59E0B" },
  { name: "TailwindCSS", Icon: SiTailwindcss, color: "#2EE6B8" },
  { name: "REST APIs", Icon: FaNodeJs, color: "#A78BFA" },
];

const ROW_TWO = [
  { name: "Java", Icon: FaJava, color: "#A78BFA" },
  { name: "C / C++", Icon: SiCplusplus, color: "#61DAFB" },
  { name: "MySQL & SQL", Icon: SiMysql, color: "#2EE6B8" },
  { name: "TensorFlow", Icon: SiTensorflow, color: "#F59E0B" },
  { name: "Git", Icon: FaGitAlt, color: "#F59E0B" },
  { name: "GitHub", Icon: FaGithub, color: "#F1F0FB" },
  { name: "Power BI", Icon: BarChart3, color: "#F59E0B" },
  { name: "HTML5 & CSS3", Icon: FaHtml5, color: "#F59E0B" },
  { name: "Vercel", Icon: SiVercel, color: "#F1F0FB" },
];

function MarqueeStrip({ items, reverse = false }) {
  const repeated = [...items, ...items];
  return (
    <div className={reverse ? "animate-marquee-right" : "animate-marquee-left"}>
      {repeated.map((item, idx) => {
        const Icon = item.Icon || FaCss3Alt;
        return (
          <div
            key={`${item.name}-${idx}`}
            className="mx-2 flex shrink-0 items-center gap-2.5 rounded-full border border-white/8 bg-surface/65 px-4 py-2 backdrop-blur-md transition-colors hover:border-mint/40"
          >
            <Icon size={15} style={{ color: item.color }} />
            <span className="font-mono text-xs text-paper/85">{item.name}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function TechMarquee() {
  return (
    <div
      className="marquee-wrapper relative overflow-hidden border-y border-white/6 bg-obsidian/50 py-5"
      aria-label="Technology Stack Ribbon"
    >
      {/* Left & Right smooth gradient masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#05060e] to-transparent sm:w-36" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#05060e] to-transparent sm:w-36" />

      <div className="space-y-3">
        <MarqueeStrip items={ROW_ONE} />
        <MarqueeStrip items={ROW_TWO} reverse />
      </div>
    </div>
  );
}
