import { z } from "zod";

/*
 * CONTENT RULES (read before editing a preview config)
 *
 * 1. Never invent facts: no made-up stats, years in business, license numbers,
 *    awards, or testimonials. Only use what the business has published itself.
 * 2. Leave a field out (or empty) when you do not know it. The page renders a
 *    visible "[Add your …]" placeholder chip instead of guessing.
 * 3. Reviews must be real public reviews. Each one needs the author's name and
 *    a link to where it was posted (sourceUrl). The build fails otherwise.
 * 4. Stars only appear when a review has a real `rating` from its source.
 */

const hexColor = z
  .string()
  .regex(/^#(?:[0-9a-fA-F]{3}){1,2}$/, "must be a hex color like #1d4ed8");

export const REVIEW_SOURCES = [
  "Google",
  "BBB",
  "Yelp",
  "Facebook",
  "Nextdoor",
  "Angi",
  "HomeAdvisor",
  "Thumbtack",
  "Houzz",
  "Other",
] as const;

export const reviewSchema = z.object({
  quote: z.string().trim().min(1, "review quote is required"),
  /** Name exactly as shown on the public review. Required. */
  author: z
    .string({ error: "review author is required (no anonymous reviews)" })
    .trim()
    .min(1, "review author is required (no anonymous reviews)"),
  source: z.enum(REVIEW_SOURCES),
  /** Public link to the review or the business's review page. Required. */
  sourceUrl: z.url({
    protocol: /^https?$/,
    error: "review sourceUrl is required: a public http(s) link to the review",
  }),
  /** Star rating as shown on the source (1–5). Stars render only when set. */
  rating: z.number().min(1).max(5).optional(),
});

export const previewSchema = z.object({
  /** Must match the file name: previews/<slug>.ts → /<slug> */
  slug: z.string().min(1),
  businessName: z.string().trim().min(1),
  /** e.g. "Roofing", "Plumbing", "HVAC" */
  trade: z.string().trim().min(1),
  phone: z.object({
    /** How it is shown: "(817) 555-0100" */
    display: z.string().trim().min(1),
    /** What gets dialed: "+18175550100" */
    tel: z.string().regex(/^\+?[0-9]{7,15}$/, "phone.tel must be digits, e.g. +18175550100"),
  }),
  email: z.email().optional(),
  /** Cities / neighborhoods they say they serve. Empty → placeholder chip. */
  serviceArea: z.array(z.string().trim().min(1)).default([]),
  /** Home base city, e.g. "Keller, TX" */
  city: z.string().trim().min(1),
  services: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().min(1).optional(),
      }),
    )
    .default([]),
  /** Their own words (from their site, Google profile, etc.). Missing → placeholder. */
  about: z.string().trim().min(1).optional(),
  /** e.g. "Mon–Fri 7am–6pm". Missing → placeholder. */
  hours: z.string().trim().min(1).optional(),
  colors: z.object({
    primary: hexColor,
    accent: hexColor,
  }),
  /** Path under /public (e.g. "/previews/acme/logo.png") or an https URL. */
  logoUrl: z.string().min(1).optional(),
  photos: z
    .array(
      z.object({
        src: z.string().min(1),
        alt: z.string().trim().min(1, "every photo needs alt text"),
      }),
    )
    .default([]),
  /** Real public reviews only. Section is hidden when empty. */
  reviews: z.array(reviewSchema).default([]),
  /** Stripe Payment Link for this business. Falls back to NEXT_PUBLIC_CLAIM_URL. */
  claimUrl: z.url({ protocol: /^https$/ }).optional(),
  /**
   * Things you could not verify that the owner should fill in, shown as chips,
   * e.g. ["license #", "insurance info", "years in business"].
   */
  placeholders: z.array(z.string().trim().min(1)).default([]),
});

/** What you write in previews/<slug>.ts */
export type PreviewConfig = z.input<typeof previewSchema>;
/** What components receive after validation (defaults applied). */
export type Preview = z.output<typeof previewSchema>;
export type Review = z.output<typeof reviewSchema>;
