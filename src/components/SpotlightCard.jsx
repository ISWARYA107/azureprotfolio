import { useRef } from "react";

/**
 * Linear/Vercel-style mouse-tracking spotlight card with radial border & surface glow.
 */
export default function SpotlightCard({
  children,
  className = "",
  as: Component = "div",
  ...props
}) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <Component
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-card glass-panel relative overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
