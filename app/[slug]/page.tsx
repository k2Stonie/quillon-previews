import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, Clock, Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import { getPreview, getPublishedPreviews } from "@/lib/previews";
import { claimHref } from "@/lib/claim";
import { readableOn } from "@/lib/color";
import { faq, highlights, listJoin, steps, who } from "@/lib/derive";
import { mailHref, smsHref, telHref } from "@/lib/links";
import type { ImageRef, Preview, Review } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Faq } from "@/components/ui/faq";
import { HeroSection } from "@/components/ui/hero-section";
import { PlaceholderChip } from "@/components/ui/placeholder-chip";
import { Stars } from "@/components/ui/rating-badge";
import { Testimonial } from "@/components/ui/testimonial";
import { QuoteWizard } from "@/components/preview/quote-wizard";
import { cn } from "@/lib/utils";

/*
 * One static page per previews/<slug>.ts. Unknown slugs 404 (dynamicParams = false).
 *
 * CONTENT RULES: render only what is in the config, or copy derived from it
 * (lib/derive.ts). Missing info shows a visible PlaceholderChip; never fill a
 * gap with invented copy, stats, years in business, licenses, or reviews.
 * Stock photos (image.stock) are never presented as the business's own work.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedPreviews().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPreview(slug);
  if (!p) return {};
  return {
    title: `${p.businessName} | ${p.trade} in ${p.city}`,
    description: `${p.trade} in ${p.city}. Call ${p.phone.display}.`,
    robots: { index: false, follow: false },
  };
}

const town = (p: Preview) => p.city.split(",")[0].trim();

export default async function PreviewPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const p = getPreview(slug);
  if (!p) notFound();

  const claim = claimHref(p);
  const name = who(p);
  const canQuoteForm = p.phone.canText || Boolean(p.email);
  const quoteHref = canQuoteForm ? "#quote" : telHref(p);
  const lightInk = readableOn(p.colors.primary) === "#ffffff" ? `color-mix(in oklab, ${p.colors.primary} 80%, black)` : "#171412";
  const theme = {
    "--brand": p.colors.primary,
    "--brand-accent": p.colors.accent,
    "--brand-foreground": readableOn(p.colors.primary),
    "--brand-ink": lightInk,
    "--brand-ink-dark": `color-mix(in oklab, ${p.colors.primary} 55%, white)`,
    "--brand-accent-ink": `color-mix(in oklab, ${p.colors.accent} 45%, white)`,
  } as CSSProperties;

  const ownPhotos = p.photos.filter((ph) => !ph.stock);
  const heroSlides = [p.photos[0], ...p.services.map((s) => s.image)].filter((x): x is ImageRef => Boolean(x)).slice(0, 4);
  const feature = p.feature ? { ...p.feature, svc: p.services.find((s) => s.title === p.feature!.service)! } : undefined;
  const featureReviews = feature ? p.reviews.filter((r) => feature.reviewAuthors.includes(r.author)) : [];

  return (
    <div id="top" style={theme} className="pb-20 md:pb-0">
      <ClaimBanner businessName={p.businessName} href={claim} />
      <SiteHeader p={p} />

      <main>
        <HeroSection
          eyebrow={
            <>
              {p.logoUrl ? (
                <Image src={p.logoUrl} alt={`${p.businessName} logo`} width={72} height={72} className="size-16 rounded-full bg-white/90 object-contain p-1 md:size-[72px]" priority />
              ) : null}
              <span className="flex flex-col leading-tight">
                <span className="font-display text-lg font-semibold text-white md:text-xl">{p.businessName}</span>
                <span className="text-white/70">
                  {p.trade} · {p.city}
                </span>
              </span>
            </>
          }
          title={p.headline ?? `${p.trade} in ${town(p)}`}
          subtitle={p.tagline ? <p>{p.tagline}</p> : undefined}
          bullets={p.services.slice(0, 3).map((s) => s.title)}
          quote={{ label: "Get a free quote", href: quoteHref }}
          call={{ label: `Call ${p.phone.display}`, href: telHref(p) }}
          slides={heroSlides}
          video={p.heroVideo}
          badges={
            <>
              {p.rating && (
                <a
                  href={p.rating.sourceUrl}
                  target="_blank"
                  rel="noopener nofollow"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-900 hover:bg-white/90"
                >
                  <span className="font-extrabold">{p.rating.value.toFixed(1)}</span>
                  <Stars value={p.rating.value} />
                  <span className="font-medium text-zinc-600">
                    {p.rating.count} {p.rating.source} reviews
                  </span>
                </a>
              )}
              {p.hours && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/90 ring-1 ring-white/15">
                  <Clock className="size-4" aria-hidden="true" />
                  {p.hours}
                </span>
              )}
            </>
          }
        />

        <Services p={p} quoteHref={quoteHref} />
        {feature && <Feature p={p} f={feature} reviews={featureReviews} quoteHref={quoteHref} />}
        {p.reviews.length > 0 && <Reviews p={p} />}
        <Owner p={p} name={name} quoteHref={quoteHref} />
        {ownPhotos.length > 1 && <Gallery p={p} photos={ownPhotos} />}
        <HowItWorks p={p} />
        <QuoteSection p={p} name={name} canQuoteForm={canQuoteForm} />
        <Area p={p} />
        <Questions p={p} />
        <BigCall p={p} claim={claim} />
      </main>

      <SiteFooter p={p} />
      <MobileBar p={p} quoteHref={canQuoteForm ? quoteHref : undefined} />
    </div>
  );
}

/* ---------- Building blocks ---------- */

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 max-w-xs text-brand-ink">
      <p className="font-mono text-xs font-semibold tracking-[0.18em] uppercase">{children}</p>
      <div className="tape mt-2" aria-hidden="true" />
    </div>
  );
}

