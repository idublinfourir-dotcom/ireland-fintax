"use client";

/* Contact enquiry, framed as a question: a 3-step wizard (Topic → Question →
   Details) that posts to the unchanged submitEnquiry server action. Topics are
   the subjects the site teaches (the calculators and hubs), not the hidden
   Services categories; the pick still travels in the `service` field. Rebuilt in the site's design
   system (no shadcn/lucide).

   Mechanism (see spec 2026-07-09-contact-wizard-design): ONE <form noValidate>.
   Every step's fieldset is always mounted; inactive ones use the `hidden`
   attribute (NOT conditional render) because FormData serialises only mounted
   inputs, so unmounting a step would drop its fields from the final POST. Hidden
   inputs still submit; they are never `disabled`. Only the button row is
   conditionally rendered, so no hidden submit button can post from an earlier
   step; onSubmit also guards Enter. All validation is manual (noValidate). */

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry, type EnquiryState } from "../contact/actions";
import { CALCULATOR_TOOLS } from "./calculator-tabs";
import { PERSONAL_TOOLS } from "./personal-tabs";
import { CONTACT_FAQS, getRelatedFaqs } from "../lib/contact-faqs";
import { guardAction } from "../lib/guard-action";
import Link, { useLocale, useT } from "./locale-link";
import { contactMessages, type ContactMessages } from "../lib/messages/contact";
import { toolNames } from "../lib/messages/tool-names";

