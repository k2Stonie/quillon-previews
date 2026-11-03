// Usage: npm run new <slug>
// Copies previews/_example.ts to previews/<slug>.ts and sets its slug.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const slug = process.argv[2];
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("Usage: npm run new <slug>   (lowercase letters, numbers, dashes; e.g. acme-roofing)");
  process.exit(1);
}
const target = join(root, "previews", `${slug}.ts`);
if (existsSync(target)) {
  console.error(`previews/${slug}.ts already exists.`);
  process.exit(1);
}
const template = readFileSync(join(root, "previews", "_example.ts"), "utf8");
const out = template
  .replace("TEMPLATE: copy with `npm run new <slug>`, never publish this file.", `Preview for /${slug}. Fill in real info; delete what you don't know.`)
  .replace('slug: "_example", // `npm run new` sets this to the file name', `slug: "${slug}",`);
writeFileSync(target, out);
execFileSync(process.execPath, [join(root, "scripts", "gen-registry.mjs")], { stdio: "inherit" });
console.log(`\nCreated previews/${slug}.ts → /${slug}`);
console.log("Next: replace every PLACEHOLDER (or delete the field), then `npm run check`.");
