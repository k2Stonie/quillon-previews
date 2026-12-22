"use client";

// Step-by-step quote request. A preview has no backend, so the last step opens
// a pre-filled text (if the business takes texts) or email on the visitor's
// device. Nothing is sent or stored by this site. Every step's content is in
// the HTML from the start; only which step shows changes.
import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, MessageSquareText } from "lucide-react";

type Props = {
  to: string;
  tel: string;
  canText: boolean;
  email?: string;
  businessName: string;
  services: string[];
  towns: string[];
};

const STEPS = ["Service", "Where", "Details", "Contact"] as const;
const field =
  "mt-1.5 block w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-base text-white placeholder:text-white/40 outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/30";

export function QuoteWizard({ to, tel, canText, email, businessName, services, towns }: Props) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ service: "", town: "", when: "", details: "", name: "", phone: "" });
  const set = (k: keyof typeof data) => (e: { target: { value: string } }) => setData((d) => ({ ...d, [k]: e.target.value }));

  function send(via: "sms" | "email") {
    const lines = [
      `Hi ${to}, I'd like a quote.`,
      data.service && `Service: ${data.service}`,
      data.town && `Town: ${data.town}`,
      data.when && `When: ${data.when}`,
      data.details && `Details: ${data.details}`,
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
    ].filter(Boolean);
    const body = encodeURIComponent(lines.join("\n"));
    window.location.href =
      via === "sms"
        ? `sms:${tel}?body=${body}`
        : `mailto:${email}?subject=${encodeURIComponent(`Quote request for ${businessName}`)}&body=${body}`;
  }

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) setStep(step + 1);
  };

  return (
    <form
      onSubmit={next}
      className="overflow-hidden rounded-3xl border border-white/10 bg-black/55 text-white shadow-2xl backdrop-blur-md"
      aria-label="Quote request"
    >
      <ol className="flex border-b border-white/10 text-xs font-semibold tracking-wide uppercase">
        {STEPS.map((s, i) => (
          <li key={s} className="flex-1">
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={`relative w-full px-2 py-3.5 text-center ${i === step ? "text-white" : i < step ? "text-white/70" : "text-white/35"}`}
            >
              <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span> {s}
              <span
                className={`absolute inset-x-0 bottom-0 h-0.5 ${i <= step ? "bg-brand-ink" : "bg-transparent"}`}
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ol>

      <div className="p-5 sm:p-7">
        {step === 0 && (
          <fieldset>
            <legend className="font-display text-2xl font-semibold">What do you need done?</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[...services, "Something else"].map((s) => (
                <label
                  key={s}
                  className="flex cursor-pointer items-center rounded-xl border border-white/15 px-3.5 py-3 text-sm font-medium has-[:checked]:border-brand-ink has-[:checked]:bg-brand-ink/15"
                >
                  <input type="radio" name="service" value={s} checked={data.service === s} onChange={set("service")} required className="sr-only" />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <p className="font-display text-2xl font-semibold sm:col-span-2">Where and when?</p>
            <label className="text-sm font-semibold">
              Town
              <select value={data.town} onChange={set("town")} required className={field}>
                <option value="" className="text-black">
                  Choose a town
                </option>
                {[...towns, "Somewhere else"].map((t) => (
                  <option key={t} className="text-black">
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              How soon?
              <select value={data.when} onChange={set("when")} className={field}>
                {["", "As soon as possible", "In the next month", "In 1–3 months", "Just planning"].map((w) => (
                  <option key={w} value={w} className="text-black">
                    {w || "Choose one"}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {step === 2 && (
          <label className="block text-sm font-semibold">
            <span className="font-display block text-2xl font-semibold">Tell {to} about the job</span>
            <textarea value={data.details} onChange={set("details")} rows={5} placeholder="Rooms, sizes, what's going on…" className={field} />
          </label>
        )}

        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <p className="font-display text-2xl font-semibold sm:col-span-2">Where should {to} reach you?</p>
            <label className="text-sm font-semibold">
              Your name
              <input value={data.name} onChange={set("name")} required autoComplete="name" className={field} />
            </label>
            <label className="text-sm font-semibold">
              Your phone
              <input value={data.phone} onChange={set("phone")} required type="tel" inputMode="tel" autoComplete="tel" className={field} />
            </label>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="inline-flex h-12 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/80 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button type="submit" className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-brand-foreground hover:bg-brand/90">
              Continue <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <div className="ml-auto flex flex-wrap gap-3">
              {canText && (
                <button
                  type="button"
                  onClick={(e) => e.currentTarget.form?.reportValidity() && send("sms")}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-brand-foreground hover:bg-brand/90"
                >
                  <MessageSquareText className="size-4" aria-hidden="true" /> Text my request
                </button>
              )}
              {email && (
                <button
                  type="button"
                  onClick={(e) => e.currentTarget.form?.reportValidity() && send("email")}
                  className={
                    canText
                      ? "inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-7 font-semibold hover:bg-white/10"
                      : "inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-brand-foreground hover:bg-brand/90"
                  }
                >
                  <Mail className="size-4" aria-hidden="true" /> Email my request
                </button>
              )}
            </div>
          )}
        </div>
        {step === STEPS.length - 1 && (
          <p className="mt-4 text-sm text-white/60">
            This opens a {canText ? "text message" : "email"} on your device with everything filled in. Send it and you&apos;re done.
          </p>
        )}
      </div>
    </form>
  );
}
