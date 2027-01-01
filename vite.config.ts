import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { en } from "./src/i18n/en";
import { th } from "./src/i18n/th";
import { getPagePath, TABS } from "./src/utils/pages";
import { getNotFoundHtml, getPageHtml, getSitemap } from "./src/utils/seo";

const TERM_NAMES = "virtual:battle-term-names";

/** The names of moves, items and abilities without their Thai texts, which only Thai visitors load. */
function battleTermNames(): Plugin {
  const file = path.resolve("src/data/battle_terms_th.json");
  return {
    name: "battle-term-names",
    resolveId: (id) => (id === TERM_NAMES ? `\0${id}` : undefined),
    load(id) {
      if (id !== `\0${TERM_NAMES}`) return;
      this.addWatchFile(file);
      const terms: Record<string, object> = JSON.parse(fs.readFileSync(file, "utf8"));
      return `export default ${JSON.stringify(Object.fromEntries(Object.entries(terms).map(([kind, texts]) => [kind, Object.keys(texts).join(" ")])))};`;
    },
  };
}

/** Starts the download of the chosen language together with the site, not after it. See src/utils/texts.ts. */
function preloadLanguage(): Plugin {
  const files = { en: ["/src/i18n/en.ts"], th: ["/src/i18n/th.ts", "/src/data/battle_terms_th.json"] };
  let base = "/";
  return {
    name: "preload-language",
    apply: "build",
    configResolved: (config) => void (base = config.base),
    transformIndexHtml: {
      order: "post",
      handler(_, { bundle }) {
        const chunks = Object.values(bundle ?? {});
        const urls = Object.fromEntries(
          Object.entries(files).map(([lang, ends]) => [
            lang,
            ends.map((end) => {
              const chunk = chunks.find((c) => c.type === "chunk" && c.facadeModuleId?.replace(/\\/g, "/").endsWith(end));
              if (!chunk) throw new Error(`No file of its own for ${end}`);
              return base + chunk.fileName;
            }),
          ]),
        );
        const script = `(function(u,l){try{l=localStorage.getItem("bimuverse-lang")}catch(e){}(u[l]||u[location.pathname.indexOf(${JSON.stringify(`${base}th/`)})?"en":"th"]).forEach(function(h){var k=document.createElement("link");k.rel="modulepreload";k.crossOrigin="";k.href=h;document.head.appendChild(k)})})(${JSON.stringify(urls)})`;
        return [{ tag: "script", children: script, injectTo: "head-prepend" }];
      },
    },
  };
}

/**
 * Gives every page a file of its own in each language, e.g. "th/fishing/index.html": the same site, with the title and
 * description that chats show for a link. The sitemap lists them for search engines: the menus are buttons, which they do not follow.
 */
function pageFiles(): Plugin {
  return {
    name: "page-files",
    apply: "build",
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const home = bundle["index.html"];
        if (home?.type !== "asset") throw new Error("No index.html to make the pages from");
        for (const [lang, t] of [["en", en], ["th", th]] as const)
          for (const tab of TABS) {
            const path = getPagePath(tab, lang);
            if (path) this.emitFile({ type: "asset", fileName: `${path}index.html`, source: getPageHtml(String(home.source), tab, lang, t) });
          }
        this.emitFile({ type: "asset", fileName: "404.html", source: getNotFoundHtml(String(home.source)) });
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: getSitemap() });
      },
    },
  };
}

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
  plugins: [react(), tailwindcss(), trainerModes(), battleTermNames(), preloadLanguage(), pageFiles()],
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
