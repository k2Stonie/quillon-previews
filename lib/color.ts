/** Picks black or white text for a background hex, by WCAG relative luminance. */
export function readableOn(hex: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Contrast vs white = 1.05/(lum+0.05); vs near-black (#0b0f17) ≈ (lum+0.05)/0.056
  return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.056 ? "#ffffff" : "#0b0f17";
}
