import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getPreview, getPublishedPreviews } from "@/lib/previews";
import { claimHref } from "@/lib/claim";
import { readableOn } from "@/lib/color";
import type { Preview } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { CtaSection } from "@/components/ui/cta-section";
import { HeroSection } from "@/components/ui/hero-section";
import { PlaceholderChip } from "@/components/ui/placeholder-chip";
import { Testimonial } from "@/components/ui/testimonial";

/*
 * One static page per previews/<slug>.ts. Unknown slugs 404 (dynamicParams = false).
 *
 * CONTENT RULES: render only what is in the config. Missing info shows a
 * visible PlaceholderChip; never fill a gap with invented copy, stats,
 * years in business, licenses, or reviews.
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
  const quoteHref = p.email
    ? `mailto:${p.email}?subject=${encodeURIComponent(`Quote request for ${p.businessName}`)}`
    : `tel:${p.phone.tel}`;
  const theme = {
    "--brand": p.colors.primary,
    "--brand-accent": p.colors.accent,
    "--brand-foreground": readableOn(p.colors.primary),
  } as CSSProperties;
  const [heroPhoto, ...morePhotos] = p.photos;

  return (
    <div style={theme} className="pb-20 md:pb-0">
      <ClaimBanner businessName={p.businessName} href={claim} />

      <main>
        <HeroSection
          eyebrow={`${p.trade} · ${p.city}`}
          title={p.businessName}
          subtitle={
            <p>
              {p.trade} in {p.city}
              {p.serviceArea.length > 0 && <> and nearby: {p.serviceArea.slice(0, 4).join(", ")}</>}.
            </p>
          }
          phone={p.phone}
          secondary={{ label: "Get a quote", href: quoteHref }}
          logo={p.logoUrl ? { src: p.logoUrl, alt: `${p.businessName} logo` } : undefined}
          image={heroPhoto}
        />

        <Section id="services" title="Services">
          {p.services.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {p.services.map((s) => (
                <li key={s.title} className="rounded-xl border bg-background p-5 shadow-sm">
                  <span className="mb-3 block h-1 w-8 rounded-full bg-brand-accent" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">{s.title}</h3>
                  {s.description && <p className="mt-1.5 text-muted-foreground">{s.description}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <PlaceholderChip>Add your services</PlaceholderChip>
          )}
        </Section>

        {morePhotos.length > 0 || !heroPhoto ? (
          <Section id="work" title="Recent work" muted>
            {morePhotos.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {morePhotos.map((ph) => (
                  <li key={ph.src} className="relative aspect-[4/3] overflow-hidden rounded-xl border">
                    <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            ) : (
              <PlaceholderChip>Add photos of your work</PlaceholderChip>
            )}
          </Section>
        ) : null}

        <Section id="area" title="Service area">
          <p className="mb-4 flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4 text-brand" aria-hidden="true" />
            Based in {p.city}
          </p>
          {p.serviceArea.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {p.serviceArea.map((a) => (
                <li key={a} className="rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium">
                  {a}
                </li>
              ))}
            </ul>
          ) : (
            <PlaceholderChip>Add the areas you serve</PlaceholderChip>
          )}
        </Section>

        <Section id="about" title={`About ${p.businessName}`} muted>
          <div className="max-w-3xl space-y-5">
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
          </div>
        </Section>

        {/* Reviews render ONLY when real, sourced reviews exist in the config. */}
        {p.reviews.length > 0 && (
          <Section id="reviews" title="What customers say">
            <ul className="grid gap-5 md:grid-cols-2">
              {p.reviews.map((r) => (
                <li key={r.sourceUrl + r.author}>
                  <Testimonial review={r} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Contact p={p} quoteHref={quoteHref} />

        <CtaSection
          tagline="Preview by Quillon Builds"
          heading={`Want this site for ${p.businessName}?`}
          body="We built this preview from your public info. Claim it and we'll fill in the details with you and put it live."
          action={{ label: "Claim this site", href: claim }}
        />
      </main>

      <footer className="border-t bg-background py-8 text-center text-sm text-muted-foreground">
        Site by{" "}
        <a href="https://www.quillonbuilds.com" className="font-semibold text-foreground underline-offset-4 hover:underline">
          Quillon Builds
        </a>
      </footer>

      <MobileCallBar phone={p.phone} />
    </div>
  );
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

function Section({
  id,
  title,
  muted,
  children,
}: {
  id: string;
  title: string;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={muted ? "bg-muted/60" : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <h2 id={`${id}-h`} className="font-display mb-8 text-3xl font-bold tracking-tight md:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Contact({ p, quoteHref }: { p: Preview; quoteHref: string }) {
  return (
    <Section id="contact" title="Contact">
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <ul className="space-y-4 text-lg">
          <li className="flex items-center gap-3">
            <Phone className="size-5 text-brand" aria-hidden="true" />
            <a href={`tel:${p.phone.tel}`} className="font-semibold underline-offset-4 hover:underline">
              {p.phone.display}
            </a>
          </li>
          <li className="flex items-center gap-3">
            <Mail className="size-5 text-brand" aria-hidden="true" />
            {p.email ? (
              <a href={`mailto:${p.email}`} className="underline-offset-4 hover:underline">
                {p.email}
              </a>
            ) : (
              <PlaceholderChip>Add your email</PlaceholderChip>
            )}
          </li>
          <li className="flex items-center gap-3">
            <Clock className="size-5 text-brand" aria-hidden="true" />
            {p.hours ? <span>{p.hours}</span> : <PlaceholderChip>Add your hours</PlaceholderChip>}
          </li>
        </ul>
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
          <Button asChild size="xl">
            <a href={quoteHref}>Get a quote</a>
          </Button>
          <Button asChild size="xl" variant="outline">
            <a href={`tel:${p.phone.tel}`}>
              <Phone aria-hidden="true" />
              Call now
            </a>
          </Button>
        </div>
      </div>
    </Section>
  );
}

function MobileCallBar({ phone }: { phone: Preview["phone"] }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <Button asChild size="lg" className="w-full">
        <a href={`tel:${phone.tel}`}>
          <Phone aria-hidden="true" />
          Call {phone.display}
        </a>
      </Button>
    </div>
  );
}
