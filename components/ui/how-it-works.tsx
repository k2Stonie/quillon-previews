// Adapted from 21st.dev "How It Works Steps" by ln-dev7
// (npx shadcn@latest add "https://21st.dev/r/ln-dev7/how-it-works-09").
// Changes: steps via props, 4 columns, brand-colored numbers, CTA via props.
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Step = { title: string; description?: string };

export function HowItWorks({ steps, action }: { steps: Step[]; action?: { label: string; href: string } }) {
  return (
    <div>
      <ol className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="absolute inset-x-[12%] top-6 hidden h-px bg-border lg:block" aria-hidden="true" />
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex flex-col items-center gap-4 text-center">
            <span className="relative z-10 flex size-12 items-center justify-center rounded-full border-2 border-brand-ink bg-background text-sm font-bold text-brand-ink tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-1.5">
              <h3 className="font-display text-lg font-bold tracking-tight">{step.title}</h3>
              {step.description && <p className="text-muted-foreground">{step.description}</p>}
            </div>
          </li>
        ))}
      </ol>
      {action && (
        <div className="mt-12 flex justify-center">
          <Button asChild size="lg" className="rounded-full px-8">
            <a href={action.href}>
              {action.label}
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
