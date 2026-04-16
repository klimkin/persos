import esbuild from "esbuild";
import builtinModules from "builtin-modules";

const production = process.argv.includes("production");

const context = await esbuild.context({
  entryPoints: ["main.ts"],
  bundle: true,
  format: "cjs",
  platform: "browser",
  target: "es2022",
  sourcemap: production ? false : "inline",
  minify: production,
  outfile: "main.js",
  external: ["obsidian", "electron", "@codemirror/*", ...builtinModules]
});

if (production) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}
