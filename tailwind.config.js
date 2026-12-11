/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#030A0B",
        darkgreen: "#031B19",
        emeralddeep: "#063B32",
        teal: "#087F75",
        cyan: "#54E8D2",
        neonpink: "#FF4FA3",
        softpink: "#FFB8D8",
        surface: "#06201D",
        card: "#072622",
        line: "#124942",
        paper: "#F4FBF9",
        muted: "#9AC2BC",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Plus Jakarta Sans", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
        serif: ["Cormorant Garamond", "serif"],
      },
      backgroundImage: {
        "emerald-glow":
          "radial-gradient(circle at 20% 20%, rgba(8,127,117,0.32), transparent 55%)",
        "pink-glow":
          "radial-gradient(circle at 82% 18%, rgba(255,79,163,0.22), transparent 52%)",
        "cyan-glow":
          "radial-gradient(circle at 50% 90%, rgba(84,232,210,0.16), transparent 55%)",
        "grid-pattern":
          "linear-gradient(to right, rgba(84,232,210,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,79,163,0.03) 1px, transparent 1px)",
      },
      boxShadow: {
        glass: "0 18px 46px rgba(0,0,0,0.55)",
        emerald: "0 0 42px rgba(84,232,210,0.22)",
        pink: "0 0 42px rgba(255,79,163,0.28)",
        prism:
          "0 0 34px rgba(84,232,210,0.18), 0 0 44px rgba(255,79,163,0.16)",
      },
    },
  },
  plugins: [],
};
