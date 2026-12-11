import { useId } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Articulated 3D-perspective SVG butterfly in neon pink and emerald-cyan.
 * Wings flap independently around the central thorax axis.
 */
export function Butterfly({
  className = "",
  size = 38,
  delay = 0,
  variant = "pink",
  flapSpeed = 0.85,
  drift = true,
}) {
  const uid = useId().replace(/:/g, "");
  const leftGrad = `leftWing-${uid}`;
  const rightGrad = `rightWing-${uid}`;
  const isEmerald = variant === "emerald";

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={
        drift
          ? {
              y: [0, -14, 3, -10, 0],
              x: [0, 10, -5, 7, 0],
              rotate: [-8, 5, -4, 7, -8],
            }
          : undefined
      }
      transition={{
        repeat: Infinity,
        duration: 8.2,
        delay,
        ease: "easeInOut",
      }}
      style={{ perspective: 420 }}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size, transformStyle: "preserve-3d" }}
      >
        {/* Soft glowing aura */}
        <div
          className="absolute inset-1 rounded-full blur-md"
          style={{
            background: isEmerald
              ? "radial-gradient(circle, rgba(84,232,210,0.42), transparent 70%)"
              : "radial-gradient(circle, rgba(255,79,163,0.48), transparent 70%)",
          }}
        />

        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          className="relative drop-shadow-[0_0_12px_rgba(255,79,163,0.6)]"
        >
          <defs>
            <linearGradient id={leftGrad} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isEmerald ? "#54E8D2" : "#FFB8D8"} />
              <stop offset="52%" stopColor={isEmerald ? "#087F75" : "#FF4FA3"} />
              <stop offset="100%" stopColor={isEmerald ? "#FF4FA3" : "#087F75"} />
            </linearGradient>
            <linearGradient id={rightGrad} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isEmerald ? "#FFB8D8" : "#54E8D2"} />
              <stop offset="55%" stopColor="#FF4FA3" />
              <stop offset="100%" stopColor="#063B32" />
            </linearGradient>
          </defs>

          {/* Left Wings */}
          <motion.g
            style={{ originX: "32px", originY: "32px" }}
            animate={{ scaleX: [1, 0.34, 1], skewY: [0, 5, 0] }}
            transition={{
              repeat: Infinity,
              duration: flapSpeed,
              delay: delay * 0.2,
              ease: "easeInOut",
            }}
          >
            <path
              d="M31 30C23 13 6 9 4 21C2 31 18 36 30 33Z"
              fill={`url(#${leftGrad})`}
              fillOpacity="0.9"
              stroke="#FFB8D8"
              strokeWidth="0.9"
            />
            <path
              d="M30 34C21 36 11 45 15 52C19 58 29 48 31 36Z"
              fill={`url(#${rightGrad})`}
              fillOpacity="0.82"
              stroke="#54E8D2"
              strokeWidth="0.8"
            />
            <circle cx="13" cy="21" r="1.4" fill="#FFF0F7" fillOpacity="0.85" />
            <circle cx="18" cy="46" r="1.1" fill="#54E8D2" fillOpacity="0.85" />
          </motion.g>

          {/* Right Wings */}
          <motion.g
            style={{ originX: "32px", originY: "32px" }}
            animate={{ scaleX: [1, 0.34, 1], skewY: [0, -5, 0] }}
            transition={{
              repeat: Infinity,
              duration: flapSpeed,
              delay: delay * 0.2,
              ease: "easeInOut",
            }}
          >
            <path
              d="M33 30C41 13 58 9 60 21C62 31 46 36 34 33Z"
              fill={`url(#${rightGrad})`}
              fillOpacity="0.9"
              stroke="#54E8D2"
              strokeWidth="0.9"
            />
            <path
              d="M34 34C43 36 53 45 49 52C45 58 35 48 33 36Z"
              fill={`url(#${leftGrad})`}
              fillOpacity="0.82"
              stroke="#FFB8D8"
              strokeWidth="0.8"
            />
            <circle cx="51" cy="21" r="1.4" fill="#FFF0F7" fillOpacity="0.85" />
            <circle cx="46" cy="46" r="1.1" fill="#FFB8D8" fillOpacity="0.85" />
          </motion.g>

          {/* Body & Antennae */}
          <rect x="30.8" y="23.5" width="2.4" height="17.5" rx="1.2" fill="#F4FBF9" />
          <path
            d="M31.5 24C29 18.5 26 16.5 24 15.5M32.5 24C35 18.5 38 16.5 40 15.5"
            stroke="#FFB8D8"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="24" cy="15.5" r="1" fill="#FF4FA3" />
          <circle cx="40" cy="15.5" r="1" fill="#54E8D2" />
        </svg>
      </div>
    </motion.div>
  );
}

