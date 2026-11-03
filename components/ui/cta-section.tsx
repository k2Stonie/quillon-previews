// Adapted from 21st.dev "CTA Section" by shadcndesign
// (npx shadcn@latest add "https://21st.dev/r/shadcndesign/cta-section-1").
// Changes: server component, content via props, link instead of button.
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type CtaProps = {
  tagline: string;
  heading: string;
  body: string;
  action: { label: string; href: string };
};

export function CtaSection({ tagline, heading, body, action }: CtaProps) {
  return (
    <section className="bg-zinc-950 py-16 md:py-20" aria-labelledby="cta-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm font-semibold tracking-wide text-[#ff6a1f] uppercase">{tagline}</p>
            <h2 id="cta-heading" className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
              {heading}
            </h2>
            <p className="text-lg/8 text-pretty text-zinc-300">{body}</p>
          </div>
          <Button asChild size="lg" className="bg-[#ff6a1f] text-zinc-950 hover:bg-[#ff8547]">
            <a href={action.href}>
              {action.label}
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
