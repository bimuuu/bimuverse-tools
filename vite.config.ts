import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/bimuverse-tools/",
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return "vendor";
          }
          if (id.includes("src/data/spawns.json")) {
            return "data-spawns";
          }
          if (id.includes("src/data/trainers.json")) {
            return "data-trainers";
          }
          if (id.includes("src/data/evolution-chains.json")) {
            return "data-evolutions";
          }
          if (id.includes("src/data/special-forms.json")) {
            return "data-special-forms";
          }
        },
      },
    },
  },
});
