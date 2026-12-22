// Usage:
//   GEMINI_API_KEY=... npm run video -- <slug> [photo] [--portrait]
//
// Turns one of the business's own photos into a short, muted hero clip with
// Gemini Omni Flash (Google's video model in the Gemini API) and saves it to
// public/previews/<slug>/hero.mp4. Default photo: public/previews/<slug>/photo-01.webp (from `npm run add-photos`).
// Use only the owner's own photos: never Google Places photos (their terms forbid
// making new content from them).
//
// The prompt only moves the camera and adds natural motion. It tells the model
// not to add people, vehicles, logos or text, so the clip never shows work,
// equipment or branding the business doesn't have. Watch every clip before
// using it, and regenerate or drop any that changed the scene.
//
// Billed per clip by Google. See README "Hero video".
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { EnvHttpProxyAgent, fetch } from "undici";

const args = process.argv.slice(2);
const portrait = args.includes("--portrait");
const [slug, photoArg] = args.filter((a) => !a.startsWith("--"));
const key = process.env.GEMINI_API_KEY;
const MODEL = process.env.VIDEO_MODEL ?? "gemini-omni-1.1-flash";
const API = "https://generativelanguage.googleapis.com/v1beta";

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("Usage: npm run video -- <slug> [photo path] [--portrait]");
  process.exit(1);
}
if (!key) {
  console.error("Set GEMINI_API_KEY (https://aistudio.google.com/apikey, billing enabled). See README.");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "previews", slug);
const photo = photoArg ?? join(dir, "photo-01.webp");
if (!existsSync(photo)) {
  console.error(`Photo not found: ${photo}. Run \`npm run photos\` first or pass a photo path.`);
  process.exit(1);
}
const mime = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }[
  extname(photo).toLowerCase()
];
if (!mime) {
  console.error("Photo must be .jpg, .png or .webp");
  process.exit(1);
}

const prompt = [
  "Animate this exact photo into a calm, realistic 6-second shot for a website hero background.",
  "Slow, steady camera push-in. Only subtle natural motion: light, shadows, leaves, clouds.",
  "Keep everything in the scene exactly as it is: same people, vehicles, buildings, equipment, signs and text.",
  "Do not add or remove any people, vehicles, objects, logos or text. No captions or overlays.",
  "No dialogue, no music.",
].join(" ");

// Generation can take several minutes; the default fetch timeouts are too short.
// EnvHttpProxyAgent also honors HTTPS_PROXY if one is set.
const dispatcher = new EnvHttpProxyAgent({ headersTimeout: 20 * 60_000, bodyTimeout: 20 * 60_000 });

console.log(`Generating with ${MODEL} from ${photo} (this can take a few minutes)…`);
const res = await fetch(`${API}/interactions`, {
  method: "POST",
  dispatcher,
  headers: { "Content-Type": "application/json", "x-goog-api-key": key },
  body: JSON.stringify({
    model: MODEL,
    input: [
      { type: "image", data: readFileSync(photo).toString("base64"), mime_type: mime },
      { type: "text", text: prompt },
    ],
    generation_config: { video_config: { task: "image_to_video" } },
    response_format: { type: "video", aspect_ratio: portrait ? "9:16" : "16:9", resolution: "720p" },
    background: false,
    store: false,
    stream: false,
  }),
});
const json = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Video request failed (${res.status}): ${JSON.stringify(json.error ?? json, null, 2)}`);
  process.exit(1);
}

const video = (json.steps ?? [])
  .filter((s) => s.type === "model_output")
  .flatMap((s) => s.content ?? [])
  .find((c) => c.type === "video");
if (!video) {
  console.error(`No video in the response (status: ${json.status}). Google may have blocked this clip; try another photo.`);
  console.error(JSON.stringify(json, null, 2).slice(0, 2000));
  process.exit(1);
}

let bytes;
if (video.data) {
  bytes = Buffer.from(video.data, "base64");
} else if (video.uri) {
  const dl = await fetch(video.uri.includes("?") ? `${video.uri}&alt=media` : `${video.uri}?alt=media`, {
    dispatcher,
    headers: { "x-goog-api-key": key },
  });
  if (!dl.ok) {
    console.error(`Download failed (${dl.status}) from ${video.uri}`);
    process.exit(1);
  }
  bytes = Buffer.from(await dl.arrayBuffer());
}

const raw = join(dir, "hero.raw.mp4");
const out = join(dir, "hero.mp4");
writeFileSync(raw, bytes);

// The hero plays muted, so drop the audio track and shrink the file if ffmpeg is installed.
try {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-an", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-movflags", "+faststart", out]);
  console.log("Removed audio and compressed with ffmpeg.");
} catch {
  writeFileSync(out, bytes);
  console.log("ffmpeg not found: saved the clip as-is (it plays muted on the page).");
}
execFileSync(process.execPath, ["-e", `require("fs").rmSync(${JSON.stringify(raw)})`]);

const rel = (p) => "/" + p.slice(join(root, "public").length + 1).replaceAll("\\", "/");
console.log(`\nSaved ${rel(out)}. Watch it before using it. Then add to previews/${slug}.ts:\n`);
console.log(
  `  heroVideo: { src: "${rel(out)}", poster: { src: "${rel(photo)}", alt: "TODO describe the photo", credit: "TODO same credit as the photo" } },\n`,
);
