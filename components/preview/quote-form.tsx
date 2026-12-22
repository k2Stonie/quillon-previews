"use client";

// The only client component. A preview has no backend, so the form builds a
// pre-filled text message (or email) on the visitor's phone. Nothing is sent
// or stored by this site.
import { useState } from "react";
import { MessageSquareText, Mail } from "lucide-react";

type Props = {
  to: string;
  tel: string;
  canText: boolean;
  email?: string;
  businessName: string;
  services: string[];
  towns: string[];
};

const field =
  "mt-1.5 block w-full rounded-lg border border-input bg-background px-3.5 py-3 text-base outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand/30";

export function QuoteForm({ to, tel, canText, email, businessName, services, towns }: Props) {
  const [via, setVia] = useState<"sms" | "email">(canText ? "sms" : "email");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const lines = [
      `Hi ${to}, I'd like a quote.`,
      `Name: ${d.get("name")}`,
      `Phone: ${d.get("phone")}`,
      d.get("service") && `Service: ${d.get("service")}`,
      d.get("town") && `Town: ${d.get("town")}`,
      d.get("details") && `Details: ${d.get("details")}`,
    ].filter(Boolean);
    const body = encodeURIComponent(lines.join("\n"));
    window.location.href =
      via === "sms"
        ? `sms:${tel}?body=${body}`
        : `mailto:${email}?subject=${encodeURIComponent(`Quote request for ${businessName}`)}&body=${body}`;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border bg-background p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <label className="text-sm font-semibold">
        Your name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="text-sm font-semibold">
        Your phone
        <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={field} />
      </label>
      {services.length > 0 && (
        <label className="text-sm font-semibold">
          What do you need?
          <select name="service" className={field} defaultValue="">
            <option value="">Choose one</option>
            {services.map((s) => (
              <option key={s}>{s}</option>
            ))}
            <option>Something else</option>
          </select>
        </label>
      )}
      {towns.length > 0 && (
        <label className="text-sm font-semibold">
          Where is the job?
          <select name="town" className={field} defaultValue="">
            <option value="">Choose a town</option>
            {towns.map((t) => (
              <option key={t}>{t}</option>
            ))}
            <option>Somewhere else</option>
          </select>
        </label>
      )}
      <label className="text-sm font-semibold sm:col-span-2">
        Tell us about the job
        <textarea name="details" rows={4} className={field} />
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        {canText && (
          <button
            type="submit"
            onClick={() => setVia("sms")}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-base font-semibold text-brand-foreground hover:bg-brand/90"
          >
            <MessageSquareText className="size-5" aria-hidden="true" />
            Text my request
          </button>
        )}
        {email && (
          <button
            type="submit"
            onClick={() => setVia("email")}
            className={
              canText
                ? "inline-flex h-13 items-center justify-center gap-2 rounded-lg border border-input px-6 text-base font-semibold hover:bg-muted"
                : "inline-flex h-13 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-base font-semibold text-brand-foreground hover:bg-brand/90"
            }
          >
            <Mail className="size-5" aria-hidden="true" />
            Email my request
          </button>
        )}
      </div>
      <p className="text-sm text-muted-foreground sm:col-span-2">
        This opens a {canText ? "text message" : "email"} on your device with your details filled in. Send it and you&apos;re done.
      </p>
    </form>
  );
}
