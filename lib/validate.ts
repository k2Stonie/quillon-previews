import { z } from "zod";
import { previewSchema, type Preview } from "./schema";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validates one raw config. Throws a readable error so `next build` fails
 * loudly instead of shipping a preview with invented or broken content.
 */
export function validatePreview(file: string, raw: unknown): Preview {
  const result = previewSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `Invalid preview config previews/${file}.ts:\n${z.prettifyError(result.error)}`,
    );
  }
  const preview = result.data;
  const isTemplate = file.startsWith("_");

  if (preview.slug !== file) {
    throw new Error(
      `previews/${file}.ts: slug "${preview.slug}" must match the file name "${file}".`,
    );
  }
  if (!isTemplate) {
    if (!SLUG_RE.test(preview.slug)) {
      throw new Error(
        `previews/${file}.ts: slug must be lowercase letters, numbers and dashes (got "${preview.slug}").`,
      );
    }
    // Leftover template text means someone copied _example.ts and forgot a field.
    // Delete the field instead: the page shows an "[Add your …]" chip for it.
    const leftover = findPlaceholderText(raw);
    if (leftover.length > 0) {
      throw new Error(
        `previews/${file}.ts still contains PLACEHOLDER text at: ${leftover.join(", ")}.\n` +
          `Replace it with real info from the business, or delete the field so the page shows a placeholder chip.`,
      );
    }
  }
  if (preview.feature) {
    const f = preview.feature;
    if (!preview.services.some((s) => s.title === f.service)) {
      throw new Error(`previews/${file}.ts: feature.service "${f.service}" must match a services[].title.`);
    }
    for (const a of f.reviewAuthors) {
      if (!preview.reviews.some((r) => r.author === a)) {
        throw new Error(`previews/${file}.ts: feature.reviewAuthors "${a}" is not a review author in reviews[].`);
      }
    }
  }
  if (!isTemplate && preview.map && preview.map.lat === 0 && preview.map.lng === 0) {
    throw new Error(`previews/${file}.ts: map still has the template's 0,0 coordinates. Set real ones or delete map.`);
  }
  return preview;
}

function findPlaceholderText(value: unknown, path = "config"): string[] {
  if (typeof value === "string") {
    return /PLACEHOLDER|example\.com/i.test(value) ? [path] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => findPlaceholderText(v, `${path}[${i}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => findPlaceholderText(v, `${path}.${k}`));
  }
  return [];
}
