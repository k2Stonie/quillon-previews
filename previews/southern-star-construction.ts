import type { PreviewConfig } from "@/lib/schema";

/*
 * Southern Star Construction (Keller, TX). Demo preview built from its live
 * site, sscllc.net, and that site's source (k2Stonie/southern-star-construction-site):
 * business facts in build.py BIZ (confirmed by the owner, Dale Couch, via Brennon,
 * 2026-10-11), reviews word for word from data/reviews.json (Google), photos from
 * images/ (stock photos from Pexels, credited as stock, same as on sscllc.net).
 * The real site is not changed by this preview.
 */
const stock = (file: string, alt: string, by: string) => ({
  src: `/previews/southern-star-construction/${file}.webp`,
  alt,
  credit: `Stock photo: ${by} (Pexels)`,
  stock: true,
});
const GOOGLE = "https://g.page/r/CR1Z_7hj7ylKEAE";

const config = {
  slug: "southern-star-construction",
  businessName: "Southern Star Construction",
  trade: "Remodeling",
  headline: "Remodeling done right by a family business in Keller.",
  tagline: "No job too small: one room, one floor, one bathroom.",
  headings: {
    services: "One room or the whole house.",
    reviews: "What customers say.",
    why: "Meet Dale and Garrett.",
    quote: "Tell Dale about your project.",
  },
  aboutSignature: "Dale Couch, owner",
  // Flooring is what the most reviews mention (Cristopher Vint, Ricky Conner).
  // Points are the flooring types listed on sscllc.net.
  feature: {
    service: "Flooring Installation",
    title: "Floors installed flat, tight and square.",
    body: "Hardwood, engineered, laminate, carpet, luxury vinyl plank and tile, for homes and for offices and shops.",
    points: ["Hardwood and engineered", "Laminate and carpet", "Luxury vinyl plank", "Porcelain and ceramic tile"],
    reviewAuthors: ["Cristopher Vint", "Ricky Conner"],
  },
  ownerFirstName: "Dale",
  // (888) 450-3373 can't take texts (build.py sms_number), so no Text buttons.
  phone: { display: "(888) 450-3373", tel: "+18884503373", canText: false },
  email: "socials@sscllc.net",
  city: "Keller, TX",
  serviceArea: [
    "Keller", "Fort Worth", "Southlake", "Grapevine", "Colleyville", "Roanoke", "Trophy Club", "Westlake", "Haslet",
    "North Richland Hills", "Hurst", "Euless", "Bedford", "Arlington", "Mansfield", "Grand Prairie", "Irving", "Coppell",
    "Flower Mound", "Lewisville", "Carrollton", "Denton", "Dallas", "Richardson", "Plano", "Allen", "Frisco", "McKinney",
  ],
  // 5.0 on the Google Business profile; 10 reviews in data/reviews.json (one is a rating with no text).
  rating: { value: 5, count: 10, source: "Google", sourceUrl: GOOGLE },
  services: [
    { title: "Kitchen Remodeling", description: "Cabinets, countertops, backsplash and lighting, built around how you cook.", image: stock("kitchen-1", "White shaker cabinets, stainless appliances and wood-look flooring", "Curtis Adams") },
    { title: "Bathroom Remodeling", description: "Vanities, fixtures, tub-to-shower conversions and tile, built for daily use.", image: stock("bathroom-1", "Navy double vanity with freestanding soaking tub and brass fixtures", "Curtis Adams") },
    { title: "Custom Showers", description: "Walk-in showers, frameless glass, benches and niches, properly waterproofed.", image: stock("shower-1", "Frameless glass walk-in shower with marble-look tile and pebble floor", "Curtis Adams") },
    { title: "Flooring Installation", description: "Hardwood, engineered, laminate and carpet, installed flat, tight and square.", image: stock("hardwood-1", "Living room with warm hardwood floors and painted built-ins", "Curtis Adams") },
    { title: "Luxury Vinyl Plank", description: "Waterproof vinyl plank that looks like wood and stands up to kids and pets.", image: stock("lvp-1", "Open hallway and living area with light wood-look plank flooring", "Curtis Adams") },
    { title: "Tile Installation", description: "Porcelain, ceramic and large-format tile for floors, backsplashes and showers.", image: stock("tile-1", "Large-format floor tile set with a leveling system and spacers", "Vladimir Srajber") },
    { title: "Interior Renovations", description: "Moving walls, new drywall, trim and doors when a room needs more than finishes.", image: stock("renovation-1", "Bathroom renovation in progress with new drywall being finished", "DΛVΞ GΛRCIΛ") },
    { title: "Water Damage Repair", description: "Flooded or leaking? We tear out the damage and rebuild floors, walls and baths.", image: stock("water-damage-1", "Wall section rebuilt with moisture-resistant board and patched seams", "Tima Miroshnichenko") },
    { title: "Commercial Flooring", description: "Tile, vinyl and LVP for offices and shops, scheduled around your business hours.", image: stock("commercial-1", "Office corridor with patterned commercial carpet tile", "Mike van Schoonderwalt") },
    { title: "Painting", description: "Interior and exterior, cabinets and trim, with clean lines and proper prep.", image: stock("painting-1", "Painter rolling a fresh coat on an interior wall", "Antoni Shkraba") },
  ],
  // Owner-confirmed facts from build.py BIZ.
  highlights: [
    { title: "Rated 5.0 on Google", description: "From 10 reviews on Google." },
    { title: "20+ years of experience", description: "Remodeling homes and businesses across Dallas-Fort Worth." },
    { title: "1-year labor warranty", description: "Materials purchased through the manufacturer are covered by the manufacturer's warranty." },
    { title: "Fully insured" },
    { title: "Free written estimate", description: "We come to your home, look at the space, and give you a written estimate. No obligation." },
    { title: "We respond the same day" },
  ],
  // sscllc.net PROCESS, word for word.
  steps: [
    { title: "Free consultation", description: "We come to your home, look at the space, and give you a written estimate. No obligation." },
    { title: "Planning", description: "We settle materials, layout and schedule, so you know what happens and when." },
    { title: "The work", description: "Our crew does the job, keeps the house clean, and keeps you updated." },
    { title: "Final walkthrough", description: "We walk every room with you and fix anything that isn't right." },
  ],
  faq: [
    { q: "Are estimates free?", a: "Yes. We come to your home, look at the space, and give you a written estimate. No obligation." },
    { q: "Is your work under warranty?", a: "1-year labor warranty. Materials purchased through the manufacturer are covered by the manufacturer's warranty." },
    { q: "Do you take small jobs?", a: "No job too small: one room, one floor, one bathroom." },
  ],
  map: { lat: 32.9346, lng: -97.2292, radiusMiles: 25 },
  // Owner's promise from sscllc.net (Home and About), word for word.
  about:
    "We're a family-owned business here in Keller, and we treat every home like our own. You're not a job number. You're a neighbor, and our name is on every project we finish.",
  aboutPhoto: {
    src: "/previews/southern-star-construction/dale-garrett.webp",
    alt: "Dale Couch and Garrett Whitcomb of Southern Star Construction in front of a flag with the company logo",
  },
  hours: "Mon–Fri: 8:00 AM – 5:00 PM",
  // Copper CTA and teal accent from sscllc.net's site.css.
  colors: { primary: "#A0501E", accent: "#0B5F58" },
  logoUrl: "/previews/southern-star-construction/logo.webp",
  photos: [
    stock("hero", "Open kitchen with marble-look island, gray cabinetry and brass pendant lights", "Curtis Adams"),
    stock("kitchen-2", "Warm wood cabinetry with stone-look tile backsplash and gas cooktop", "Curtis Adams"),
    stock("bathroom-2", "Bright primary bath with gray double vanity and soaking tub", "Curtis Adams"),
  ],
  // Real Google reviews, word for word (typos as posted).
  reviews: [
    { author: "Walter Cappelli", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "My house flooded back in the middle of February.  Dale was my contractor. Dale and all of his subs did a great job. Everyone was always on time and my project moved along at a really good pace. Dale was easy to work with. He was understanding, courteous and accommodating.  It made my experience very good. I had a lot of stress with many things going on in my life. Dale and his team made the process a lot less stressful and everyone did a great job! I would recommend Dale and his team to anyone needing remodeling or restoration work." },
    { author: "Cristopher Vint", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "They are fully honest, accurate, and explain everything in full detail. Their communication, transparency, and knowledge is second to none. I recommend working with Garrett for any flooring needs." },
    { author: "Sam Strickland", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "Garrett and his team at Souther Star Construction are a fantastic resource for us. They are always quick to respond, fair on prices, and proffesional while on-site. Highly recommend for all your construction and contracting needs!" },
    { author: "Brett Waters", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "We truly enjoy working with Southern Star Construction. They are a great company that genuinely cares about their customers and takes the time to find the best products to fit each client's needs. Their commitment to quality, honesty, and customer satisfaction really sets them apart. It's always a pleasure partnering with a team that values excellence and puts their clients first." },
    { author: "Ricky Conner", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "We had tile installed in our bathrooms and vinyl put down in two conference rooms. They did an amazing job. Would recommend them for any flooring job." },
    { author: "Andrew Bocanegra", source: "Google", sourceUrl: GOOGLE, rating: 5, quote: "Love doing business with them. Garrett is the best." },
  ],
} satisfies PreviewConfig;

export default config;
