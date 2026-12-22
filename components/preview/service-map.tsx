import type { Preview } from "@/lib/schema";

/** OpenStreetMap embed (no API key). Lazy-loaded so it never affects first paint. */
export function ServiceMap({ map, label }: { map: NonNullable<Preview["map"]>; label: string }) {
  const dLat = map.radiusMiles / 69;
  const dLng = map.radiusMiles / (69 * Math.cos((map.lat * Math.PI) / 180));
  const bbox = [map.lng - dLng, map.lat - dLat, map.lng + dLng, map.lat + dLat].map((n) => n.toFixed(4)).join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${map.lat},${map.lng}`;
  const link = `https://www.openstreetmap.org/?mlat=${map.lat}&mlon=${map.lng}#map=11/${map.lat}/${map.lng}`;
  return (
    <figure className="overflow-hidden rounded-2xl border bg-muted">
      <iframe title={`Map of the area around ${label}`} src={src} loading="lazy" className="block aspect-[4/3] w-full border-0" />
      <figcaption className="flex justify-between gap-2 px-4 py-2 text-xs text-muted-foreground">
        <span>© OpenStreetMap contributors</span>
        <a href={link} target="_blank" rel="noopener" className="underline underline-offset-2">
          Open larger map
        </a>
      </figcaption>
    </figure>
  );
}
