// Post-processes the static export in ./out so it works on any static host,
// from any sub-path:
//  - absolute asset URLs (/_next/…, /images/…) become relative (./…)
//  - the _next/ folder is renamed to assets/ (some hosts reserve "_" names)
//  - Next's RSC prefetch files (*.txt) and 404 pages are dropped (single page)
import { readdirSync, readFileSync, writeFileSync, statSync, renameSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

for (const f of readdirSync("out")) {
  if (f.endsWith(".txt") || f === "404.html" || f === "404" || f === "_not-found") rmSync(join("out", f), { recursive: true });
}
if (existsSync("out/_next")) renameSync("out/_next", "out/assets");

let n = 0;
for (const file of walk("out").filter((f) => /\.(html|js)$/.test(f))) {
  const src = readFileSync(file, "utf8");
  const out = src
    .replace(/(["'(])\.?\/_next\//g, "$1./assets/")
    .replace(/(["'(])\/images\//g, "$1./images/");
  if (out !== src) writeFileSync(file, out), n++;
}
console.log(`post-processed ${n} files`);
