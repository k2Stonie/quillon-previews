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
 * 5. `rating` (the overall badge), `highlights` and `faq` must come from the
 *    business's own public pages or listing. If you can't point to where it
 *    says so, leave it out. Sections without data are hidden or derived only
 *    from fields above (hours, towns, services), never filled with made-up copy.
 */

const image = z.object({
  src: z.string().min(1),
  alt: z.string().trim().min(1, "every photo needs alt text"),
  /** Small credit shown on the photo, e.g. "Stock photo: Jane Doe (Pexels)". */
  credit: z.string().trim().min(1).optional(),
  /** true for stock photos. They never appear under "Recent work". */
  stock: z.boolean().default(false),
});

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
    /** true only if their listing/site says "call or text". Adds Text buttons. */
    canText: z.boolean().default(false),
  }),
  /** Owner's first name if they use it publicly ("Ask for Nick"). Personalizes headings. */
  ownerFirstName: z.string().trim().min(1).optional(),
  /**
   * Big hero headline, ideally the business's own line ("Remodeling done right
   * by a family business in Keller."). Default: "<trade> in <town>".
   */
  headline: z.string().trim().min(1).optional(),
  /** Optional personal section headings, in plain words. No claims you can't back up. */
  headings: z
    .object({
      services: z.string().trim().min(1).optional(),
      reviews: z.string().trim().min(1).optional(),
      why: z.string().trim().min(1).optional(),
      quote: z.string().trim().min(1).optional(),
    })
    .default({}),
  /**
   * One signature service, shown as its own full-bleed section. Pick the job
   * their reviews talk about most. `reviewAuthors` pulls those reviews' quotes
   * (must match authors in `reviews`); `points` are what the job includes, from
   * their own site.
   */
  feature: z
    .object({
      service: z.string().trim().min(1),
      title: z.string().trim().min(1),
      body: z.string().trim().min(1).optional(),
      points: z.array(z.string().trim().min(1)).default([]),
      reviewAuthors: z.array(z.string().trim().min(1)).default([]),
    })
    .optional(),
  /** Who signs the about text when it is the owner's own words, e.g. "Dale Couch, owner". */
  aboutSignature: z.string().trim().min(1).optional(),
  /** Their own one-line pitch, from their site or listing. Optional. */
  tagline: z.string().trim().min(1).optional(),
  /**
   * Overall rating badge, copied from the public listing it links to,
   * e.g. { value: 4.9, count: 37, source: "Google", sourceUrl: "https://maps.app.goo.gl/..." }.
   */
  rating: z
    .object({
      value: z.number().min(1).max(5),
      count: z.number().int().min(1),
      source: z.enum(REVIEW_SOURCES),
      sourceUrl: z.url({ protocol: /^https?$/, error: "rating.sourceUrl must link to the public listing" }),
    })
    .optional(),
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
        /** Photo of this kind of job, from their own photos. */
        image: image.optional(),
      }),
    )
    .default([]),
  /**
   * "Why choose us" points the business itself states publicly
   * (e.g. "Licensed & insured" ONLY if their site says so). Empty → points are
   * derived from rating/hours/service area; nothing to say → section hidden.
   */
  highlights: z
    .array(z.object({ title: z.string().trim().min(1), description: z.string().trim().min(1).optional() }))
    .default([]),
  /** Override the neutral "How it works" steps. */
  steps: z
    .array(z.object({ title: z.string().trim().min(1), description: z.string().trim().min(1) }))
    .default([]),
  /** Q&As from their own site/listing. Shown first, before FAQs derived from config. */
  faq: z.array(z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) })).default([]),
  /** Map pin for the service-area map (home base or town center, not a private address). */
  map: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      /** Rough radius shown, in miles. Default 15. */
      radiusMiles: z.number().min(1).max(200).default(15),
    })
    .optional(),
  /** Photo of the owner or crew, shown next to the about text. Only with their permission. */
  aboutPhoto: image.optional(),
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
  /**
   * Optional short hero clip (mp4/webm under /public, a few seconds, muted),
   * e.g. made from one of their photos. The poster is the first frame and is
   * what loads first. Not shown to visitors who prefer reduced motion.
   */
  heroVideo: z.object({ src: z.string().min(1), poster: image }).optional(),
  /** Their own job photos. The first one is the hero background. */
  photos: z.array(image).default([]),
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
export type ImageRef = z.output<typeof image>;
