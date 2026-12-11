import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Copy,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile } from "../data";
import SectionHeader from "./SectionHeader";
import SpotlightCard from "./SpotlightCard";
import MagneticButton from "./MagneticButton";
import { Butterfly, GlowingFlower } from "./FloatingBotanicals";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.assign(`mailto:${profile.email}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio inquiry from ${form.name || "a visitor"}`
    );
    const body = encodeURIComponent(
      `${form.message}\n\n— ${form.name} (${form.email})`
    );
    window.location.assign(
      `mailto:${profile.email}?subject=${subject}&body=${body}`
    );
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4500);
  };

  return (
    <section id="contact" className="relative px-4 py-24 sm:px-6 lg:py-32">
      <GlowingFlower className="bottom-10 right-6 hidden opacity-85 lg:block" size={64} />
      <Butterfly className="left-[5%] top-20 hidden lg:block" size={34} delay={0.4} variant="emerald" />

      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="07"
          eyebrow="Contact Me"
          title="Let's build something together"
          subtitle="Have an internship opportunity or project idea? Feel free to reach out!"
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Direct Contact & Animated Paper Plane */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="space-y-4 lg:col-span-5"
          >
            {/* Animated Paper Plane Accent with Flight Trail */}
            <div className="border-prism glass-lotus-card relative flex items-center justify-between overflow-hidden rounded-2xl p-5 shadow-prism">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
                viewBox="0 0 360 90"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 70 C 105 20, 210 85, 315 28"
                  stroke="#FF4FA3"
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                />
              </svg>
              <div className="relative z-10">
                <p className="font-serif text-lg italic text-softpink">
                  Let&apos;s Connect!
                </p>
                <p className="mt-0.5 font-body text-xs text-muted">
                  Quick response via email or LinkedIn
                </p>
              </div>
              <motion.div
                animate={{
                  x: [0, 10, -4, 8, 0],
                  y: [0, -8, 2, -6, 0],
                  rotate: [-6, 8, -2, 6, -6],
                }}
                transition={{ repeat: Infinity, duration: 4.8, ease: "easeInOut" }}
                className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-neonpink/55 bg-neonpink/20 text-softpink shadow-pink"
              >
                <Send size={20} />
              </motion.div>
            </div>

            <SpotlightCard className="border-prism glass-lotus-card flex items-center justify-between gap-3 rounded-2xl p-4">
              <a
                href={`mailto:${profile.email}`}
                className="flex min-w-0 items-center gap-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan/30 bg-darkgreen text-cyan">
                  <Mail size={18} />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Email
                  </p>
                  <p className="truncate font-body text-sm font-medium text-paper">
                    {profile.email}
                  </p>
                </div>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan/30 bg-darkgreen px-3 py-1.5 font-mono text-[11px] text-cyan transition-colors hover:border-neonpink hover:text-softpink"
                aria-label="Copy email address"
              >
                {copied ? (
                  <>
                    <Check size={12} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </SpotlightCard>

            <a
              href={`tel:${profile.phone.replace(/\s/g, "")}`}
              className="block"
            >
              <SpotlightCard className="border-prism glass-lotus-card flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-cyan/50">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan/30 bg-darkgreen text-cyan">
                  <Phone size={18} />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Phone
                  </p>
                  <p className="font-body text-sm font-medium text-paper">
                    {profile.phone}
                  </p>
                </div>
              </SpotlightCard>
            </a>

            <SpotlightCard className="border-prism glass-lotus-card flex items-center gap-4 rounded-2xl p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan/30 bg-darkgreen text-cyan">
                <MapPin size={18} />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  Location
                </p>
                <p className="font-body text-sm font-medium text-paper">
                  {profile.location}
                </p>
              </div>
            </SpotlightCard>

            <div className="grid grid-cols-2 gap-4">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="border-prism glass-lotus-card group flex items-center justify-between rounded-2xl p-4 transition-all hover:-translate-y-1 hover:shadow-emerald"
              >
                <div className="flex items-center gap-3">
                  <FaGithub size={20} className="text-cyan" />
                  <span className="font-display text-sm font-semibold text-paper">
                    GitHub
                  </span>
                </div>
                <ArrowUpRight
                  size={15}
                  className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan"
                />
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="border-prism glass-lotus-card group flex items-center justify-between rounded-2xl p-4 transition-all hover:-translate-y-1 hover:shadow-pink"
              >
                <div className="flex items-center gap-3">
                  <FaLinkedin size={20} className="text-softpink" />
                  <span className="font-display text-sm font-semibold text-paper">
                    LinkedIn
                  </span>
                </div>
                <ArrowUpRight
                  size={15}
                  className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-softpink"
                />
              </a>
            </div>
          </motion.div>

          {/* Right: Glowing Contact Form with Butterflies Flying Around */}
          <div className="relative lg:col-span-7">
            <Butterfly className="-right-4 -top-5 z-20" size={36} delay={0.3} variant="pink" />
            <Butterfly className="-left-4 bottom-8 z-20 hidden sm:block" size={30} delay={1.2} variant="emerald" />

            <motion.form
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: 0.08, duration: 0.55 }}
              onSubmit={handleSubmit}
              className="border-prism glass-lotus-card space-y-5 rounded-3xl p-6 shadow-prism sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-cyan"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-line bg-void/80 px-4 py-3 font-body text-sm text-paper outline-none transition-colors placeholder:text-muted/60 focus:border-neonpink"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-cyan"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-line bg-void/80 px-4 py-3 font-body text-sm text-paper outline-none transition-colors placeholder:text-muted/60 focus:border-neonpink"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-cyan"
                >
                  Your Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full resize-none rounded-xl border border-line bg-void/80 px-4 py-3 font-body text-sm text-paper outline-none transition-colors placeholder:text-muted/60 focus:border-neonpink"
                  placeholder="Tell me about your project or opportunity…"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <MagneticButton
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-softpink/45 bg-gradient-to-r from-neonpink to-[#FF78B9] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_28px_rgba(255,79,163,0.55)] transition-all hover:brightness-110 sm:w-auto"
                >
                  <Send size={15} />
                  <span>Send Message</span>
                </MagneticButton>

                {submitted && (
                  <p className="font-mono text-xs text-cyan">
                    Opening your email client to send message ✓
                  </p>
                )}
              </div>
            </motion.form>
          </div>
        </div>
      </div>
    </section>
  );
}
