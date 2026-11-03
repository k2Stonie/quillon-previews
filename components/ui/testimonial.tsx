// Adapted from 21st.dev "Testimonial 2" by ncdai
// (npx shadcn@latest add "https://21st.dev/r/ncdai/testimonial-2").
// Changes: shows the review source + link (required), optional real star rating.
import { cn } from "@/lib/utils";
import type { Review } from "@/lib/schema";

export function Testimonial({ review, className }: { review: Review; className?: string }) {
  return (
    <figure className={cn("relative flex h-full flex-col gap-5 rounded-xl border bg-background p-6 pl-8", className)}>
      {review.rating !== undefined && <Stars rating={review.rating} source={review.source} />}
      <blockquote className="relative font-serif text-lg leading-relaxed text-foreground">
        <span className="absolute -left-3 text-muted-foreground select-none" aria-hidden="true">
          “
        </span>
        <p className="inline text-pretty">{review.quote}</p>
        <span className="absolute translate-x-0.5 text-muted-foreground select-none" aria-hidden="true">
          ”
        </span>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <div className="h-px grow bg-border" />
        <div className="text-right text-sm leading-tight">
          <span className="block font-semibold">{review.author}</span>
          <a
            href={review.sourceUrl}
            target="_blank"
            rel="noopener nofollow"
            className="text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Review on {review.source}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </figcaption>
    </figure>
  );
}

function Stars({ rating, source }: { rating: number; source: string }) {
  const full = Math.round(rating);
  return (
    <p role="img" className="flex items-center gap-0.5 text-brand-accent" aria-label={`${rating} out of 5 stars on ${source}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={cn("size-4", i < full ? "fill-current" : "fill-muted")} aria-hidden="true">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </p>
  );
}