function H2({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl", className)}>
      {children}
    </h2>
  );
}

function Band({ id, dark, children, className }: { id: string; dark?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cn(dark ? "theme-dark" : "bg-background", "relative", className)}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-28">{children}</div>
    </section>
  );
}

/* ---------- Sections ---------- */

function ClaimBanner({ businessName, href }: { businessName: string; href: string }) {
  return (
    <div className="sticky top-0 z-50 bg-[#0b0908] text-zinc-100">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-[13px] leading-snug sm:px-6">
        Preview built by Quillon Builds for {businessName}.{" "}
        <a href={href} className="font-semibold whitespace-nowrap text-[#ff6a1f] underline-offset-4 hover:underline">
          Claim it →
        </a>
      </p>
    </div>
  );
}

function SiteHeader({ p }: { p: Preview }) {
  const links = [
    ["Services", "#services"],
    ...(p.reviews.length ? [["Reviews", "#reviews"]] : []),
    ["About", "#owner"],
    ["Towns", "#area"],
    ["FAQ", "#faq"],
  ];
  return (
    <header className="absolute inset-x-0 top-9 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 text-white sm:px-6">
        <span aria-hidden="true" />
        <nav aria-label="Sections" className="hidden items-center gap-7 text-sm font-medium md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-white/80 hover:text-white">
              {label}
            </a>
          ))}
        </nav>
        <a href={telHref(p)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 backdrop-blur hover:bg-white/20">
          <Phone className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{p.phone.display}</span>
          <span className="sm:hidden">Call</span>
        </a>
      </div>
    </header>
  );
}

