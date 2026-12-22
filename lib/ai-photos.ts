import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Preview } from "./schema";

/** File name for a service's AI illustration: "Kitchen Remodeling" → "kitchen-remodeling.webp". */
export function aiPhotoFile(serviceTitle: string) {
  return serviceTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".webp";
}

/**
 * Uses public/previews/<slug>/ai/<service>.webp (from `npm run ai-photos`) for a
 * service with no photo or only a stock photo. A real photo is never replaced.
 * AI images are labeled and count as stock, so they never show as recent work.
 */
export function withAiPhotos(p: Preview): Preview {
  const dir = join(process.cwd(), "public", "previews", p.slug, "ai");
  if (!existsSync(dir)) return p;
  return {
    ...p,
    services: p.services.map((s) => {
      if (s.image && !s.image.stock) return s;
      const file = aiPhotoFile(s.title);
      if (!existsSync(join(dir, file))) return s;
      return {
        ...s,
        image: { src: `/previews/${p.slug}/ai/${file}`, alt: `AI illustration of ${s.title.toLowerCase()}`, credit: "AI illustration", stock: true },
      };
    }),
  };
}
