import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@react-three")) return "r3f";
            if (id.includes("three")) return "three-core";
            if (id.includes("framer-motion")) return "motion";
            if (id.includes("gsap") || id.includes("lenis")) return "animation";
            if (id.includes("react-icons") || id.includes("lucide-react")) {
              return "icons";
            }
            return "vendor";
          }
        },
      },
    },
  },
});
