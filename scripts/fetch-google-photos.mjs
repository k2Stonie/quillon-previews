// Usage:
//   GOOGLE_PLACES_API_KEY=... npm run photos -- <slug> "<business name, city>" [--max 8]
//
// Looks the business up with the Google Places API (New), downloads its
// listing photos to public/previews/<slug>/, saves the listing facts and
// photo credits to public/previews/<slug>/google.json, and prints a config
// snippet to paste into previews/<slug>.ts.
//
// Rules: Google requires showing each photo's author credit, which the
// snippet includes (rendered on the page). Photos by customers rather than
// the business are flagged: prefer the owner's own photos, and swap in their
// originals once they claim the site.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const [slug, query, ...rest] = process.argv.slice(2);
const max = Number(rest[rest.indexOf("--max") + 1]) || 8;
const key = process.env.GOOGLE_PLACES_API_KEY;

if (!slug || !query || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run photos -- <slug> "<business name, city>" [--max 8]');
  process.exit(1);
}
if (!key) {
  console.error("Set GOOGLE_PLACES_API_KEY (Google Cloud → APIs → Places API (New)). See README.");
  process.exit(1);
}

const fields = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.regularOpeningHours.weekdayDescriptions",
  "places.photos",
].join(",");

const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": fields },
  body: JSON.stringify({ textQuery: query, pageSize: 3 }),
});
if (!res.ok) {
  console.error(`Places search failed (${res.status}): ${await res.text()}`);
  process.exit(1);
}
const { places = [] } = await res.json();
if (places.length === 0) {
  console.error(`No Google listing found for "${query}". Try adding the city or street.`);
  process.exit(1);
}
const place = places[0];
const name = place.displayName?.text ?? query;
console.log(`Found: ${name}, ${place.formattedAddress}`);
if (places.length > 1) {
  console.log(`  (also matched: ${places.slice(1).map((p) => p.displayName?.text).join("; ")}). Check it's the right one.`);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "previews", slug);
mkdirSync(dir, { recursive: true });

const photos = [];
for (const [i, photo] of (place.photos ?? []).slice(0, max).entries()) {
  const url = `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=1600&key=${key}`;
  const img = await fetch(url);
  if (!img.ok) {
    console.warn(`  photo ${i + 1}: download failed (${img.status}), skipped`);
    continue;
  }
  const file = `google-${i + 1}.jpg`;
  writeFileSync(join(dir, file), Buffer.from(await img.arrayBuffer()));
  const authors = (photo.authorAttributions ?? []).map((a) => a.displayName).filter(Boolean);
  const byBusiness = authors.length === 0 || authors.some((a) => a.toLowerCase() === name.toLowerCase());
  photos.push({ file, width: photo.widthPx, height: photo.heightPx, authors, byBusiness });
  console.log(`  saved ${file} (${photo.widthPx}×${photo.heightPx}) by ${authors.join(", ") || "unknown"}${byBusiness ? "" : "  ← customer photo"}`);
}

writeFileSync(
  join(dir, "google.json"),
  JSON.stringify({ fetchedAt: new Date().toISOString(), query, place: { ...place, photos: undefined }, photos }, null, 2),
);

const ownFirst = [...photos].sort((a, b) => Number(b.byBusiness) - Number(a.byBusiness));
const img = (p) =>
  `    { src: "/previews/${slug}/${p.file}", alt: "TODO describe this photo", credit: ${JSON.stringify(
    `Photo: ${p.authors.join(", ") || name} via Google`,
  )} },${p.byBusiness ? "" : " // customer photo: ask before keeping"}`;

const snippet = [
  `  // From Google (${new Date().toISOString().slice(0, 10)}). Check each value against the listing.`,
  place.rating && place.userRatingCount
    ? `  rating: { value: ${place.rating}, count: ${place.userRatingCount}, source: "Google", sourceUrl: ${JSON.stringify(place.googleMapsUri)} },`
    : "  // no Google rating on this listing",
  place.location ? `  map: { lat: ${place.location.latitude.toFixed(4)}, lng: ${place.location.longitude.toFixed(4)}, radiusMiles: 15 },` : "",
  place.regularOpeningHours?.weekdayDescriptions
    ? `  // hours on Google: ${place.regularOpeningHours.weekdayDescriptions.join(" | ")}`
    : "",
  place.nationalPhoneNumber ? `  // phone on Google: ${place.nationalPhoneNumber} (${place.internationalPhoneNumber})` : "",
  place.websiteUri ? `  // website: ${place.websiteUri}` : "",
  "  photos: [",
  ...ownFirst.map(img),
  "  ],",
]
  .filter(Boolean)
  .join("\n");

console.log(`\nPaste into previews/${slug}.ts (first photo = hero):\n\n${snippet}\n`);
console.log("Tip: give service cards their own photo with `image: { src, alt, credit }`.");
