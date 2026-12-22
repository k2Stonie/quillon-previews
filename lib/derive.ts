import type { Preview } from "./schema";

/*
 * Copy derived ONLY from fields in the config. Nothing here states a fact the
 * config doesn't already contain: no "free estimates", "licensed", "24/7",
 * "same-day", years in business or counts unless they come from config data.
 */

export type Point = { title: string; description?: string };

const firstTown = (city: string) => city.split(",")[0].trim();

/** Who to address in headings: "Nick" if given, else the business name. */
export function who(p: Preview): string {
  return p.ownerFirstName ?? p.businessName;
}

export function highlights(p: Preview): Point[] {
  if (p.highlights.length > 0) return p.highlights;
  const out: Point[] = [];
  if (p.rating) {
    out.push({
      title: `Rated ${p.rating.value.toFixed(1)} on ${p.rating.source}`,
      description: `From ${p.rating.count} ${p.rating.count === 1 ? "review" : "reviews"} on ${p.rating.source}.`,
    });
  }
  if (p.serviceArea.length > 0) {
    out.push({
      title: `Local to ${firstTown(p.city)}`,
      description: `Serving ${listJoin(p.serviceArea.slice(0, 5))}${p.serviceArea.length > 5 ? " and more" : ""}.`,
    });
  }
  if (p.hours) out.push({ title: "Hours", description: p.hours });
  if (p.phone.canText) {
    out.push({ title: "Call or text", description: `Text ${p.phone.display} with photos of the job.` });
  }
  return out;
}

export function steps(p: Preview): Point[] {
  if (p.steps.length > 0) return p.steps;
  const reach = p.phone.canText ? "Call, text or send the form" : p.email ? "Call or send the form" : "Give us a call";
  return [
    { title: reach, description: "Say what you need done and which town the job is in." },
    { title: "Get your quote", description: `${who(p)} goes over the job and the price with you.` },
    { title: "Pick a time", description: "Choose a day that works for you." },
    { title: "Job done", description: "And you know who to call next time." },
  ];
}

export function faq(p: Preview): { q: string; a: string }[] {
  const out = [...p.faq];
  const has = (q: string) => out.some((f) => f.q.toLowerCase() === q.toLowerCase());
  const add = (q: string, a: string | undefined) => {
    if (a && !has(q)) out.push({ q, a });
  };
  add(
    "What services do you offer?",
    p.services.length > 0 ? `${listJoin(p.services.map((s) => s.title))}.` : undefined,
  );
  add(
    "What areas do you serve?",
    p.serviceArea.length > 0 ? `We're based in ${p.city} and serve ${listJoin(p.serviceArea)}.` : undefined,
  );
  add("What are your hours?", p.hours);
  const ways = [`call ${p.phone.display}`];
  if (p.phone.canText) ways.push("text that same number");
  if (p.email) ways.push(`email ${p.email}`);
  if (p.phone.canText || p.email) ways.push("use the quote form on this page");
  add("How do I get a quote?", `${capitalize(listJoin(ways, "or"))}.`);
  return out;
}

export function listJoin(items: string[], word = "and"): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} ${word} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, ${word} ${items[items.length - 1]}`;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