const initialState: EnquiryState = { status: "idle" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* The value is the English label (the admin inbox reads it); what a chip
   shows comes from the page's language. */
const NOT_SURE = "Not sure yet";
const SITE_PROBLEM = "Something looks wrong on the site";
const TOPICS: { value: string; href?: string }[] = [
  { value: NOT_SURE },
  ...[...CALCULATOR_TOOLS, ...PERSONAL_TOOLS].map((t) => ({ value: t.label, href: t.href })),
  { value: "Starting a company" },
  { value: SITE_PROBLEM },
];

const STEP_COUNT = 3;

type FieldIssue = { field: "message" | "name" | "email"; message: string };

function Check({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 10.5l4 4L16 6"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const inputClasses =
  "w-full rounded-none border border-line bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-500";

const primaryBtn =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-none bg-primary-500 px-7 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-60";
const ghostBtn =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-none border border-line px-6 text-sm font-semibold text-muted transition-colors duration-200 hover:border-ink/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-red-700">
      {message}
    </p>
  );
}

function Stepper({ step, t }: { step: number; t: ContactMessages["form"] }) {
  return (
    <div
      className="flex flex-col gap-3"
      role="group"
      aria-label={t.stepOf.replace("{n}", String(step)).replace("{total}", String(STEP_COUNT))}
    >
      <ol className="flex gap-3 sm:grid sm:grid-cols-3">
        {t.steps.map((s, i) => {
          const n = i + 1;
          const active = n === step;
          const done = n < step;
          return (
            <li key={s.title} className="flex min-w-0 items-center gap-2.5">
              <span
                aria-current={active ? "step" : undefined}
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-none text-xs font-semibold transition-colors duration-300 ${
                  active
                    ? "bg-navy-900 text-primary-300"
                    : done
                      ? "bg-primary-500 text-white"
                      : "border border-line text-muted"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : n}
              </span>
              <span
                className={`text-xs font-semibold uppercase tracking-[0.14em] sm:truncate ${
                  active ? "text-ink" : "text-muted max-sm:sr-only"
                }`}
              >
                {s.title}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {t.steps.map((s, i) => (
          <span
            key={s.title}
            className={`h-1 transition-colors duration-300 ${
              i + 1 <= step ? "bg-primary-500" : "bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function SuccessCard({ t }: { t: ContactMessages["form"] }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-none border-t-2 border-primary-400 bg-surface p-8 shadow-sm shadow-navy-900/5">
      <span className="grid h-12 w-12 place-items-center rounded-none bg-navy-900 text-primary-300">
        <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M4 10.5l4 4L16 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
        {t.successTitle}
      </h2>
      <p className="text-[15px] leading-7 text-muted">
        {t.successBody}
      </p>
      {/* The acknowledgement is a first message from a new sender, which is
          the kind a spam filter holds back. Say so here rather than leaving
          someone to assume the form silently failed. */}
      <p className="text-sm leading-6 text-muted">
        {t.successSpam}
      </p>
    </div>
  );
}

export function ContactForm({ siteProblem = false }: { siteProblem?: boolean }) {
  const locale = useLocale();
  const all = useT(contactMessages);
  const t = all.form;
  const names = toolNames[locale];
  const topicLabel = (topic: (typeof TOPICS)[number]) =>
    topic.value === NOT_SURE
      ? t.notSure
      : topic.value === SITE_PROBLEM
        ? t.siteProblem
        : topic.href
          ? (names[topic.href]?.label ?? topic.value)
          : t.startingCompany;
  // The FAQs in this language, with the hrefs from CONTACT_FAQS.
  const faqs = CONTACT_FAQS.map((f, i) => ({ ...f, ...all.faqs[i] }));
  const [step, setStep] = useState(1);
  const [state, formAction, isPending] = useActionState(
    async (prev: EnquiryState, formData: FormData) => {
      // Every field is controlled, so the typed text survives a failed call.
      const next = await guardAction<EnquiryState>(submitEnquiry, {
        offline: () => ({ status: "error", formError: all.errors.offline }),
      })(prev, formData);
      // If the server rejects, jump to the step holding the errored field.
      if (next.status === "error" && next.errors) {
        if (next.errors.message) setStep(2);
        else if (next.errors.name || next.errors.email) setStep(3);
      }
      return next;
    },
    initialState,
  );
  const [service, setService] = useState(siteProblem ? SITE_PROBLEM : NOT_SURE);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState<FieldIssue | null>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);

  /* "Report an issue" can be clicked with a question half written: it changes
     the topic and shows it, and keeps the text. After a sent question it opens
     an empty form in place of the thank-you card. */
  const [linked, setLinked] = useState(siteProblem);
  const [seen, setSeen] = useState<EnquiryState | null>(null);
  if (linked !== siteProblem) {
    setLinked(siteProblem);
    setService((s) => (siteProblem ? SITE_PROBLEM : s === SITE_PROBLEM ? NOT_SURE : s));
    if (siteProblem) setStep(1);
    if (state.status === "success" && state !== seen) {
      setSeen(state);
      setStep(1);
      setMessage("");
    }
  }

  // Move focus to the step prompt when the step changes (a11y), but not on
  // first load: that would skip the header and the skip link.
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    promptRef.current?.focus();
  }, [step]);

  // After the render, so the field is already marked when it is announced.
  useEffect(() => {
    if (error) document.getElementById(error.field)?.focus();
  }, [error]);

  if (state.status === "success" && state !== seen) return <SuccessCard t={t} />;

  const related = getRelatedFaqs(message, faqs);
  // One marking path: a client error replaces whatever the server last said.
  const fieldErrors: Partial<Record<FieldIssue["field"], string>> = error
    ? { [error.field]: error.message }
    : (state.errors ?? {});

  const validateStep = (s: number): FieldIssue | null => {
    if (s === 2 && message.trim().length < 10)
      return { field: "message", message: all.errors.message };
    if (s === 3) {
      if (name.trim().length < 2) return { field: "name", message: all.errors.name };
      if (!EMAIL_RE.test(email.trim())) return { field: "email", message: all.errors.email };
    }
    return null; // step 1: the default topic is always valid.
  };

  const handleNext = () => {
    const e = validateStep(step);
    if (e) {
      setError(e);
      return;
    }
    setError(null);
    setStep((s) => Math.min(STEP_COUNT, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  // Guard implicit/Enter submission: only the final step may actually submit.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (step < STEP_COUNT) {
      e.preventDefault();
      handleNext();
      return;
    }
    const err = validateStep(STEP_COUNT);
    if (err) e.preventDefault();
    setError(err);
  };

  return (
    <form action={formAction} noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <Stepper step={step} t={t} />

      <div className="border-t border-line pt-6">
        <h2
          ref={promptRef}
          tabIndex={-1}
          className="font-display text-2xl font-medium tracking-tight text-ink outline-none"
        >
          {t.steps[step - 1].prompt}
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-muted">{t.steps[step - 1].sub}</p>
      </div>

      {/* Step 1: topic */}
      <fieldset hidden={step !== 1} className="border-0 p-0">
        <legend className="sr-only">{t.chooseTopic}</legend>
        <div className="flex flex-wrap gap-2.5">
          {TOPICS.map((topic) => {
            const selected = service === topic.value;
            return (
              <button
                key={topic.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setService(topic.value)}
                className={`inline-flex items-center gap-2 rounded-none border px-4 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
                  selected
                    ? "border-primary-500 bg-primary-500 text-white"
                    : "border-line bg-canvas text-ink-body hover:border-primary-400 hover:text-ink"
                }`}
              >
                {selected && <Check className="h-3.5 w-3.5" />}
                {topicLabel(topic)}
              </button>
            );
          })}
        </div>
        <input type="hidden" name="service" value={service} />
      </fieldset>

      {/* Step 2: the question + related FAQs */}
      <fieldset hidden={step !== 2} className="flex flex-col gap-3 border-0 p-0">
        <legend className="sr-only">{t.askLegend}</legend>
        <label htmlFor="message" className="block text-sm font-medium text-ink">
          {t.questionLabel}
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "message-error" : undefined}
          className={`${inputClasses} resize-y`}
          placeholder={t.questionPlaceholder}
        />
        <FieldError id="message-error" message={fieldErrors.message} />

        {related.length > 0 && (
          <div className="rounded-none border-s-[3px] border-primary-400 bg-surface-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              {t.mightHelp}
            </p>
            <ul className="mt-2 flex flex-col gap-2">
              {related.map((faq) => (
                <li key={faq.href}>
                  <a
                    href={faq.href}
                    className="group block"
                  >
                    <span className="text-sm font-medium text-primary-600 transition-colors duration-200 group-hover:text-primary-500">
                      {faq.q}
                    </span>
                    <span className="block text-xs leading-5 text-muted">{faq.a}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </fieldset>

      {/* Step 3: contact details */}
      <fieldset hidden={step !== 3} className="flex flex-col gap-5 border-0 p-0">
        <legend className="sr-only">{t.detailsLegend}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
              {t.nameLabel}
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              className={inputClasses}
              placeholder={t.namePlaceholder}
            />
            <FieldError id="name-error" message={fieldErrors.name} />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
              {t.emailLabel}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={inputClasses}
              placeholder={t.emailPlaceholder}
            />
            <FieldError id="email-error" message={fieldErrors.email} />
          </div>
        </div>
        <div>
          <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-ink">
            {t.companyLabel} <span className="font-normal text-muted">{t.optional}</span>
          </label>
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClasses}
            placeholder={t.companyPlaceholder}
          />
        </div>
      </fieldset>

      {state.formError && (
        <p role="alert" className="text-sm text-red-700">
          {state.formError}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-5">
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button type="button" onClick={handleBack} className={ghostBtn}>
              {t.back}
            </button>
          )}
          {step < STEP_COUNT && (
            <button type="button" onClick={handleNext} className={primaryBtn}>
              {t.next}
              <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="M4 10h11m0 0l-4-4m4 4l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {step === STEP_COUNT && (
            <button type="submit" disabled={isPending} className={primaryBtn}>
              {isPending && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              )}
              {isPending ? t.sending : t.send}
            </button>
          )}
        </div>
        <p className="text-xs text-muted">
          {t.footnote}{" "}
          {/* A new tab, so that what is typed here stays. */}
          <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
            {t.privacyLink}
          </Link>
        </p>
      </div>
    </form>
  );
}
