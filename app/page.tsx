import type { Metadata } from "next";

// Bare, unlisted root. Previews are only reachable by their exact link.
export const metadata: Metadata = { title: "Private" };

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <p className="text-sm text-muted-foreground">Nothing to see here.</p>
    </main>
  );
}
