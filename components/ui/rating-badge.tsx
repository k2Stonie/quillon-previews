import { cn } from "@/lib/utils";
import type { Preview } from "@/lib/schema";

/** Overall rating, copied from and linked to the public listing. Only rendered when config.rating exists. */
export function RatingBadge({ rating, className }: { rating: NonNullable<Preview["rating"]>; className?: string }) {
  return (
    <a
      href={rating.sourceUrl}
      target="_blank"
      rel="noopener nofollow"
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-900 shadow-sm ring-1 ring-black/5 hover:ring-black/20",
        className,
      )}
    >
      <span className="text-base leading-none font-extrabold">{rating.value.toFixed(1)}</span>
      <Stars value={rating.value} />
      <span className="font-medium text-zinc-600">
        {rating.count} {rating.source} {rating.count === 1 ? "review" : "reviews"}
      </span>
      <span className="sr-only">(opens {rating.source} in a new tab)</span>
    </a>
  );
}

export function Stars({ value, className }: { value: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className={cn("flex text-amber-500", className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={cn("size-4", i < full ? "fill-current" : "fill-zinc-300")} aria-hidden="true">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </span>
  );
}
