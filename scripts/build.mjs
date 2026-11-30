// Costruisce il frontend in custom_components/home_hubcasale/frontend:
//   home-hubcasale.js  caricatore (incluso in ogni pagina, piccolo)
//   panel.js           pannello della barra laterale
//   chunks/            codice delle schede, scaricato solo quando serve
import { build } from "esbuild";
import { readFileSync, rmSync, mkdirSync } from "node:fs";

const dev = process.argv.includes("--dev");
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const manifest = JSON.parse(readFileSync("custom_components/home_hubcasale/manifest.json", "utf8"));
if (manifest.version !== version) {
  console.error(`Versioni diverse: package.json ${version}, manifest.json ${manifest.version}`);
  process.exit(1);
}
const outdir = dev ? "dev/build" : "custom_components/home_hubcasale/frontend";
rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });
await build({
  entryPoints: { "home-hubcasale": "src/home-hubcasale.ts", panel: "src/panel.ts" },
  bundle: true,
  splitting: true,
  format: "esm",
  outdir,
  chunkNames: "chunks/[name]-[hash]",
  minify: !dev,
  sourcemap: dev,
  target: "es2021",
  define: { __VERSION__: JSON.stringify(version) },
  legalComments: "none",
  logLevel: "warning",
});
console.log(`Frontend ${version} costruito in ${outdir}`);
