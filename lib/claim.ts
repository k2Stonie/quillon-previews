import type { Preview } from "./schema";

const FALLBACK = "mailto:stonie@quillonbuilds.com";

/**
 * Where "Claim it" goes: the per-business claimUrl, else NEXT_PUBLIC_CLAIM_URL
 * (the $800 "Prebuilt Website" Stripe Payment Link), else an email to Stonie.
 *
 * For Stripe Payment Links we add ?client_reference_id=<slug> so the Stripe
 * dashboard shows which preview was claimed.
 */
export function claimHref(preview: Preview): string {
  const base = preview.claimUrl ?? process.env.NEXT_PUBLIC_CLAIM_URL?.trim();
  if (!base) {
    const subject = encodeURIComponent(`Claim preview: ${preview.businessName}`);
    return `${FALLBACK}?subject=${subject}`;
  }
  try {
    const url = new URL(base);
    if (url.hostname.endsWith("stripe.com") && !url.searchParams.has("client_reference_id")) {
      url.searchParams.set("client_reference_id", preview.slug.replace(/[^a-zA-Z0-9_-]/g, ""));
    }
    return url.toString();
  } catch {
    return base;
  }
}
