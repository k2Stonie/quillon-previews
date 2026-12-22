import type { Preview } from "./schema";

export const telHref = (p: Preview) => `tel:${p.phone.tel}`;
export const smsHref = (p: Preview, body?: string) =>
  `sms:${p.phone.tel}${body ? `?body=${encodeURIComponent(body)}` : ""}`;
export const mailHref = (p: Preview, subject: string, body?: string) =>
  `mailto:${p.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
