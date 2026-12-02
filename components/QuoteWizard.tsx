"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { quote } from "@/lib/content";
import Container from "./ui/Container";
import Eyebrow from "./ui/Eyebrow";
import Reveal from "./ui/Reveal";
import SmartImage from "./ui/SmartImage";

type Form = {
  services: string[];
  size: string;
  timing: string;
  message: string;
  name: string;
  email: string;
  phone: string;
  zip: string;
  consent: boolean;
};

const initial: Form = {
  services: [],
  size: "",
  timing: "",
  message: "",
  name: "",
  email: "",
  phone: "",
  zip: "",
  consent: false,
};

type Errors = Partial<Record<keyof Form, string>>;

function validate(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0 && f.services.length === 0) e.services = "Bitte wählen Sie mindestens eine Leistung.";
  if (step === 1) {
    if (!f.size) e.size = "Bitte wählen Sie eine Fläche.";
    if (!f.timing) e.timing = "Bitte wählen Sie einen Zeitraum.";
  }
  if (step === 2) {
    if (f.name.trim().length < 2) e.name = "Bitte geben Sie Ihren Namen ein.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
    if (f.phone && !/^[+\d][\d\s/()-]{5,}$/.test(f.phone)) e.phone = "Bitte prüfen Sie die Telefonnummer.";
    if (!/^\d{5}$/.test(f.zip)) e.zip = "Bitte geben Sie eine 5-stellige PLZ ein.";
    if (!f.consent) e.consent = "Bitte stimmen Sie der Datenverarbeitung zu.";
  }
  return e;
}

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 32 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -32 }),
};

function Pill({
  selected,
  onClick,
  children,
  multi = false,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected
          ? "border-accent bg-accent/5 text-ink ring-1 ring-accent"
          : "border-black/10 bg-white text-ink hover:border-black/30"
      }`}
    >
      {children}
      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
          selected ? "border-accent bg-accent text-white" : "border-black/20"
        }`}
      >
        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
    </button>
  );
}

