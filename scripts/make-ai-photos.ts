// Usage:
//   npm run ai-photos -- <slug>                       # every service with no real photo
//   npm run ai-photos -- <slug> "Kitchen Remodeling"  # just these services
//   add --redo to replace AI photos that already exist
//
// Makes a realistic AI illustration for each service that has no real photo,
// with Google's image model (Gemini 3.1 Flash Image) and GEMINI_API_KEY from
// .env.local. Saves public/previews/<slug>/ai/<service>.webp. The page then uses
// it automatically (lib/previews.ts) with an "AI illustration" label.
//
// Rules (Brennon's no-fake-proof rule):
// - A real photo always wins. Services whose image isn't stock are skipped, and
//   the page never puts an AI image over a real one.
// - AI images are illustrations of the kind of work, never "our work": they are
//   labeled, and kept out of "Recent work" like stock photos.
// - The prompt bans people, logos, text, signs and branding.
// - Look at every image before you commit it. Delete any that looks fake or wrong.
//
// Billed by Google per image (no free tier for image models). See README.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { EnvHttpProxyAgent, fetch } from "undici";
import { aiPhotoFile } from "../lib/ai-photos";
import { validatePreview } from "../lib/validate";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const args = process.argv.slice(2);
const redo = args.includes("--redo");
const [slug, ...only] = args.filter((a) => !a.startsWith("--"));
const key = process.env.GEMINI_API_KEY;
const MODEL = process.env.IMAGE_MODEL ?? "gemini-3.1-flash-image";

async function main() {
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    console.error('Usage: npm run ai-photos -- <slug> ["Service name" ...] [--redo]');
    process.exit(1);
  }
  if (!key) {
    console.error("Add GEMINI_API_KEY=... to .env.local (https://aistudio.google.com/apikey, billing on).");
    process.exit(1);
  }
  const file = join(process.cwd(), "previews", `${slug}.ts`);
  if (!existsSync(file)) {
    console.error(`No previews/${slug}.ts`);
    process.exit(1);
  }
  const preview = validatePreview(slug, (await import(pathToFileURL(file).href)).default);
  const dir = join(process.cwd(), "public", "previews", slug, "ai");
  mkdirSync(dir, { recursive: true });

  const todo = preview.services.filter((s) => {
    if (only.length && !only.includes(s.title)) return false;
    if (s.image && !s.image.stock) return false; // real photo wins
    return redo || !existsSync(join(dir, aiPhotoFile(s.title)));
  });
  if (todo.length === 0) {
    console.log("Nothing to make: every service has a real photo or an AI photo already (use --redo to replace).");
    return;
  }
  console.log(`Making ${todo.length} image(s) with ${MODEL}. About $0.10 each.`);

  const dispatcher = new EnvHttpProxyAgent();
  for (const s of todo) {
    const prompt = [
      `A realistic, natural-light photograph of ${s.title.toLowerCase()} work in a typical North Texas home${/commercial/i.test(s.title) ? " or small office" : ""}.`,
      s.description ? `It shows: ${s.description}` : "",
      "Shot like a real contractor's job photo on a good phone camera: true colors, normal lens, eye level, slightly imperfect, not glossy or staged.",
      "No people, no hands, no animals. No text, logos, signs, labels, brand names or watermarks anywhere.",
      "Landscape 4:3 framing.",
    ].join(" ");
    process.stdout.write(`- ${s.title}… `);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      dispatcher,
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "4:3", imageSize: "2K" } },
      }),
    });
    const json = (await res.json()) as {
      error?: { message: string };
      candidates?: { content?: { parts?: { inlineData?: { data: string }; thought?: boolean }[] } }[];
    };
    if (!res.ok) {
      console.log(`failed: ${json.error?.message ?? res.status}`);
      if (res.status === 400 || res.status === 403 || res.status === 429) process.exit(1);
      continue;
    }
    const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData && !p.thought);
    if (!part?.inlineData) {
      console.log("no image returned (try again, or reword the service description)");
      continue;
    }
    const out = join(dir, aiPhotoFile(s.title));
    await sharp(Buffer.from(part.inlineData.data, "base64")).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    console.log(`saved ${out.replace(process.cwd() + "/", "")}`);
  }
  writeFileSync(join(dir, "README.txt"), "AI illustrations made by `npm run ai-photos`. Not the business's own work. Shown with an 'AI illustration' label.\n");
  console.log("\nDone. Run `npm run dev` and open the preview to look at them. Delete any that look wrong.");
}

main();
