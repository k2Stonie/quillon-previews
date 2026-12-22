// Adapted from 21st.dev "Testimonial 2" by ncdai
// (npx shadcn@latest add "https://21st.dev/r/ncdai/testimonial-2").
// Changes: card layout with initials, source + link (required), stars only
// when the review has a real rating, long reviews clamped with a link to read
// the rest at the source.
import { cn } from "@/lib/utils";
import type { Review } from "@/lib/schema";
import { Stars } from "@/components/ui/rating-badge";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function Testimonial({ review, className }: { review: Review; className?: string }) {
  const long = review.quote.length > 260;
  return (
    <figure className={cn("flex h-full flex-col gap-4 rounded-2xl border bg-muted p-6", className)}>
      {review.rating !== undefined && <Stars value={review.rating} />}
      <blockquote className={cn("text-[15px] leading-relaxed text-foreground/90", long && "line-clamp-6")}>
        <p className="text-pretty">“{review.quote}”</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-brand-foreground" aria-hidden="true">
          {initials(review.author)}
        </span>
        <div className="min-w-0 text-sm leading-tight">
          <span className="block truncate font-semibold">{review.author}</span>
          <a href={review.sourceUrl} target="_blank" rel="noopener nofollow" className="text-muted-foreground underline-offset-2 hover:underline">
            {long ? `Read the full review on ${review.source}` : `${review.source} review`}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </figcaption>
    </figure>
  );
}