function Services({ p, quoteHref }: { p: Preview; quoteHref: string }) {
  if (p.services.length === 0) {
    return (
      <Band id="services">
        <Label>Services</Label>
        <H2 id="services-h">What we do</H2>
        <div className="mt-8">
          <PlaceholderChip>Add your services</PlaceholderChip>
        </div>
      </Band>
    );
  }
  const [lead, ...rest] = p.services;
  return (
    <Band id="services">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="reveal">
          <Label>Services</Label>
          <H2 id="services-h">{p.headings.services ?? (p.ownerFirstName ? `What ${p.ownerFirstName} can do for you.` : `What ${p.businessName} does.`)}</H2>
          <a href={quoteHref} className="group relative mt-10 block overflow-hidden rounded-[28px] bg-black text-white">
            <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
              {lead.image ? (
                <Image src={lead.image.src} alt={lead.image.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover opacity-90 motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105" />
              ) : (
                <div className="grid size-full place-items-center bg-zinc-800">
                  <PlaceholderChip>Add a photo</PlaceholderChip>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <p className="font-mono text-xs tracking-[0.18em] text-white/70 uppercase">Most asked for</p>
                <h3 className="font-display mt-2 text-3xl font-semibold md:text-4xl">{lead.title}</h3>
                {lead.description && <p className="mt-2 max-w-md text-white/80">{lead.description}</p>}
                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900">
                  Get a quote <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </div>
              {lead.image?.credit && <Credit text={lead.image.credit} />}
            </div>
          </a>
        </div>
        <ul className="divide-y self-end border-y">
          {rest.map((s, i) => (
            <li key={s.title}>
              <a href={quoteHref} className="group flex items-center gap-4 py-4 md:gap-5 md:py-5">
                <span className="w-7 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">{String(i + 2).padStart(2, "0")}</span>
                <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted md:size-20">
                  {s.image && <Image src={s.image.src} alt="" fill sizes="80px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-110" />}
                  {s.image?.credit === "AI illustration" && (
                    <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1 text-[9px] font-semibold text-white">AI</span>
                  )}
                </span>
                <span className="min-w-0 grow">
                  <span className="font-display block text-xl font-semibold md:text-2xl">{s.title}</span>
                  {s.description && <span className="mt-0.5 line-clamp-2 hidden text-sm text-muted-foreground sm:block">{s.description}</span>}
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-muted-foreground motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-ink" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      {p.services.some((s) => s.image?.stock) && (
        <p className="mt-6 text-xs text-muted-foreground">Some photos are stock photos or AI illustrations, shown until {p.businessName}&apos;s own job photos are added.</p>
      )}
    </Band>
  );
}

type FeatureData = NonNullable<Preview["feature"]> & { svc: Preview["services"][number] };

function Feature({ p, f, reviews, quoteHref }: { p: Preview; f: FeatureData; reviews: Review[]; quoteHref: string }) {
  return (
    <section id="feature" aria-labelledby="feature-h" className="theme-dark relative isolate overflow-hidden">
      {f.svc.image && (
        <>
          <Image src={f.svc.image.src} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-40" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#110d0c] via-[#110d0c]/90 to-[#110d0c]/50" aria-hidden="true" />
          {f.svc.image.credit && <Credit text={`Background: ${f.svc.image.credit}`} />}
        </>
      )}
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="reveal">
          <Label>{f.svc.title}</Label>
          <H2 id="feature-h">{f.title}</H2>
          {f.body && <p className="mt-6 max-w-xl text-lg text-muted-foreground">{f.body}</p>}
          {f.points.length > 0 && (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {f.points.map((pt) => (
                <li key={pt} className="flex items-center gap-3 font-medium">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-7">
              <a href={quoteHref}>Get a {f.svc.title.toLowerCase()} quote</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/25 bg-transparent px-7 text-white hover:bg-white/10">
              <a href={telHref(p)}>
                <Phone aria-hidden="true" /> {p.phone.display}
              </a>
            </Button>
          </div>
        </div>
        {reviews.length > 0 && (
          <figure className="reveal relative rounded-[28px] border border-white/10 bg-white/[0.04] p-7 backdrop-blur md:p-9">
            <span className="font-display absolute -top-7 left-7 text-8xl leading-none text-brand-ink" aria-hidden="true">
              “
            </span>
            <ul className="space-y-7">
              {reviews.map((r) => (
                <li key={r.author}>
                  <blockquote className="font-display text-xl leading-snug md:text-2xl">
                    <p>{firstSentences(r.quote, 2)}</p>
                  </blockquote>
                  <figcaption className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                    {r.rating !== undefined && <Stars value={r.rating} />}
                    <span>
                      {r.author},{" "}
                      <a href={r.sourceUrl} target="_blank" rel="noopener nofollow" className="underline-offset-2 hover:underline">
                        {r.source} review
                      </a>
                    </span>
                  </figcaption>
                </li>
              ))}
            </ul>
          </figure>
        )}
      </div>
    </section>
  );
}

function Reviews({ p }: { p: Preview }) {
  const loop = p.reviews.length >= 3;
  return (
    <section id="reviews" aria-labelledby="reviews-h" className="overflow-hidden bg-muted py-16 md:py-28">
      <div className="mx-auto mb-10 flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
        <div className="reveal">
          <Label>{p.rating ? `${p.rating.source} reviews` : "Reviews"}</Label>
          <H2 id="reviews-h">{p.headings.reviews ?? "In their words."}</H2>
        </div>
        {p.rating && (
          <a href={p.rating.sourceUrl} target="_blank" rel="noopener nofollow" className="group flex items-center gap-4">
            <span className="font-display text-6xl font-semibold tabular-nums md:text-7xl">{p.rating.value.toFixed(1)}</span>
            <span className="text-sm leading-snug">
              <Stars value={p.rating.value} />
              <span className="mt-1 block text-muted-foreground">
                from {p.rating.count} reviews on {p.rating.source}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-semibold group-hover:underline">
                Read them all <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </span>
            </span>
          </a>
        )}
      </div>
      {loop ? (
        <div className="group relative motion-reduce:overflow-x-auto">
          <div className="flex w-max gap-5 px-4 motion-safe:animate-marquee motion-safe:group-hover:[animation-play-state:paused] motion-safe:group-focus-within:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <ul key={copy} className={cn("flex gap-5", copy === 1 && "motion-reduce:hidden")} aria-hidden={copy === 1 || undefined}>
                {p.reviews.map((r) => (
                  <li key={r.author + copy} className="w-[300px] shrink-0 md:w-[360px]">
                    <Testimonial review={r} className="bg-background" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ) : (
        <ul className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 md:grid-cols-2">
          {p.reviews.map((r) => (
            <li key={r.author}>
              <Testimonial review={r} className="bg-background" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Owner({ p, name, quoteHref }: { p: Preview; name: string; quoteHref: string }) {
  const points = highlights(p);
  return (
    <Band id="owner">
      <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
        <div className="reveal relative">
          {p.aboutPhoto ? (
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
              <Image src={p.aboutPhoto.src} alt={p.aboutPhoto.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-[50%_30%]" />
              {p.aboutPhoto.credit && <Credit text={p.aboutPhoto.credit} />}
            </div>
          ) : (
            <div className="grid aspect-[4/5] place-items-center rounded-[28px] border border-dashed">
              <PlaceholderChip>Add a photo of the owner or crew</PlaceholderChip>
            </div>
          )}
          {p.rating && (
            <div className="absolute -bottom-6 left-6 rounded-2xl bg-background px-5 py-4 shadow-xl ring-1 ring-border sm:left-auto sm:-right-6">
              <p className="font-display text-3xl font-semibold">{p.rating.value.toFixed(1)}</p>
              <Stars value={p.rating.value} />
              <p className="mt-1 text-xs text-muted-foreground">{p.rating.count} {p.rating.source} reviews</p>
            </div>
          )}
        </div>
        <div className="reveal">
          <Label>Who you&apos;ll work with</Label>
          <H2 id="owner-h">{p.headings.why ?? (p.ownerFirstName ? `Meet ${p.ownerFirstName}.` : `About ${p.businessName}.`)}</H2>
          {p.about ? (
            <blockquote className="mt-7">
              <p className="font-display text-xl leading-relaxed text-foreground/90 md:text-2xl">{p.about}</p>
              {p.aboutSignature && <footer className="mt-4 font-semibold">— {p.aboutSignature}</footer>}
            </blockquote>
          ) : (
            <div className="mt-7">
              <PlaceholderChip>Add a few sentences about your business</PlaceholderChip>
            </div>
          )}
          {points.length > 0 && (
            <ul className="mt-9 grid gap-x-6 gap-y-4 border-t pt-7 sm:grid-cols-2">
              {points.map((pt) => (
                <li key={pt.title} className="flex gap-3">
                  <Check className="mt-1 size-4 shrink-0 text-brand-ink" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold">{pt.title}</span>
                    {pt.description && <span className="block text-sm text-muted-foreground">{pt.description}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {p.placeholders.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Details to add">
              {p.placeholders.map((label) => (
                <li key={label}>
                  <PlaceholderChip>{`Add your ${label}`}</PlaceholderChip>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-7">
              <a href={quoteHref}>Get a quote</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-7">
              <a href={telHref(p)}>
                <Phone aria-hidden="true" /> Call {name}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </Band>
  );
}

function Gallery({ p, photos }: { p: Preview; photos: ImageRef[] }) {
  return (
    <Band id="work" dark>
      <Label>On the job</Label>
      <H2 id="work-h">Recent work by {who(p)}.</H2>
      <ul className="mt-10 columns-2 gap-3 md:columns-3 [&>li]:mb-3">
        {photos.map((ph) => (
          <li key={ph.src} className="relative break-inside-avoid overflow-hidden rounded-2xl">
            <Image src={ph.src} alt={ph.alt} width={800} height={600} sizes="(min-width: 768px) 33vw, 50vw" className="h-auto w-full" />
          </li>
        ))}
      </ul>
    </Band>
  );
}

function HowItWorks({ p }: { p: Preview }) {
  const s = steps(p);
  return (
    <Band id="how" dark>
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal">
          <Label>How it works</Label>
          <H2 id="how-h">From first call to final walkthrough.</H2>
        </div>
        <ol className="relative grid gap-0 sm:grid-cols-2">
          {s.map((step, i) => (
            <li key={step.title} className="reveal border-t border-white/10 py-7 sm:pr-8">
              <span className="font-display text-5xl font-semibold text-brand-ink tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
              {step.description && <p className="mt-1.5 text-muted-foreground">{step.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Band>
  );
}

function QuoteSection({ p, name, canQuoteForm }: { p: Preview; name: string; canQuoteForm: boolean }) {
  const bg = p.photos[1] ?? p.photos[0];
  return (
    <section id="quote" aria-labelledby="quote-h" className="theme-dark relative isolate overflow-hidden">
      {bg && (
        <>
          <Image src={bg.src} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#110d0c] via-[#110d0c]/85 to-[#110d0c]/60" aria-hidden="true" />
        </>
      )}
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div className="reveal">
          <Label>Get a quote</Label>
          <H2 id="quote-h">{p.headings.quote ?? `Tell ${name} about your project.`}</H2>
          <p className="mt-6 text-lg text-muted-foreground">Four quick steps. Or skip the form:</p>
          <a href={telHref(p)} className="font-display mt-3 inline-flex items-center gap-3 text-3xl font-semibold hover:underline md:text-4xl">
            <Phone className="size-7 text-brand-ink" aria-hidden="true" />
            {p.phone.display}
          </a>
          <ul className="mt-7 space-y-2.5 text-white/80">
            {p.hours && (
              <li className="flex items-center gap-2.5">
                <Clock className="size-4 text-brand-ink" aria-hidden="true" /> {p.hours}
              </li>
            )}
            {p.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-brand-ink" aria-hidden="true" />
                <a href={mailHref(p, `Quote request for ${p.businessName}`)} className="break-all hover:underline">
                  {p.email}
                </a>
              </li>
            )}
            {p.phone.canText && (
              <li className="flex items-center gap-2.5">
                <MessageSquareText className="size-4 text-brand-ink" aria-hidden="true" /> Text photos of the job to {p.phone.display}
              </li>
            )}
          </ul>
        </div>
        {canQuoteForm ? (
          <QuoteWizard
            to={name}
            tel={p.phone.tel}
            canText={p.phone.canText}
            email={p.email}
            businessName={p.businessName}
            services={p.services.map((s) => s.title)}
            towns={p.serviceArea.length > 0 ? p.serviceArea : [p.city]}
          />
        ) : (
          <div className="rounded-3xl border border-dashed border-white/25 p-8">
            <PlaceholderChip>Add your email to turn on the quote form</PlaceholderChip>
          </div>
        )}
      </div>
    </section>
  );
}

function Area({ p }: { p: Preview }) {
  const towns = p.serviceArea.filter((t) => t.toLowerCase() !== town(p).toLowerCase());
  return (
    <Band id="area">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="reveal relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden="true">
          {[100, 78, 56, 34].map((s, i) => (
            <span
              key={s}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-ink"
              style={{ width: `${s}%`, height: `${s}%`, opacity: 0.18 + i * 0.16, borderStyle: i === 0 ? "dashed" : "solid" }}
            />
          ))}
          <span className="absolute top-1/2 left-1/2 grid size-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-center text-brand-foreground shadow-2xl">
            <span>
              <MapPin className="mx-auto size-5" />
              <span className="font-display block text-lg leading-tight font-semibold md:text-xl">{town(p)}</span>
              <span className="block text-[10px] tracking-[0.2em] uppercase">home base</span>
            </span>
          </span>
          {towns.slice(0, 6).map((t, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const r = i % 2 ? 39 : 28;
            return (
              <span
                key={t}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-background px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow ring-1 ring-border"
                style={{ left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` }}
              >
                {t}
              </span>
            );
          })}
        </div>
        <div className="reveal">
          <Label>Service area</Label>
          <H2 id="area-h">
            Based in {town(p)}.{towns.length > 0 && <> Working in {towns.length} more towns.</>}
          </H2>
          {towns.length > 0 ? (
            <p className="mt-7 text-lg leading-relaxed text-muted-foreground">
              {towns.map((t, i) => (
                <span key={t}>
                  <span className={i < 6 ? "font-semibold text-foreground" : undefined}>{t}</span>
                  {i < towns.length - 1 && <span aria-hidden="true"> · </span>}
                </span>
              ))}
            </p>
          ) : (
            <div className="mt-7">
              <PlaceholderChip>Add the areas you serve</PlaceholderChip>
            </div>
          )}
          <p className="mt-6 text-sm text-muted-foreground">
            Not sure if you&apos;re covered? Call{" "}
            <a href={telHref(p)} className="font-semibold text-foreground underline-offset-4 hover:underline">
              {p.phone.display}
            </a>
            .
          </p>
        </div>
      </div>
    </Band>
  );
}

function Questions({ p }: { p: Preview }) {
  const items = faq(p);
  if (items.length === 0) return null;
  return (
    <Band id="faq" className="border-t">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal">
          <Label>Questions</Label>
          <H2 id="faq-h">Good questions, straight answers.</H2>
        </div>
        <Faq items={items} />
      </div>
    </Band>
  );
}

function BigCall({ p, claim }: { p: Preview; claim: string }) {
  return (
    <section aria-label="Call" className="theme-dark border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">{p.phone.canText ? "Call or text" : "Call"} {who(p)}</p>
        <a href={telHref(p)} className="font-display mt-3 block text-5xl font-semibold tracking-tight hover:text-brand-ink sm:text-7xl md:text-8xl">
          {p.phone.display}
        </a>
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/70">
            This is a preview Quillon Builds made for {p.businessName} from public info. Want it as your real site?
          </p>
          <a href={claim} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#ff6a1f] px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-[#ff8547]">
            Claim this site <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SiteFooter({ p }: { p: Preview }) {
  return (
    <footer className="theme-dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            {p.logoUrl && <Image src={p.logoUrl} alt="" width={48} height={48} className="size-12 rounded-full bg-white/90 object-contain p-0.5" />}
            <p className="font-display text-xl font-semibold">{p.businessName}</p>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {p.trade} in {p.city}
            {p.serviceArea.length > 1 && <> and {listJoin(p.serviceArea.slice(1, 3))}</>}.
          </p>
          {p.email && (
            <a href={`mailto:${p.email}`} className="mt-3 inline-block text-sm text-brand-ink hover:underline">
              {p.email}
            </a>
          )}
        </div>
        {p.services.length > 0 && <FooterList title="Services" items={p.services.map((s) => s.title)} />}
        {p.serviceArea.length > 0 && <FooterList title="Towns" items={p.serviceArea} />}
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">Hours</p>
          <p className="mt-3 text-sm">{p.hours ?? "Call for hours"}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-sm text-muted-foreground">
        Site by{" "}
        <a href="https://www.quillonbuilds.com" className="font-semibold text-foreground underline-offset-4 hover:underline">
          Quillon Builds
        </a>
      </div>
    </footer>
  );
}

function FooterList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">{title}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {items.slice(0, 8).map((i) => (
          <li key={i}>{i}</li>
        ))}
        {items.length > 8 && <li className="text-muted-foreground">and {items.length - 8} more</li>}
      </ul>
    </div>
  );
}

function MobileBar({ p, quoteHref }: { p: Preview; quoteHref?: string }) {
  const cell = "flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold";
  return (
    <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-40 bg-[#0b0908]/95 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        <a href={telHref(p)} className={`${cell} bg-white/10 text-white ring-1 ring-white/15`}>
          <Phone className="size-4" aria-hidden="true" /> Call
        </a>
        {p.phone.canText && (
          <a href={smsHref(p)} className={`${cell} bg-white/10 text-white ring-1 ring-white/15`}>
            <MessageSquareText className="size-4" aria-hidden="true" /> Text
          </a>
        )}
        {quoteHref && (
          <a href={quoteHref} className={`${cell} bg-brand text-brand-foreground`}>
            Free quote <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </nav>
  );
}

function Credit({ text }: { text: string }) {
  return <p className="absolute right-2 bottom-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] text-white">{text}</p>;
}

function firstSentences(text: string, n: number) {
  const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g);
  if (!parts || parts.length <= n) return text.trim();
  return parts.slice(0, n).join("").trim() + " …";
}
