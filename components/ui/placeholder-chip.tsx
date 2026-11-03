import { cn } from "@/lib/utils";

/**
 * Visible stand-in for info we don't have yet. Never hide a missing field
 * and never make one up: render this instead, e.g. "[Add your license #]".
 */
export function PlaceholderChip({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-dashed border-amber-500 bg-amber-50 px-2 py-0.5 font-mono text-xs font-medium text-amber-900",
        className,
      )}
    >
      [{children}]
    </span>
  );
}
