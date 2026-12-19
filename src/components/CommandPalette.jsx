import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  ArrowRight,
  Download,
  Copy,
  Check,
  ExternalLink,
  X,
  Compass,
  Sparkles,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, projects } from "../data";

export default function CommandPalette({
  open,
  onClose,
  cursorEnabled = true,
  reducedMotion = false,
  isTouchDevice = false,
  onToggleCursor,
}) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const actions = useMemo(() => {
    const navItems = [
      { id: "nav-home", group: "Navigate", label: "Go to Home", target: "home", icon: Compass },
      { id: "nav-about", group: "Navigate", label: "Go to About Me", target: "about", icon: Compass },
      { id: "nav-skills", group: "Navigate", label: "Go to Skills & Stack", target: "skills", icon: Compass },
      { id: "nav-projects", group: "Navigate", label: "Go to Projects", target: "projects", icon: Compass },
      { id: "nav-exp", group: "Navigate", label: "Go to Experience", target: "experience", icon: Compass },
      { id: "nav-certs", group: "Navigate", label: "Go to Certifications", target: "certifications", icon: Compass },
      { id: "nav-edu", group: "Navigate", label: "Go to Education", target: "education", icon: Compass },
      { id: "nav-contact", group: "Navigate", label: "Go to Contact", target: "contact", icon: Compass },
    ];

    const quickActions = [
      {
        id: "act-resume",
        group: "Actions",
        label: "Download Resume (PDF)",
        href: profile.resumeUrl,
        download: "Iswarya_S_Resume.pdf",
        icon: Download,
      },
      {
        id: "act-copy",
        group: "Actions",
        label: copied ? "Email Copied!" : `Copy Email (${profile.email})`,
        action: "copy-email",
        icon: copied ? Check : Copy,
      },
      {
        id: "act-github",
        group: "Links",
        label: "Open GitHub Profile (ISWARYA107)",
        href: profile.github,
        external: true,
        icon: FaGithub,
      },
      {
        id: "act-linkedin",
        group: "Links",
        label: "Open LinkedIn Profile",
        href: profile.linkedin,
        external: true,
        icon: FaLinkedin,
      },
    ];

    const projectLinks = projects
      .filter((p) => p.type === "live")
      .map((p) => ({
        id: `proj-${p.id}`,
        group: "Live Deployments",
        label: `Open ${p.title}`,
        href: p.url,
        external: true,
        icon: ExternalLink,
      }));

    const settingsActions = onToggleCursor
      ? [
          {
            id: "set-cursor",
            group: "Settings",
            label: reducedMotion
              ? "Animated Butterfly Cursor: OFF (Reduced Motion)"
              : isTouchDevice
                ? "Animated Butterfly Cursor: Touch Mode"
                : `Animated Butterfly Cursor: ${cursorEnabled ? "ON" : "OFF"}`,
            action: "toggle-cursor",
            disabled: reducedMotion || isTouchDevice,
            icon: Sparkles,
          },
        ]
      : [];

    return [...quickActions, ...settingsActions, ...navItems, ...projectLinks];
  }, [copied, cursorEnabled, reducedMotion, isTouchDevice, onToggleCursor]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const runAction = async (item) => {
    if (item.target) {
      onClose();
      document.getElementById(item.target)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (item.action === "toggle-cursor") {
      if (!item.disabled && onToggleCursor) {
        onToggleCursor();
      }
      return;
    }
    if (item.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(profile.email);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {
        window.location.assign(`mailto:${profile.email}`);
      }
      return;
    }
    if (item.href) {
      if (item.download) {
        const a = document.createElement("a");
        a.href = item.href;
        a.download = item.download;
        a.click();
      } else {
        window.open(item.href, "_blank", "noopener,noreferrer");
      }
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-ink/75 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="border-prism glass-emerald w-full max-w-xl overflow-hidden rounded-2xl shadow-prism"
            role="dialog"
            aria-modal="true"
            aria-label="Quick Command Palette"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search size={17} className="shrink-0 text-neonpink" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, section, or live project..."
                className="w-full bg-transparent font-body text-sm text-paper outline-none placeholder:text-muted/70"
              />
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-line bg-surface/80 p-1 text-muted hover:text-paper"
                aria-label="Close command palette"
              >
                <X size={14} />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-muted">
                  No matching commands found.
                </p>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => runAction(item)}
                          className="group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan/30 bg-darkgreen text-cyan group-hover:border-neonpink/50 group-hover:text-softpink">
                              <Icon size={15} />
                            </span>
                            <div>
                              <p className="font-body text-sm font-medium text-paper">
                                {item.label}
                              </p>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                                {item.group}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            size={14}
                            className="text-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-mint group-hover:opacity-100"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-ink/50 px-4 py-2 font-mono text-[10px] text-muted">
              <span>Quick jump for recruiters &amp; developers</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
