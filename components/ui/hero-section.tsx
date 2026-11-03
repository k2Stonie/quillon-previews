// Adapted from 21st.dev "Hero-Section" by n38693842
// (npx shadcn@latest add "https://21st.dev/r/n38693842/hero-section-1").
// Changes: server component, no framer-motion, no theme toggle, no fake avatars
// or "trusted by" stats. Motion is a small CSS rise (transform only, text is
// never hidden) and is switched off under prefers-reduced-motion.
import Image from "next/image";
import { MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

type HeroProps = {
  eyebrow: string;
  title: string;
  subtitle: React.ReactNode;
  phone: { display: string; tel: string };
  secondary?: { label: string; href: string };
  logo?: { src: string; alt: string };
  image?: { src: string; alt: string };
};

export function HeroSection({ eyebrow, title, subtitle, phone, secondary, logo, image }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand/10 to-background">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:pt-16 md:pb-20">
        <div className="motion-safe:animate-rise flex flex-col items-start">
          {logo && (
            <Image
              src={logo.src}
              alt={logo.alt}
              width={180}
              height={60}
              className="mb-6 h-12 w-auto object-contain"
              priority
            />
          )}
          <p className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-background/70 px-3.5 py-1 text-sm font-medium text-foreground/80">
            <MapPin className="size-4 text-brand" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <div className="mt-5 max-w-xl text-lg text-muted-foreground">{subtitle}</div>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="xl" className="shadow-lg shadow-brand/25 motion-safe:hover:-translate-y-0.5 motion-safe:transition">
              <a href={`tel:${phone.tel}`}>
                <Phone aria-hidden="true" />
                Call {phone.display}
              </a>
            </Button>
            {secondary && (
              <Button asChild size="xl" variant="outline">
                <a href={secondary.href}>{secondary.label}</a>
              </Button>
            )}
          </div>
        </div>
        {image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border shadow-xl">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        )}
      </div>
    </section>
  );
}