/**
 * Interactive corner butterfly for project cards:
 * Gently rests on the card corner and flies away along a curved Bezier-style arc on hover.
 */
export function CornerLandingButterfly({ hovered = false, variant = "pink", className = "" }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <motion.div
        initial={{ x: 0, y: 0, rotate: -14, scale: 1, opacity: 0.95 }}
        animate={
          hovered
            ? {
                x: [0, 22, 54, 86],
                y: [0, -28, -58, -82],
                rotate: [-14, 18, 34, 46],
                scale: [1, 1.15, 0.9, 0.35],
                opacity: [1, 1, 0.75, 0],
              }
            : {
                x: 0,
                y: [0, -3, 0],
                rotate: [-16, -10, -16],
                scale: 1,
                opacity: 0.96,
              }
        }
        transition={
          hovered
            ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
            : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Butterfly
          size={34}
          variant={variant}
          flapSpeed={hovered ? 0.24 : 1.45}
          drift={false}
        />
      </motion.div>

      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0.9, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.8, x: 24, y: -26 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute right-1 top-1 h-4 w-4 rounded-full bg-neonpink/70 blur-[3px]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Rich layered pink lotus flower with emerald lily leaves & magical core glow.
 */
export function GlowingFlower({ className = "", size = 64, delay = 0 }) {
  const uid = useId().replace(/:/g, "");
  const petalGrad = `lotusPetal-${uid}`;
  const innerGrad = `lotusInner-${uid}`;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={{ rotate: [-2.5, 2.5, -2.5], scale: [1, 1.04, 1] }}
      transition={{ repeat: Infinity, duration: 7.2, delay, ease: "easeInOut" }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        className="drop-shadow-[0_0_20px_rgba(255,79,163,0.5)]"
      >
        <defs>
          <radialGradient id={petalGrad} cx="50%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#FFE1F0" />
            <stop offset="48%" stopColor="#FF4FA3" />
            <stop offset="100%" stopColor="#7A134B" />
          </radialGradient>
          <radialGradient id={innerGrad} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FFB8D8" />
            <stop offset="100%" stopColor="#FF4FA3" />
          </radialGradient>
        </defs>

        {/* Water reflection halo */}
        <ellipse cx="48" cy="74" rx="34" ry="8" fill="#FF4FA3" fillOpacity="0.16" />

        {/* Emerald Lily Pad Leaves */}
        <path
          d="M48 60C28 58 14 68 14 77C27 79 41 72 48 60Z"
          fill="#063B32"
          stroke="#54E8D2"
          strokeOpacity="0.4"
          strokeWidth="0.9"
        />
        <path
          d="M48 60C68 58 82 68 82 77C69 79 55 72 48 60Z"
          fill="#087F75"
          fillOpacity="0.82"
          stroke="#54E8D2"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Outer Lotus Petals */}
        {[-54, -28, 0, 28, 54].map((angle) => (
          <path
            key={angle}
            d="M48 58C40 44 41 25 48 16C55 25 56 44 48 58Z"
            fill={`url(#${petalGrad})`}
            fillOpacity="0.88"
            stroke="#FFB8D8"
            strokeOpacity="0.4"
            strokeWidth="0.7"
            transform={`rotate(${angle} 48 58)`}
          />
        ))}

        {/* Inner Lotus Petals */}
        {[-18, 0, 18].map((angle) => (
          <path
            key={`in-${angle}`}
            d="M48 58C42 46 43 31 48 22C53 31 54 46 48 58Z"
            fill={`url(#${innerGrad})`}
            fillOpacity="0.95"
            transform={`rotate(${angle} 48 58)`}
          />
        ))}

        {/* Glowing Stamen Core */}
        <circle cx="48" cy="52" r="5.5" fill="#54E8D2" fillOpacity="0.9" />
        <circle cx="48" cy="52" r="2.6" fill="#FFF7FB" />
      </svg>
    </motion.div>
  );
}

/**
 * Floating pink lotus petal mote.
 */
export function FloatingPetal({ className = "", delay = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={{
        y: [0, -18, 0],
        x: [0, 10, 0],
        rotate: [0, 28, 0],
      }}
      transition={{
        repeat: Infinity,
        duration: 7.5,
        delay,
        ease: "easeInOut",
      }}
    >
      <svg width="16" height="22" viewBox="0 0 16 22" fill="none">
        <path
          d="M8 1C13 6 15 13 8 21C1 13 3 6 8 1Z"
          fill="#FF4FA3"
          fillOpacity="0.68"
        />
      </svg>
    </motion.div>
  );
}