function Field({
  label,
  error,
  children,
  optional,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-ink">
        {label}
        {optional && <span className="text-xs font-normal text-slate">optional</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

const inputCls = (err?: string) =>
  `w-full rounded-lg border bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-slate/60 focus:border-accent focus:ring-1 focus:ring-accent ${
    err ? "border-red-400" : "border-black/15"
  }`;

export default function QuoteWizard() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  const total = quote.steps.length;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const next = () => {
    const e = validate(step, form);
    setErrors(e);
    if (Object.keys(e).length) return false;
    return true;
  };

  const goNext = () => {
    if (!next()) return;
    setDir(1);
    setStep((s) => Math.min(total - 1, s + 1));
  };

  const goBack = () => {
    setErrors({});
    setDir(-1);
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < total - 1) return goNext();
    if (!next()) return;
    setStatus("sending");
    // Replace with a real request, e.g. await fetch("/api/quote", { method: "POST", body: JSON.stringify(form) })
    await new Promise((r) => setTimeout(r, 900));
    setStatus("done");
  };

  const restart = () => {
    setForm(initial);
    setStep(0);
    setDir(-1);
    setStatus("idle");
  };

  const progress = status === "done" ? 100 : ((step + 1) / total) * 100;

  return (
    <section id="angebot" className="bg-surface py-24 md:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: image + intro */}
          <Reveal className="lg:col-span-5">
            <div className="relative h-full min-h-[22rem] overflow-hidden rounded-xl border border-black/10 bg-surface-2">
              <SmartImage
                src={quote.image}
                alt="Helles, frisch renoviertes Interieur"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-7 text-white sm:p-9">
                <Eyebrow light>{quote.eyebrow}</Eyebrow>
                <h2 className="mt-4 text-balance text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-4xl">
                  {quote.title}
                </h2>
                <p className="mt-4 max-w-md text-pretty text-white/75">{quote.text}</p>
                <ul className="mt-6 space-y-2.5">
                  {quote.perks.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-accent">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Right: wizard card */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="rounded-xl border border-black/10 bg-paper p-6 sm:p-10">
              {/* Header + progress */}
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-ink">
                  {status === "done" ? "Abgeschlossen" : `Schritt ${step + 1} von ${total}`}
                </span>
                <span className="text-slate">{status === "done" ? "" : quote.steps[step]}</span>
              </div>
              <div
                className="mt-4 h-1 overflow-hidden rounded-full bg-black/10"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              >
                <motion.div
                  className="h-full rounded-full bg-accent"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <ol className="mt-4 hidden grid-cols-3 gap-3 sm:grid">
                {quote.steps.map((s, i) => (
                  <li
                    key={s}
                    className={`flex items-center gap-2 text-xs font-medium ${
                      i <= step || status === "done" ? "text-ink" : "text-slate/60"
                    }`}
                  >
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full font-mono text-[10px] ${
                        i < step || status === "done"
                          ? "bg-accent text-white"
                          : i === step
                            ? "border border-accent text-accent"
                            : "border border-black/15"
                      }`}
                    >
                      {i < step || status === "done" ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>

              <form onSubmit={submit} noValidate className="mt-8">
                <div className="relative min-h-[23rem] overflow-hidden">
                  <AnimatePresence mode="wait" custom={dir} initial={false}>
                    {status === "done" ? (
                      <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        className="flex min-h-[23rem] flex-col items-center justify-center text-center"
                        role="status"
                      >
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
                          className="grid h-16 w-16 place-items-center rounded-full bg-accent text-white"
                        >
                          <CheckCircle2 className="h-8 w-8" />
                        </motion.span>
                        <h3 className="mt-6 text-2xl font-bold tracking-tight">{quote.success.title}</h3>
                        <p className="mt-3 max-w-sm text-slate">{quote.success.text}</p>
                        <button
                          type="button"
                          onClick={restart}
                          className="mt-8 text-sm font-semibold text-accent hover:text-accent-dark"
                        >
                          Neue Anfrage starten
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={step}
                        custom={dir}
                        variants={slide}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {step === 0 && (
                          <fieldset>
                            <legend className="text-xl font-bold tracking-tight">Welche Leistung benötigen Sie?</legend>
                            <p className="mt-1 text-sm text-slate">Mehrfachauswahl möglich.</p>
                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                              {quote.serviceOptions.map((o) => (
                                <Pill
                                  key={o.id}
                                  multi
                                  selected={form.services.includes(o.id)}
                                  onClick={() =>
                                    set(
                                      "services",
                                      form.services.includes(o.id)
                                        ? form.services.filter((s) => s !== o.id)
                                        : [...form.services, o.id],
                                    )
                                  }
                                >
                                  {o.label}
                                </Pill>
                              ))}
                            </div>
                            {errors.services && (
                              <p className="mt-3 text-xs font-medium text-red-600">{errors.services}</p>
                            )}
                          </fieldset>
                        )}

                        {step === 1 && (
                          <div className="space-y-7">
                            <fieldset>
                              <legend className="text-xl font-bold tracking-tight">Wie groß ist die Fläche?</legend>
                              <div role="radiogroup" className="mt-4 flex flex-wrap gap-2">
                                {quote.sizeOptions.map((o) => (
                                  <button
                                    key={o}
                                    type="button"
                                    role="radio"
                                    aria-checked={form.size === o}
                                    onClick={() => set("size", o)}
                                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                                      form.size === o
                                        ? "border-accent bg-accent text-white"
                                        : "border-black/15 bg-white hover:border-black/40"
                                    }`}
                                  >
                                    {o}
                                  </button>
                                ))}
                              </div>
                              {errors.size && <p className="mt-2 text-xs font-medium text-red-600">{errors.size}</p>}
                            </fieldset>
                            <fieldset>
                              <legend className="text-base font-bold tracking-tight">Wann soll es losgehen?</legend>
                              <div role="radiogroup" className="mt-4 flex flex-wrap gap-2">
                                {quote.timingOptions.map((o) => (
                                  <button
                                    key={o}
                                    type="button"
                                    role="radio"
                                    aria-checked={form.timing === o}
                                    onClick={() => set("timing", o)}
                                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                                      form.timing === o
                                        ? "border-accent bg-accent text-white"
                                        : "border-black/15 bg-white hover:border-black/40"
                                    }`}
                                  >
                                    {o}
                                  </button>
                                ))}
                              </div>
                              {errors.timing && (
                                <p className="mt-2 text-xs font-medium text-red-600">{errors.timing}</p>
                              )}
                            </fieldset>
                            <Field label="Kurze Beschreibung" optional>
                              <textarea
                                rows={3}
                                value={form.message}
                                onChange={(e) => set("message", e.target.value)}
                                placeholder="z. B. 3-Zimmer-Altbau, Wände streichen und Decke abhängen"
                                className={`${inputCls()} resize-none`}
                              />
                            </Field>
                          </div>
                        )}

                        {step === 2 && (
                          <div>
                            <h3 className="text-xl font-bold tracking-tight">Wie erreichen wir Sie?</h3>
                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                              <Field label="Name" error={errors.name}>
                                <input
                                  autoComplete="name"
                                  value={form.name}
                                  onChange={(e) => set("name", e.target.value)}
                                  className={inputCls(errors.name)}
                                  placeholder="Max Mustermann"
                                />
                              </Field>
                              <Field label="E-Mail" error={errors.email}>
                                <input
                                  type="email"
                                  autoComplete="email"
                                  value={form.email}
                                  onChange={(e) => set("email", e.target.value)}
                                  className={inputCls(errors.email)}
                                  placeholder="max@beispiel.de"
                                />
                              </Field>
                              <Field label="Telefon" optional error={errors.phone}>
                                <input
                                  type="tel"
                                  autoComplete="tel"
                                  value={form.phone}
                                  onChange={(e) => set("phone", e.target.value)}
                                  className={inputCls(errors.phone)}
                                  placeholder="+49 …"
                                />
                              </Field>
                              <Field label="PLZ" error={errors.zip}>
                                <input
                                  inputMode="numeric"
                                  autoComplete="postal-code"
                                  maxLength={5}
                                  value={form.zip}
                                  onChange={(e) => set("zip", e.target.value.replace(/\D/g, ""))}
                                  className={inputCls(errors.zip)}
                                  placeholder="10115"
                                />
                              </Field>
                            </div>
                            <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-slate">
                              <input
                                type="checkbox"
                                checked={form.consent}
                                onChange={(e) => set("consent", e.target.checked)}
                                className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D4ED8]"
                              />
                              Ich stimme zu, dass meine Angaben zur Bearbeitung der Anfrage gespeichert werden.
                            </label>
                            {errors.consent && (
                              <p className="mt-2 text-xs font-medium text-red-600">{errors.consent}</p>
                            )}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {status !== "done" && (
                  <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/10 pt-6">
                    <button
                      type="button"
                      onClick={goBack}
                      disabled={step === 0}
                      className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-black/5 disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Zurück
                    </button>
                    {step < total - 1 ? (
                      <button
                        type="button"
                        onClick={goNext}
                        className="group inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark"
                      >
                        Weiter
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={status === "sending"}
                        className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-70"
                      >
                        {status === "sending" ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="h-4 w-4" />
                        )}
                        Anfrage senden
                      </button>
                    )}
                  </div>
                )}
              </form>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
