// `npm run check`: validates every config without a full Next build.
import { getAllPreviews, getPublishedPreviews } from "../lib/previews";

try {
  const all = getAllPreviews();
  const live = getPublishedPreviews();
  console.log(`[previews] ${all.length} config(s) valid. Published: ${live.map((p) => "/" + p.slug).join(", ") || "(none)"}`);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
