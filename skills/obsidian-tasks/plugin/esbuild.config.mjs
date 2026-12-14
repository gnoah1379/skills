// Build the otask plugin into dist/: main.js (Obsidian plugin, engine bundled in), otask.js (CLI for
// agents), plus manifest.json and styles.css. `npm run build` once; `npm run dev` rebuilds on change.
import esbuild from "esbuild";
import { builtinModules } from "node:module";
import { copyFile, mkdir, chmod } from "node:fs/promises";

const watch = process.argv.includes("--watch");
const external = ["obsidian", "electron", ...builtinModules, ...builtinModules.map((m) => `node:${m}`)];
const common = { bundle: true, format: "cjs", platform: "node", target: "node18", external,
                 logLevel: "info", legalComments: "inline", charset: "utf8" };

const copyStatic = {
  name: "copy-static",
  setup(build) {
    build.onEnd(async () => {
      await mkdir("dist", { recursive: true });
      await copyFile("manifest.json", "dist/manifest.json");
      await copyFile("styles.css", "dist/styles.css");
      await chmod("dist/otask.js", 0o755).catch(() => {});
    });
  },
};

const builds = [
  { ...common, entryPoints: ["src/main.js"], outfile: "dist/main.js" },
  // src/cli.js starts with "#!/usr/bin/env node", which esbuild keeps
  { ...common, entryPoints: ["src/cli.js"], outfile: "dist/otask.js", plugins: [copyStatic] },
];

if (watch) {
  for (const b of builds) await (await esbuild.context(b)).watch();
} else {
  for (const b of builds) await esbuild.build(b);
}
