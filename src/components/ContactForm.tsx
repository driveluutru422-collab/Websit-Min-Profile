"use client";

import { CaretDown, Check, CircleNotch, WarningCircle } from "@phosphor-icons/react/ssr";
import { useRef, useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/lib/types";

type Labels = Dictionary["contact"]["form"];
type Field = "name" | "email" | "message";
type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const inputClass =
  "mt-2 block min-h-12 w-full border-0 border-b border-line-strong bg-transparent px-0 py-3 text-lg text-paper placeholder:text-mute/60 transition-colors focus:border-gold focus:outline-none focus:ring-0 aria-invalid:border-rec";

export function ContactForm({ labels, locale }: { labels: Labels; locale: Locale }) {
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");

  const validate = (data: FormData) => {
    const next: Partial<Record<Field, string>> = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name) next.name = labels.required;
    if (!email) next.email = labels.required;
    else if (!EMAIL_RE.test(email)) next.email = labels.invalidEmail;
    if (!message) next.message = labels.required;
    else if (message.length < 10) next.message = labels.tooShort;
    return next;
  };

  // Validate a single field when the visitor leaves it (not on every keystroke).
  const onBlur = (field: Field) => {
    if (!formRef.current) return;
    const fieldErrors = validate(new FormData(formRef.current));
    setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="fade-in border border-line bg-ink-2 p-8 md:p-12">
        <span className="grid size-14 place-items-center rounded-full bg-ok/15 text-ok">
          <Check size={28} weight="bold" aria-hidden />
        </span>
        <p className="mt-6 font-serif text-3xl italic">{labels.success}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 min-h-11 label-mono text-gold underline-offset-8 hover:underline"
        >
          {labels.sendAnother}
        </button>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, v]) => v) as [Field, string][];
  const fieldLabel = { name: labels.name, email: labels.email, message: labels.message };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      {errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="border-l-2 border-rec bg-rec/10 p-4 outline-none">
          <p className="font-medium">{labels.fixErrors}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {errorList.map(([field, msg]) => (
              <li key={field}>
                <a href={`#cf-${field}`} className="underline underline-offset-4">
                  {fieldLabel[field]}: {msg}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <FieldWrap id="name" label={labels.name} required error={errors.name}>
          <input id="cf-name" name="name" type="text" autoComplete="name" required onBlur={() => onBlur("name")}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "cf-name-error" : undefined} className={inputClass} />
        </FieldWrap>
        <FieldWrap id="email" label={labels.email} required error={errors.email}>
          <input id="cf-email" name="email" type="email" inputMode="email" autoComplete="email" required onBlur={() => onBlur("email")}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "cf-email-error" : undefined} className={inputClass} />
        </FieldWrap>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <FieldWrap id="phone" label={labels.phone} hint={labels.optional}>
          <input id="cf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputClass} />
        </FieldWrap>
        <FieldWrap id="type" label={labels.type}>
          <div className="relative">
            <select id="cf-type" name="type" defaultValue="commercial" className={`${inputClass} appearance-none pr-8`}>
              {Object.entries(labels.types).map(([value, label]) => (
                <option key={value} value={value} className="bg-ink-2">
                  {label}
                </option>
              ))}
            </select>
            <CaretDown size={16} aria-hidden className="pointer-events-none absolute right-1 top-1/2 text-mute" />
          </div>
        </FieldWrap>
      </div>

      <FieldWrap id="message" label={labels.message} required error={errors.message} hint={labels.messageHint}>
        <textarea id="cf-message" name="message" rows={5} required onBlur={() => onBlur("message")}
          aria-invalid={!!errors.message}
          aria-describedby={`cf-message-hint${errors.message ? " cf-message-error" : ""}`}
          className={`${inputClass} resize-y`} />
      </FieldWrap>

      {status === "error" && (
        <p role="alert" className="flex items-start gap-3 border-l-2 border-rec bg-rec/10 p-4 text-sm">
          <WarningCircle size={20} aria-hidden className="shrink-0 text-rec" />
          {labels.error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-14 w-full items-center justify-center gap-3 bg-gold px-8 text-base font-medium text-ink transition-[background-color,transform] duration-200 hover:bg-gold-soft active:scale-[0.99] disabled:opacity-70 sm:w-auto"
      >
        {status === "sending" && <CircleNotch size={18} aria-hidden className="animate-spin" />}
        {status === "sending" ? labels.sending : labels.send}
      </button>
    </form>
  );
}

function FieldWrap({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`cf-${id}`} className="label-mono text-mute">
        {label}
        {required && <span aria-hidden className="text-gold"> *</span>}
        {hint && id === "phone" && <span className="normal-case tracking-normal"> ({hint})</span>}
      </label>
      {children}
      {hint && id !== "phone" && (
        <p id={`cf-${id}-hint`} className="mt-2 text-sm text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`cf-${id}-error`} className="mt-2 flex items-center gap-2 text-sm text-rec">
          <WarningCircle size={16} aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
