import { Mail, ArrowUp } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile } from "../data";

const QUICK_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "certifications", label: "Certifications" },
  { id: "education", label: "Education" },
];

export default function Footer() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 border-t border-cyan/15 bg-darkgreen/65 px-4 py-10 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="text-center md:text-left">
          <p className="font-display text-base font-semibold text-paper">
            {profile.name} <span className="text-neonpink">•</span>{" "}
            <span className="font-normal text-cyan">{profile.role}</span>
          </p>
          <p className="mt-1 font-mono text-xs text-muted">
            © {new Date().getFullYear()} {profile.name}. Built with React, Three.js, GSAP &amp; Tailwind CSS.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center gap-4 font-body text-xs text-muted">
          {QUICK_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollTo(link.id)}
              className="transition-colors hover:text-softpink"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-line bg-void/70 p-2 text-muted transition-colors hover:border-cyan hover:text-cyan"
            aria-label="GitHub"
          >
            <FaGithub size={16} />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-line bg-void/70 p-2 text-muted transition-colors hover:border-neonpink hover:text-softpink"
            aria-label="LinkedIn"
          >
            <FaLinkedin size={16} />
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="rounded-full border border-line bg-void/70 p-2 text-muted transition-colors hover:border-cyan hover:text-cyan"
            aria-label="Email"
          >
            <Mail size={16} />
          </a>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="ml-1 inline-flex items-center gap-1 rounded-full border border-neonpink/40 bg-void/75 px-3 py-2 font-mono text-[11px] text-softpink transition-colors hover:border-cyan hover:text-cyan"
            aria-label="Back to top"
          >
            <ArrowUp size={13} />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
