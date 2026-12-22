import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Clock, Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import { getPreview, getPublishedPreviews } from "@/lib/previews";
import { claimHref } from "@/lib/claim";
import { readableOn } from "@/lib/color";
import { faq, highlights, steps, who } from "@/lib/derive";
import { smsHref, telHref } from "@/lib/links";
import type { Preview } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { CtaSection } from "@/components/ui/cta-section";
import { Faq } from "@/components/ui/faq";
import { HeroSection } from "@/components/ui/hero-section";
import { HowItWorks } from "@/components/ui/how-it-works";
import { PlaceholderChip } from "@/components/ui/placeholder-chip";
import { RatingBadge } from "@/components/ui/rating-badge";
import { Testimonial } from "@/components/ui/testimonial";
import { QuoteForm } from "@/components/preview/quote-form";
import { ServiceMap } from "@/components/preview/service-map";

/*
 * One static page per previews/<slug>.ts. Unknown slugs 404 (dynamicParams = false).
 *
 * CONTENT RULES: render only what is in the config, or copy derived from it
 * (lib/derive.ts). Missing info shows a visible PlaceholderChip; never fill a
 * gap with invented copy, stats, years in business, licenses, or reviews.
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

export default async function PreviewPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const p = getPreview(slug);
  if (!p) notFound();

  const claim = claimHref(p);
  const name = who(p);
  const canQuoteForm = p.phone.canText || Boolean(p.email);
  const quoteHref = canQuoteForm ? "#quote" : telHref(p);
  const theme = {
    "--brand": p.colors.primary,
    "--brand-accent": p.colors.accent,
    "--brand-foreground": readableOn(p.colors.primary),
    "--brand-ink": readableOn(p.colors.primary) === "#ffffff" ? p.colors.primary : "#0b0f17",
  } as CSSProperties;
  const [heroPhoto, ...morePhotos] = p.photos;
  const points = highlights(p);
  const questions = faq(p);
  const towns = p.serviceArea.length > 0 ? p.serviceArea : [p.city];
  const anyServiceImage = p.services.some((s) => s.image);

  return (
    <div id="top" style={theme} className="pb-20 md:pb-0">
      <ClaimBanner businessName={p.businessName} href={claim} />
      <SiteHeader p={p} hasReviews={p.reviews.length > 0} />

      <main>
        <HeroSection
          eyebrow={`${p.trade} · ${p.city}`}
          title={p.businessName}
          subtitle={
            p.tagline ? (
              <p>{p.tagline}</p>
            ) : (
              <p>
                {p.trade} in {p.city}
                {p.serviceArea.length > 0 && <> and nearby towns</>}.
              </p>
            )
          }
          call={{ label: `Call ${p.phone.display}`, href: telHref(p) }}
          text={p.phone.canText ? { label: "Or text us a photo of the job", href: smsHref(p) } : undefined}
          quote={{ label: "Get a quote", href: quoteHref }}
          image={heroPhoto}
          video={p.heroVideo}
          badges={
            <>
              {p.rating && <RatingBadge rating={p.rating} />}
              {p.hours && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm ring-1 ring-white/20">
                  <Clock className="size-4" aria-hidden="true" />
                  {p.hours}
                </span>
              )}
            </>
          }
        />

        <Section
          id="services"
          eyebrow="Services"
          title={p.ownerFirstName ? `What ${p.ownerFirstName} can help with` : `What ${p.businessName} does`}
        >
          {p.services.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {p.services.map((s) => (
                <li key={s.title} className="flex flex-col overflow-hidden rounded-2xl border bg-background shadow-sm">
                  {anyServiceImage &&
                    (s.image ? (
                      <div className="relative aspect-[4/3]">
                        <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                        {s.image.credit && <Credit text={s.image.credit} />}
                      </div>
                    ) : (
                      <div className="grid aspect-[4/3] place-items-center bg-muted">
                        <PlaceholderChip>Add a photo</PlaceholderChip>
                      </div>
                    ))}
                  <div className="flex grow flex-col p-5">
                    {!anyServiceImage && <span className="mb-3 block h-1 w-8 rounded-full bg-brand-accent" aria-hidden="true" />}
                    <h3 className="font-display text-xl font-bold">{s.title}</h3>
                    {s.description && <p className="mt-1.5 text-muted-foreground">{s.description}</p>}
                    <a href={quoteHref} className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-ink underline-offset-4 hover:underline">
                      Get a quote <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <PlaceholderChip>Add your services</PlaceholderChip>
          )}
        </Section>

        {/* Reviews render ONLY when real, sourced reviews exist in the config. */}
        {p.reviews.length > 0 && (
          <Section id="reviews" eyebrow={p.rating ? `${p.rating.source} reviews` : "Reviews"} title="What customers say" muted>
            {p.rating && (
              <p className="-mt-4 mb-8 text-muted-foreground">
                Rated {p.rating.value.toFixed(1)} from {p.rating.count} reviews on {p.rating.source}.{" "}
                <a href={p.rating.sourceUrl} target="_blank" rel="noopener nofollow" className="font-semibold text-foreground underline underline-offset-4">
                  Read them all on {p.rating.source}
                </a>
              </p>
            )}
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {p.reviews.map((r) => (
                <li key={r.sourceUrl + r.author}>
                  <Testimonial review={r} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {points.length > 0 && (
          <Section id="why" eyebrow="Why us" title={`Why choose ${p.businessName}`}>
            <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <ul className="grid gap-4 sm:grid-cols-2">
                {points.map((pt) => (
                  <li key={pt.title} className="flex gap-3 rounded-xl border bg-background p-5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-bold">{pt.title}</h3>
                      {pt.description && <p className="mt-1 text-muted-foreground">{pt.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="space-y-4">
                {p.aboutPhoto && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border">
                    <Image src={p.aboutPhoto.src} alt={p.aboutPhoto.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[50%_25%]" />
                    {p.aboutPhoto.credit && <Credit text={p.aboutPhoto.credit} />}
                  </div>
                )}
                {p.about ? (
                  <p className="text-lg leading-relaxed whitespace-pre-line">{p.about}</p>
                ) : (
                  <PlaceholderChip>Add a few sentences about your business</PlaceholderChip>
                )}
                {p.placeholders.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Details to add">
                    {p.placeholders.map((label) => (
                      <li key={label}>
                        <PlaceholderChip>{`Add your ${label}`}</PlaceholderChip>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild size="lg">
                    <a href={quoteHref}>Get a quote</a>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href={telHref(p)}>
                      <Phone aria-hidden="true" />
                      Call {name}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </Section>
        )}

        {morePhotos.length > 0 && (
          <Section id="work" eyebrow="Recent work" title="Jobs we've done" muted>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {morePhotos.map((ph) => (
                <li key={ph.src} className="relative aspect-[4/3] overflow-hidden rounded-xl border">
                  <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
                  {ph.credit && <Credit text={ph.credit} />}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="how" eyebrow="How it works" title="Simple from first call to finished job" muted={morePhotos.length === 0}>
          <HowItWorks steps={steps(p)} action={{ label: "Get a quote", href: quoteHref }} />
        </Section>

        <Section id="quote" eyebrow="Get a quote" title={`Get a quote from ${name}`} muted={morePhotos.length > 0}>
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {canQuoteForm ? (
              <QuoteForm
                to={name}
                tel={p.phone.tel}
                canText={p.phone.canText}
                email={p.email}
                businessName={p.businessName}
                services={p.services.map((s) => s.title)}
                towns={towns}
              />
            ) : (
              <div className="rounded-2xl border border-dashed p-6">
                <PlaceholderChip>Add your email to turn on the quote form</PlaceholderChip>
              </div>
            )}
            <ContactList p={p} />
          </div>
        </Section>

        <Section id="area" eyebrow="Service area" title={`${p.trade} in ${p.city.split(",")[0]} and nearby`}>
          <div className={p.map ? "grid gap-8 lg:grid-cols-2 lg:items-start" : undefined}>
            <div>
              <p className="mb-4 flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-4 text-brand-ink" aria-hidden="true" />
                Based in {p.city}
              </p>
              {p.serviceArea.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {p.serviceArea.map((a) => (
                    <li key={a} className="rounded-full border bg-background px-4 py-2 font-medium">
                      {a}
                    </li>
                  ))}
                </ul>
              ) : (
                <PlaceholderChip>Add the areas you serve</PlaceholderChip>
              )}
            </div>
            {p.map && <ServiceMap map={p.map} label={p.city} />}
          </div>
        </Section>

        {questions.length > 0 && (
          <Section id="faq" eyebrow="FAQ" title="Questions, answered" muted>
            <div className="max-w-3xl">
              <Faq items={questions} />
            </div>
          </Section>
        )}

        <CtaSection
          tagline="Preview by Quillon Builds"
          heading={`Want this site for ${p.businessName}?`}
          body="We built this preview from your public info. Claim it and we'll fill in the details with you and put it live."
          action={{ label: "Claim this site", href: claim }}
        />
      </main>

      <SiteFooter p={p} />
      <MobileBar p={p} quoteHref={canQuoteForm ? quoteHref : undefined} />
    </div>
  );
}

function Credit({ text }: { text: string }) {
  return <p className="absolute right-0 bottom-0 rounded-tl-md bg-black/55 px-1.5 py-0.5 text-[10px] text-white">{text}</p>;
}

function ClaimBanner({ businessName, href }: { businessName: string; href: string }) {
  return (
    <div className="sticky top-0 z-50 bg-zinc-950 text-zinc-100">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-center text-sm leading-snug sm:px-6">
        Preview built by Quillon Builds for {businessName}.{" "}
        <a href={href} className="font-semibold whitespace-nowrap text-[#ff6a1f] underline-offset-4 hover:underline">
          Claim it →
        </a>
      </p>
    </div>
  );
}

function SiteHeader({ p, hasReviews }: { p: Preview; hasReviews: boolean }) {
  const links = [
    ["Services", "#services"],
    ...(hasReviews ? [["Reviews", "#reviews"]] : []),
    ["Service area", "#area"],
    ["FAQ", "#faq"],
  ];
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          {p.logoUrl ? (
            <Image src={p.logoUrl} alt={`${p.businessName} logo`} width={160} height={48} className="h-10 w-auto object-contain" priority />
          ) : (
            <span className="font-display truncate text-lg font-extrabold">{p.businessName}</span>
          )}
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-6 text-sm font-medium md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-muted-foreground hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <Button asChild size="sm" className="shrink-0">
          <a href={telHref(p)}>
            <Phone aria-hidden="true" />
            <span className="hidden sm:inline">{p.phone.display}</span>
            <span className="sm:hidden">Call</span>
          </a>
        </Button>
      </div>
    </header>
  );
}

function Section({
  id,
  eyebrow,
  title,
  muted,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={muted ? "bg-muted/60" : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        {eyebrow && <p className="mb-2 text-sm font-semibold tracking-wide text-brand-ink uppercase">{eyebrow}</p>}
        <h2 id={`${id}-h`} className="font-display mb-8 text-3xl font-bold tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function ContactList({ p }: { p: Preview }) {
  return (
    <ul className="space-y-5 text-lg">
      <li className="flex items-start gap-3">
        <Phone className="mt-1 size-5 shrink-0 text-brand-ink" aria-hidden="true" />
        <div>
          <a href={telHref(p)} className="font-semibold underline-offset-4 hover:underline">
            {p.phone.display}
          </a>
          <p className="text-sm text-muted-foreground">{p.phone.canText ? "Call or text" : "Call"}</p>
        </div>
      </li>
      <li className="flex items-start gap-3">
        <Mail className="mt-1 size-5 shrink-0 text-brand-ink" aria-hidden="true" />
        {p.email ? (
          <a href={`mailto:${p.email}`} className="break-all underline-offset-4 hover:underline">
            {p.email}
          </a>
        ) : (
          <PlaceholderChip>Add your email</PlaceholderChip>
        )}
      </li>
      <li className="flex items-start gap-3">
        <Clock className="mt-1 size-5 shrink-0 text-brand-ink" aria-hidden="true" />
        {p.hours ? <span>{p.hours}</span> : <PlaceholderChip>Add your hours</PlaceholderChip>}
      </li>
      <li className="flex items-start gap-3">
        <MapPin className="mt-1 size-5 shrink-0 text-brand-ink" aria-hidden="true" />
        <span>{p.city}</span>
      </li>
    </ul>
  );
}

function SiteFooter({ p }: { p: Preview }) {
  return (
    <footer className="bg-zinc-950 text-zinc-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg font-extrabold text-white">{p.businessName}</p>
          <p className="mt-2 text-sm">
            {p.trade} in {p.city}
          </p>
          <a href={telHref(p)} className="mt-3 inline-block font-semibold text-white underline-offset-4 hover:underline">
            {p.phone.display}
          </a>
        </div>
        {p.services.length > 0 && (
          <FooterList title="Services" items={p.services.map((s) => s.title)} />
        )}
        {p.serviceArea.length > 0 && <FooterList title="Towns" items={p.serviceArea} />}
        <div>
          <p className="text-sm font-semibold text-white">Hours</p>
          <p className="mt-3 text-sm">{p.hours ?? "Call for hours"}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-sm">
        Site by{" "}
        <a href="https://www.quillonbuilds.com" className="font-semibold text-white underline-offset-4 hover:underline">
          Quillon Builds
        </a>
      </div>
    </footer>
  );
}

function FooterList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {items.slice(0, 8).map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function MobileBar({ p, quoteHref }: { p: Preview; quoteHref?: string }) {
  const cell = "flex flex-col items-center justify-center gap-0.5 rounded-lg py-2 text-xs font-semibold";
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        <a href={telHref(p)} className={`${cell} bg-brand text-brand-foreground`}>
          <Phone className="size-5" aria-hidden="true" />
          Call
        </a>
        {p.phone.canText && (
          <a href={smsHref(p)} className={`${cell} border`}>
            <MessageSquareText className="size-5" aria-hidden="true" />
            Text
          </a>
        )}
        {quoteHref && (
          <a href={quoteHref} className={`${cell} border`}>
            <Mail className="size-5" aria-hidden="true" />
            Quote
          </a>
        )}
      </div>
    </nav>
  );
}
