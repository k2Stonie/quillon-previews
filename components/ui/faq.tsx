// Structure from 21st.dev "Accordion" by boardui (https://21st.dev/@boardui/components/accordion):
// question rows with a +/× toggle. Built on native <details>, so it needs no JS.
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y rounded-xl border bg-background">
      {items.map((f, i) => (
        <details key={f.q} className="group px-5 [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold">
            {f.q}
            <span
              className="relative size-4 shrink-0 text-brand-ink before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-current motion-safe:transition-transform group-open:rotate-45"
              aria-hidden="true"
            />
          </summary>
          <p className="-mt-1 pb-5 text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
