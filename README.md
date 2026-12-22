# quillon-previews

One-page preview websites for local businesses, one config file each, served at
`https://preview.quillonbuilds.com/<slug>`. Separate from the agency site
(`k2Stonie/quillonbuilds`).

Next.js 16 (App Router, TypeScript) · Tailwind 4 · shadcn/ui · zod. Every page is
statically generated and never indexed.

## Content rules

These are enforced in code (`lib/schema.ts`, `lib/validate.ts`):

- **Never invent facts:** no made-up stats, years in business, licenses, awards or
  testimonials. Use only what the business has published itself.
- **Missing info shows as a visible chip,** like `[Add your license #]`. Leave the
  field out instead of guessing.
- **Reviews only render when real.** Each review needs `author` and a public
  `sourceUrl`, or the build fails. Stars only show when the review has a `rating`.
- **Template text can't ship.** A preview that still contains `PLACEHOLDER` or
  `example.com` fails the build.

## Add a preview

```bash
npm install
npm run new acme-roofing          # copies previews/_example.ts → previews/acme-roofing.ts
```

1. Open `previews/acme-roofing.ts`. For each field, either put in real info from
   the business or delete the field (optional fields and empty arrays become
   placeholder chips).
2. Put the logo and photos in `public/previews/acme-roofing/` and reference them as
   `/previews/acme-roofing/logo.png`. Remote `https://` image URLs also work.
3. Run `npm run check` to validate every config in about a second, then `npm run dev`
   and open http://localhost:3000/acme-roofing.
4. Commit and push. Vercel deploys, and the page is live at
   `https://preview.quillonbuilds.com/acme-roofing`.

To view the blank template locally, run `PREVIEW_INCLUDE_EXAMPLE=1 npm run dev` and
open `/_example`. Its example images won't load, which is expected.

### Config fields

| Field | Required | Notes |
| --- | --- | --- |
| `slug` | yes | Must match the file name |
| `businessName`, `trade`, `city` | yes | `city` is the home base, e.g. "Keller, TX" |
| `phone` | yes | `{ display: "(817) 555-0100", tel: "+18175550100" }` |
| `colors` | yes | `{ primary, accent }` as hex. Text color on `primary` is picked automatically |
| `email`, `about`, `hours`, `logoUrl` | no | Missing → chip (logo: no chip, name shows) |
| `serviceArea`, `services`, `photos` | no | Empty → chip. First photo is the hero image |
| `reviews` | no | `{ quote, author, source, sourceUrl, rating? }`. Empty → section hidden |
| `claimUrl` | no | Stripe Payment Link for this business. Default: `NEXT_PUBLIC_CLAIM_URL` |
| `placeholders` | no | Extra chips, e.g. `["license #", "insurance info"]` → `[Add your license #]` |
| `phone.canText` | no | `true` only if their listing says "call or text". Adds Text buttons and a text-based quote form |
| `ownerFirstName` | no | Only if they use it publicly. Headings become "What Nick can help with", "Get a quote from Nick" |
| `tagline` | no | Their own one-liner. Default: "{trade} in {city} and nearby towns." |
| `rating` | no | `{ value, count, source, sourceUrl }` copied from the listing it links to. Hero badge + reviews header |
| `services[].image` | no | Photo per service card. If any card has one, the others show an "[Add a photo]" chip |
| `highlights` | no | "Why choose us" points their own site states. Empty → derived from rating, towns, hours, texting |
| `steps` | no | Override the neutral 4-step "How it works" |
| `faq` | no | Their own Q&As. Questions on services, towns, hours and quotes are added from the fields above |
| `heroVideo` | no | `{ src, poster }` short muted clip behind the hero. See "Hero video" |
| `headline` | no | Big hero headline. Default: "{trade} in {town}" |
| `headings` | no | `{ services?, reviews?, why?, quote? }` to make section headings personal |
| `aboutSignature` | no | Who signs `about`, e.g. "Dale Couch, owner" (only as they sign it publicly) |
| `feature` | no | `{ service, title, body?, points, reviewAuthors }`: one signature service in its own dark section, with quotes from those reviews |
| `image.stock` | no | `true` for stock photos. Stock photos are never shown as "recent work" and get a note |
| `map` | no | `{ lat, lng, radiusMiles }` of the town center (not a home address). OpenStreetMap embed, no API key |

The claim link gets `?client_reference_id=<slug>` added when it's a Stripe link, so
the Stripe payment shows which preview was claimed.

## Page sections

Claim banner · moving photo hero (brand, headline, rating, hours, call/quote) · services
(one large, the rest as a list) · signature service (dark, if `feature`) · moving reviews ·
meet the owner · recent work (own photos only) · how it works (dark) · step-by-step quote
(dark) · service area graphic · FAQ · big phone number + claim · footer · mobile bar.

Light and dark bands alternate. Headlines use Fraunces, body text Archivo.
Sections with no data are hidden, and anything derived (why-us points, FAQ answers)
comes only from config fields: see `lib/derive.ts`. The quote form has no backend:
it opens a pre-filled text (if `canText`) or email on the visitor's phone. With
neither, it shows an "[Add your email…]" chip.

## Add photos

Use photos the business owns: sent by the owner, or saved by hand from their own
posts (Facebook, website, their Google Business Profile uploads). **Don't download
Google Places API photos**: Google's terms don't allow storing them or making videos
from them.

```bash
npm run add-photos -- acme-roofing path/to/folder
```

This rotates, resizes and compresses every image in the folder to
`public/previews/acme-roofing/photo-01.webp`, `photo-02.webp`, … and prints the
`photos` snippet to paste (fill in each `alt`). Copy the rating, hours and phone by
hand from the listing, with its link as `sourceUrl`.

