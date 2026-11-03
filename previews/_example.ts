import type { PreviewConfig } from "@/lib/schema";

/*
 * TEMPLATE: copy with `npm run new <slug>`, never publish this file.
 *
 * Every value below is fake PLACEHOLDER text. The build refuses to publish a
 * preview that still contains "PLACEHOLDER" or example.com anywhere, so for
 * each field either:
 *   - replace it with real info the business has published, or
 *   - delete it (optional fields) / leave the array empty, and the page shows
 *     a visible "[Add your …]" chip instead.
 *
 * Never invent facts, stats, years in business, licenses, or reviews.
 */
const config = {
  slug: "_example", // `npm run new` sets this to the file name
  businessName: "PLACEHOLDER Roofing Co.",
  trade: "PLACEHOLDER Roofing",
  phone: {
    display: "(000) 000-0000 PLACEHOLDER",
    tel: "+10000000000",
  },
  email: "placeholder@example.com",
  city: "PLACEHOLDER City, TX",
  serviceArea: ["PLACEHOLDER Town A", "PLACEHOLDER Town B", "PLACEHOLDER Town C"],
  services: [
    { title: "PLACEHOLDER Service One", description: "PLACEHOLDER one-line description from their own site." },
    { title: "PLACEHOLDER Service Two", description: "PLACEHOLDER one-line description." },
    { title: "PLACEHOLDER Service Three" },
  ],
  about: "PLACEHOLDER: a short about paragraph in the owner's own words, taken from their website or Google profile. Delete this field if you don't have it.",
  hours: "PLACEHOLDER Mon–Fri 7am–6pm",
  colors: {
    primary: "#1d4ed8",
    accent: "#f59e0b",
  },
  // Put files in public/previews/<slug>/ and reference them as "/previews/<slug>/logo.png".
  logoUrl: "https://example.com/PLACEHOLDER-logo.png",
  photos: [
    { src: "https://example.com/PLACEHOLDER-job-1.jpg", alt: "PLACEHOLDER description of the job photo" },
  ],
  // Real public reviews ONLY: author + sourceUrl are required, or the build fails.
  // Leave this as [] if you have none; the reviews section is then hidden.
  reviews: [
    {
      quote: "PLACEHOLDER: paste the review text exactly as posted.",
      author: "PLACEHOLDER Reviewer N.",
      source: "Google",
      sourceUrl: "https://example.com/PLACEHOLDER-review-link",
      rating: 5, // only if the source shows a star rating; otherwise delete
    },
  ],
  // Per-business Stripe Payment Link. Delete to use NEXT_PUBLIC_CLAIM_URL.
  claimUrl: "https://example.com/PLACEHOLDER-claim-link",
  // Facts you couldn't verify, shown as "[Add your …]" chips for the owner.
  placeholders: ["license #", "insurance info", "years in business"],
} satisfies PreviewConfig;

export default config;
