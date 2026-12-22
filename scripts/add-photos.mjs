// Usage: npm run add-photos -- <slug> <folder>
//
// Imports the business's OWN photos (sent by the owner, or downloaded by the
// owner from their Google Business Profile) into public/previews/<slug>/ as
// web-sized WebP files, and prints a config snippet.
//
// Don't use Google Places API photos here: Google's terms forbid storing them
// or making new content (like a video) from them. Owner-supplied photos only.
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [slug, folder] = process.argv.slice(2);
if (!slug || !folder || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("Usage: npm run add-photos -- <slug> <folder with the owner's photos>");
  process.exit(1);
}
if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
  console.error(`Not a folder: ${folder}`);
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "previews", slug);
mkdirSync(out, { recursive: true });

const files = readdirSync(folder)
  .filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f))
  .sort();
if (files.length === 0) {
  console.error("No .jpg, .png, .webp, .avif or .tif photos in that folder. (Convert iPhone .heic photos to .jpg first.)");
  process.exit(1);
}

const rows = [];
for (const [i, f] of files.entries()) {
  const name = `photo-${String(i + 1).padStart(2, "0")}.webp`;
  const info = await sharp(join(folder, f))
    .rotate() // respect phone orientation
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(join(out, name));
  rows.push({ name, from: f });
  console.log(`  ${f} → ${name} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
}

console.log(`\nSaved ${rows.length} photo(s) to public/previews/${slug}/. Add to previews/${slug}.ts:\n`);
console.log("  photos: [");
for (const r of rows) {
  console.log(`    { src: "/previews/${slug}/${r.name}", alt: "TODO describe ${basename(r.from, extname(r.from))}" },`);
}
console.log("  ],");
console.log("\nThe first photo is the hero. Give service cards their own with `image: { src, alt }`.");
