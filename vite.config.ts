import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const TRAINERS = "virtual:trainers/";

/** Serves the teams of each mode as a module of its own: together they make one file of 900 kB. */
function trainerModes(): Plugin {
  const file = path.resolve("src/data/trainers.json");
  return {
    name: "trainer-modes",
    resolveId: (id) => (id.startsWith(TRAINERS) ? `\0${id}` : undefined),
    load(id) {
      if (!id.startsWith(`\0${TRAINERS}`)) return;
      this.addWatchFile(file);
      const mode = id.slice(TRAINERS.length + 1);
      const teams = JSON.parse(fs.readFileSync(file, "utf8"))[mode];
      if (!teams) this.error(`No trainer mode ${mode}`);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(teams))});`;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), trainerModes()],
  base: "/bimuverse-tools/",
  build: {
    // The largest file left is the spawn list (585 kB, 62 kB compressed).
    chunkSizeWarningLimit: 700,
    // Pages and their data split by themselves, see src/pages/lazyPages.tsx.
    rollupOptions: {
      output: {
        manualChunks: (id) => (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id) ? "vendor" : undefined),
      },
    },
  },
});
