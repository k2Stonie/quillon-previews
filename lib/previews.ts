import { registry } from "@/previews/index.generated";
import type { Preview } from "./schema";
import { validatePreview } from "./validate";
import { withAiPhotos } from "./ai-photos";

/**
 * Loads every config in /previews and validates it with zod.
 * Runs at build time (generateStaticParams), so one bad config fails the build.
 *
 * Files starting with "_" (like _example.ts) are templates: validated, never
 * published. Set PREVIEW_INCLUDE_EXAMPLE=1 to view /_example locally.
 */
let cache: Preview[] | null = null;

export function getAllPreviews(): Preview[] {
  if (!cache) {
    cache = Object.entries(registry).map(([file, raw]) => withAiPhotos(validatePreview(file, raw)));
  }
  return cache;
}

export function getPublishedPreviews(): Preview[] {
  const includeExample = process.env.PREVIEW_INCLUDE_EXAMPLE === "1";
  return getAllPreviews().filter(
    (p) => !p.slug.startsWith("_") || (includeExample && p.slug === "_example"),
  );
}

export function getPreview(slug: string): Preview | undefined {
  return getPublishedPreviews().find((p) => p.slug === slug);
}