## AI photos for services with no real photo

```bash
npm run ai-photos -- acme-roofing                        # every service without a real photo
npm run ai-photos -- acme-roofing "Kitchen Remodeling"   # just one
```

Makes a realistic illustration per service with Google's Gemini 3.1 Flash Image
(`GEMINI_API_KEY` in `.env.local`, billing on; about $0.10 per 2K image, no free tier)
and saves it to `public/previews/<slug>/ai/`. The page picks it up by itself.

- A real photo always wins: services with a non-stock image are skipped, and the
  page never puts an AI image over one.
- AI images are labeled "AI illustration" (an "AI" tag on small thumbnails), count
  as stock, and never show as recent work. The prompt bans people, logos and text.
- **Look at each one before committing it.** Delete any that looks wrong; `--redo`
  makes new ones.

## Hero video

Without a video, the hero cross-fades through the first photo and the service photos
with a slow zoom (CSS only, off under reduced motion), so it reads as moving.

To make a real clip from one of the business's photos with Google's video model
(Gemini Omni Flash, in the Gemini API):

```bash
GEMINI_API_KEY=... npm run video -- acme-roofing                 # uses public/previews/acme-roofing/photo-01.webp
GEMINI_API_KEY=... npm run video -- acme-roofing path/to/photo.jpg
```

- **Key:** create one at https://aistudio.google.com/apikey on a project with billing
  turned on. Google bills per clip; check the Gemini API pricing page.
- The prompt only moves the camera and adds natural motion, and tells the model not
  to add people, vehicles, logos or text. **Watch every clip before using it.** Drop
  any that changed the scene, so the page never shows work the business didn't do.
- If `ffmpeg` is installed, the audio track is removed and the file compressed.
- Set `VIDEO_MODEL` to use a different model id.

The script prints the line to add. Or add your own clip by hand, as a short muted
mp4 in `public/previews/<slug>/`:

```ts
heroVideo: { src: "/previews/acme/hero.mp4", poster: { src: "/previews/acme/photo-01.webp", alt: "…" } },
```

The poster loads first (it is the LCP image) and the video plays over it. Visitors
who prefer reduced motion only see the poster.

## Take a preview down

Delete `previews/<slug>.ts` (and `public/previews/<slug>/`), commit, push. The URL
returns 404 after the deploy.

## Deploy (one time)

1. Create the repo `k2Stonie/quillon-previews` on GitHub and push this code.
2. In Vercel: **Add New → Project**, import `quillon-previews`. The defaults
   (Next.js, `npm run build`) are correct.
3. In **Settings → Environment Variables**, set `NEXT_PUBLIC_CLAIM_URL` to the $800
   "Prebuilt Website" Stripe Payment Link. Do not set `PREVIEW_INCLUDE_EXAMPLE`.
4. In **Settings → Domains**, add `preview.quillonbuilds.com`.
5. At your DNS provider, add a CNAME record from `preview` to `cname.vercel-dns.com`.
   Vercel issues the HTTPS certificate automatically.

Vercel's Hobby plan is for non-commercial use
(https://vercel.com/docs/plans/hobby). Move this project to Pro once previews are
bringing in paying clients.

## Noindex

- `robots: { index: false, follow: false }` in metadata (`app/layout.tsx`, `app/[slug]/page.tsx`)
- `X-Robots-Tag: noindex, nofollow` on every response (`next.config.ts`)
- `/robots.txt` disallows everything (`app/robots.ts`). There is no sitemap.
- `/` is a bare page that lists nothing.

## How it works

- `scripts/gen-registry.mjs` writes `previews/index.generated.ts` (git-ignored),
  which imports every config. It runs automatically before `dev`, `build` and `lint`.
- `lib/previews.ts` validates every config with zod at build time.
  `app/[slug]/page.tsx` uses `generateStaticParams` with `dynamicParams = false`, so
  unknown slugs 404 and nothing renders at request time.
- Files starting with `_` are templates: validated, never published.

## Design and performance

- 21st.dev components, adapted by hand (the registry isn't reachable from the build
  container), with credits in each file: `components/ui/hero-section.tsx`
  (n38693842/hero-section-1), `components/ui/testimonial.tsx` (ncdai/testimonial-2),
  `components/ui/cta-section.tsx` + `button.tsx` (shadcndesign/cta-section-1),
  `components/ui/how-it-works.tsx` (ln-dev7/how-it-works-09), `components/ui/faq.tsx`
  (structure of boardui/accordion, on native `<details>`).
  To pull a newer version: `npx shadcn@latest add "https://21st.dev/r/<author>/<name>"`.
- One small client component (the step-by-step quote form). Everything else is server-rendered.
- Motion: hero photo cross-fade, review marquee (pauses on hover/focus), and a
  transform-only scroll reveal (text is never hidden), all `motion-safe:`. Under `prefers-reduced-motion` every animation and transition is off.
- `next/font` (Fraunces + Archivo, `display: optional`), `next/image`, inlined CSS.
- Local Lighthouse (mobile, simulated): performance 92–93, accessibility 100,
  best practices 100.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run new <slug>` | New preview from the template |
| `npm run check` | Validate all configs |
| `npm run add-photos -- <slug> <folder>` | Import the owner's photos as webp |
| `npm run ai-photos -- <slug> ["Service"]` | AI illustrations for services with no real photo |
| `npm run video -- <slug> [photo]` | Make a hero clip from a photo (Gemini API) |
| `npm run dev` | Local dev server |
| `npm run lint` | ESLint |
| `npm run build` | Validate configs, then production build |
