// Adapted from 21st.dev "Hero-Section" by n38693842
// (npx shadcn@latest add "https://21st.dev/r/n38693842/hero-section-1").
// Changes: server component, photo-led full-bleed background, no framer-motion,
// no theme toggle, no fake avatars or "trusted by" stats. Motion is one small
// CSS rise (transform only, text is never hidden), off under reduced motion.
import Image from "next/image";
import { MapPin, MessageSquareText, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ImageRef } from "@/lib/schema";

type HeroProps = {
  eyebrow: string;
  title: string;
  subtitle: React.ReactNode;
  call: { label: string; href: string };
  text?: { label: string; href: string };
  quote: { label: string; href: string };
  badges?: React.ReactNode;
  image?: ImageRef;
  video?: { src: string; poster: ImageRef };
};

export function HeroSection({ eyebrow, title, subtitle, call, text, quote, badges, image, video }: HeroProps) {
  // With a clip, its poster is the backdrop (the LCP image); the video plays on
  // top for motion-safe visitors. Without one, the photo slowly drifts instead.
  const backdrop = video?.poster ?? image;
  return (
    <section className="relative isolate overflow-hidden bg-zinc-950 text-white">
      {backdrop ? (
        <>
          <Image
            src={backdrop.src}
            alt={backdrop.alt}
            fill
            priority
            sizes="100vw"
            className={`-z-20 object-cover ${video ? "" : "motion-safe:animate-drift"}`}
          />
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
              className="absolute inset-0 -z-20 size-full object-cover motion-reduce:hidden"
            />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950/90 via-zinc-950/70 to-zinc-950/30" aria-hidden="true" />
          {backdrop.credit && (
            <p className="absolute right-3 bottom-2 text-[11px] text-white/70">{backdrop.credit}</p>
          )}
        </>
      ) : (
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--brand)_0%,transparent_60%)] opacity-40"
          aria-hidden="true"
        />
      )}
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 md:pt-24 md:pb-28">
        <div className="motion-safe:animate-rise max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-sm font-medium ring-1 ring-white/20 backdrop-blur">
            <MapPin className="size-4 text-brand-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <div className="mt-5 max-w-xl text-lg text-zinc-200 md:text-xl">{subtitle}</div>
          {badges && <div className="mt-6 flex flex-wrap items-center gap-2">{badges}</div>}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="xl" className="shadow-lg shadow-black/30">
              <a href={call.href}>
                <Phone aria-hidden="true" />
                {call.label}
              </a>
            </Button>
            <Button asChild size="xl" variant="outline" className="border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20">
              <a href={quote.href}>{quote.label}</a>
            </Button>
          </div>
          {text && (
            <a href={text.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-200 underline-offset-4 hover:underline">
              <MessageSquareText className="size-4" aria-hidden="true" />
              {text.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
