// Adapted from 21st.dev "Hero-Section" by n38693842
// (npx shadcn@latest add "https://21st.dev/r/n38693842/hero-section-1").
// Changes: server component, full-bleed cinematic photo slideshow (or a real
// clip), no framer-motion, no fake avatars or "trusted by" stats. All motion is
// CSS, motion-safe only; text is never hidden or faded.
import Image from "next/image";
import { Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ImageRef } from "@/lib/schema";

type HeroProps = {
  eyebrow: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  bullets?: string[];
  call: { label: string; href: string };
  quote: { label: string; href: string };
  extra?: React.ReactNode;
  badges?: React.ReactNode;
  /** 1–4 photos. The first is the LCP image and the reduced-motion still. */
  slides: ImageRef[];
  video?: { src: string; poster: ImageRef };
};

const SLOT_SECONDS = 6;

export function HeroSection({ eyebrow, title, subtitle, bullets, call, quote, extra, badges, slides, video }: HeroProps) {
  const first = video?.poster ?? slides[0];
  // Always 4 layers for the 24s loop; repeat photos when there are fewer.
  const layers = !video && slides.length > 1 ? [0, 1, 2, 3].map((i) => slides[i % slides.length]) : [];
  const ai = "AI illustration";
  const hasAi = layers.some((l) => l.credit === ai);
  const credit = first?.credit
    ? `${first.credit}${layers.length > 1 ? " and others" : ""}${hasAi && first.credit !== ai ? ", including AI illustrations" : ""}`
    : hasAi
      ? "Includes AI illustrations"
      : undefined;

  return (
    <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-black text-white md:min-h-[92svh]">
      {first ? (
        <div className="absolute inset-0 -z-20" aria-hidden={layers.length > 0 ? undefined : true}>
          <Image
            src={first.src}
            alt={first.alt}
            fill
            priority
            sizes="100vw"
            className={`object-cover ${video || layers.length ? "" : "motion-safe:animate-drift"} ${layers.length ? "motion-safe:animate-slide" : ""}`}
            style={layers.length ? { animationDelay: "-1s" } : undefined}
          />
          {layers.slice(1).map((img, i) => (
            <Image
              key={i}
              src={img.src}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority="low"
              className="object-cover opacity-0 motion-safe:animate-slide motion-reduce:hidden"
              style={{ animationDelay: `${(i + 1) * SLOT_SECONDS - 1}s` }}
            />
          ))}
          {video && (
            <video
              src={video.src}
              poster={video.poster.src}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="absolute inset-0 size-full object-cover motion-reduce:hidden"
            />
          )}
        </div>
      ) : (
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top_right,var(--brand)_0%,transparent_65%)] opacity-50" aria-hidden="true" />
      )}
      {/* Legibility: dark from the bottom-left where the text sits. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.92)_0%,rgb(0_0_0/0.55)_45%,rgb(0_0_0/0.15)_75%),linear-gradient(to_right,rgb(0_0_0/0.55),transparent_70%)]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-28 pb-12 sm:px-6 md:pb-20">
        <div className="motion-safe:animate-rise max-w-3xl">
          <div className="mb-5 flex flex-wrap items-center gap-2 text-sm font-medium text-white/85">{eyebrow}</div>
          <h1 className="font-display text-[2.6rem] leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl md:text-7xl">
            {title}
          </h1>
          {subtitle && <div className="mt-5 max-w-xl text-lg text-white/80 md:text-xl">{subtitle}</div>}
          {bullets && bullets.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
              {bullets.map((b) => (
                <li key={b} className="flex items-center gap-1.5">
                  <Check className="size-4 text-brand-accent-ink" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="xl" className="rounded-full px-8 shadow-xl shadow-black/40">
              <a href={quote.href}>{quote.label}</a>
            </Button>
            <Button asChild size="xl" variant="outline" className="rounded-full border-white/25 bg-white/10 px-8 text-white backdrop-blur hover:bg-white/20">
              <a href={call.href}>
                <Phone aria-hidden="true" />
                {call.label}
              </a>
            </Button>
          </div>
          {extra}
          {badges && <div className="mt-7 flex flex-wrap items-center gap-2">{badges}</div>}
        </div>
      </div>
      {credit && <p className="absolute right-3 bottom-2 text-[11px] text-white/60">{credit}</p>}
    </section>
  );
}
