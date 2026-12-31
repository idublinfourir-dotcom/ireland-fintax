"use client";

/* mortgages.ie-style mortgage payments calculator, in the site theme.
   Three steps: 1) Mortgage → 2) Applicants → 3) Results (lender comparison).
   All maths and the lender-rate snapshot live in ../lib/ireland-mortgage. */

import { useEffect, useId, useRef, useState } from "react";
import Link from "./locale-link";
import {
  BERS,
  PRODUCT_TYPES,
  compareProducts,
  lenderRatePage,
  maxTermFor,
  type Ber,
  type ComparisonResult,
  type LenderProduct,
  type MortgageNotice,
  type MortgagePolicy,
  type ProductQuote,
  type ProductType,
  type RateType,
} from "../lib/ireland-mortgage";
import { useT } from "./locale-link";
import { mortgageMessages, productName } from "../lib/messages/mortgage";
import { rovingKeys } from "../lib/roving-keys";
import { AdviceNote, SegmentedField, SelectField, useFormat } from "./calculator-fields";
import { localDate, numberFormat, plural } from "../lib/i18n";
import { fill } from "./ui";

/* Monthly payments match mortgages.ie to the cent, so show cents. Rates keep
   two decimals unless whole: 4.50% / 4,50 % / 4%. */
function useMortgageFormat() {
  const { money, eur0, locale, rate } = useFormat();
  const pct = (n: number) => {
    const d = n % 1 === 0 ? 0 : 2;
    return numberFormat(locale, { style: "percent", minimumFractionDigits: d, maximumFractionDigits: d }).format(n / 100);
  };
  return { money, moneyWhole: (n: number) => eur0(Math.round(n)), pct, rate, locale };
}

/* ---------- button styles (match app/components/ui.tsx Button) ---------- */

const btnBase =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-none px-7 text-sm font-semibold tracking-wide transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2";
const btnPrimary = `${btnBase} bg-primary-500 text-white hover:bg-primary-600 focus-visible:outline-primary-500`;
const btnOutline = `${btnBase} border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/5 focus-visible:outline-ink/40`;

/* ---------- inputs ---------- */

/* Numeric field with a local text buffer. Echoing String(parsedNumber) straight
   back into a controlled <input type="number"> destroys decimal entry: "5." is
   sanitised to "" mid-keystroke, "5.50" snaps back to "5.5" and moves the
   cursor, and a leading 0 renders as empty: so a user typing 5.5 could end up
   with 55. The buffer holds exactly what was typed; the parent only receives
   the parsed number, and the buffer re-syncs only when the parent value is
   changed externally (e.g. New Calculation). */
function useNumericText(value: number, onChange: (n: number) => void) {
  const [text, setText] = useState(value ? String(value) : "");
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    const parsed = text === "" ? 0 : Number(text);
    if (parsed !== value) setText(value ? String(value) : "");
  }
  const handleChange = (raw: string) => {
    setText(raw);
    const n = raw === "" ? 0 : Number(raw);
    onChange(Number.isFinite(n) ? n : 0);
  };
  return { text, handleChange };
}

/** `name` is the form key; `error` is the id of the message box while it is about this field. */
interface FieldError {
  name: string;
  error?: string;
}

const inputBase =
  "h-11 w-full rounded-none border bg-surface text-sm text-ink tabular-nums transition-colors duration-200 focus:outline-none focus-visible:ring-2";
const inputTone = (error?: string) =>
  error
    ? "border-red-500 focus:border-red-500 focus-visible:ring-red-500/40"
    : "border-line focus:border-primary-400 focus-visible:ring-primary-400/40";

function CurrencyField({
  label,
  value,
  onChange,
  hint,
  name,
  error,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  hint?: string;
} & FieldError) {
  const id = useId();
  const { text, handleChange } = useNumericText(value, onChange);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        <span className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-sm text-muted">
          €
        </span>
        <input
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hint && `${id}-hint`, error].filter(Boolean).join(" ") || undefined}
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          placeholder="0"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          className={`${inputBase} ps-7 pe-3 ${inputTone(error)}`}
        />
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  suffix,
  max = 120,
  name,
  error,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  max?: number;
} & FieldError) {
  const id = useId();
  const { text, handleChange } = useNumericText(value, onChange);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step="any"
          placeholder="0"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          className={`${inputBase} ps-3 pe-14 ${inputTone(error)}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-e-3 top-1/2 -translate-y-1/2 text-sm text-muted">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------- step indicator ---------- */

function StepIndicator({ current }: { current: number }) {
  const STEPS = useT(mortgageMessages).steps;
  return (
    <div className="mx-auto flex max-w-sm items-start">
      {STEPS.map((label, i) => {
        const stepNo = i + 1;
        const done = stepNo < current;
        const active = stepNo === current;
        return (
          <div key={label} className="flex flex-1 items-start last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold transition-colors duration-200 ${
                  done
                    ? "border-secondary-500 bg-secondary-500 text-white"
                    : active
                      ? "border-primary-500 bg-primary-500 text-white"
                      : "border-line bg-surface text-muted"
                }`}
                aria-current={active ? "step" : undefined}
              >
                {done ? "✓" : stepNo}
              </div>
              <span
                className={`mt-1.5 text-xs font-medium ${
                  active ? "text-ink" : "text-muted"
                }`}
              >
                {label}
              </span>
            </div>
            {stepNo < STEPS.length && (
              <div
                className={`mt-5 h-px flex-1 ${done ? "bg-secondary-500" : "bg-line"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- results ---------- */

function QuoteList({
  result,
  termYears,
}: {
  result: ComparisonResult;
  termYears: number;
}) {
  const t = useT(mortgageMessages);
  const [tab, setTab] = useState<"all" | RateType>("all");
  const id = useId();
  const quotes =
    tab === "all"
      ? result.quotes
      : result.quotes.filter((q) => q.product.rateType === tab);

  const tabClass = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-none border px-3 py-1.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
      active
        ? "border-primary-500 bg-primary-500 text-white"
        : "border-line bg-surface text-muted hover:text-ink"
    }`;
  const tabProps = (value: "all" | RateType) => ({
    id: `${id}-${value}`,
    type: "button" as const,
    role: "tab",
    "aria-selected": tab === value,
    "aria-controls": `${id}-panel`,
    tabIndex: tab === value ? 0 : -1,
    onClick: () => setTab(value),
    className: tabClass(tab === value),
  });

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t.rateTypeLabel} onKeyDown={rovingKeys}>
        <button {...tabProps("all")}>{t.all}</button>
        {result.availableRateTypes.map((rt) => (
          <button key={rt} {...tabProps(rt)}>
            {t.rateTypes[rt]}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} className="mt-4 border-t border-line">
        {quotes.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">
            {t.noProducts}
          </p>
        )}
        {quotes.map((q) => (
          <QuoteCard key={q.product.id} quote={q} />
        ))}
      </div>

      {quotes.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          {t.termNote.replace("{years}", String(termYears))}
        </p>
      )}
    </div>
  );
}

function QuoteCard({ quote }: { quote: ProductQuote }) {
  const { product, monthly, totalRepayable, totalInterest, phases, cashbackValue } =
    quote;
  const [open, setOpen] = useState(false);
  const t = useT(mortgageMessages);
  const { money, moneyWhole, pct, rate, locale } = useMortgageFormat();
  const years = (n: number) => plural(locale, n, t.years);
  const cashbackRate = /^(\d+(?:\.\d+)?)% cashback$/i.exec(product.cashback ?? "");
  const cashback = cashbackRate
    ? t.products.cashback.replace("{rate}", rate(Number(cashbackRate[1])))
    : product.cashback ||
      (cashbackValue > 0 ? t.products.cashback.replace("{rate}", moneyWhole(cashbackValue)) : null);
  const detailsId = useId();
  const twoPhase = phases.length > 1;
  const ratePage = lenderRatePage(product);

  return (
    <div className="border-b border-line py-5">
      <div className="flex flex-col gap-4 sm:grid sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center">
        {/* lender + product */}
        <div>
          <p className="text-sm font-semibold text-ink">{product.lender}</p>
          <p className="mt-0.5 text-sm text-muted">{productName(locale, product.name, t)}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {product.green && (
              <span className="rounded-none bg-secondary-50 px-2 py-0.5 text-[11px] font-semibold text-secondary-600">
                {t.greenMortgage}
              </span>
            )}
            {cashback && (
              <span className="rounded-none bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-600">
                {cashback}
              </span>
            )}
          </div>
          {ratePage && (
            <a
              href={ratePage}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-block text-xs font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
            >
              {t.ratePage.replace("{lender}", product.lender)} <span aria-hidden="true">↗</span>
              <span className="sr-only">{t.newTab}</span>
            </a>
          )}
        </div>

        {/* monthly */}
        <div className="sm:text-center">
          <p className="font-display text-xl font-semibold tabular-nums text-ink">
            {money(monthly)}
          </p>
          <p className="text-xs text-muted">
            {twoPhase ? plural(locale, phases[0].years, t.monthlyFirst) : t.monthly}
          </p>
        </div>

        {/* rate + APRC */}
        <div className="sm:text-center">
          <p className="text-base font-semibold tabular-nums text-ink">
            {pct(product.ratePercent)}
          </p>
          <p className="text-xs text-muted">
            {t.rateAprc.replace("{aprc}", rate(product.aprcPercent))}
          </p>
        </div>

        {/* CTA + details toggle */}
        <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2 sm:justify-self-end">
          <Link href="/contact" className={`${btnPrimary} !h-10 !px-5 !text-xs`}>
            {t.ask}
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen((o) => !o)}
            className="cursor-pointer text-xs font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
          >
            {open ? t.hide : t.see}
          </button>
        </div>
      </div>

      {open && (
        <div
          id={detailsId}
          className="mt-4 rounded-none border border-line bg-surface-muted p-4"
        >
          <div className="flex flex-col gap-1">
            {phases.map((p, i) => (
              <p key={i} className="text-sm text-ink">
                {fill(t.phase, {
                  years: years(p.years),
                  amount: <strong className="tabular-nums">{money(p.monthly)}</strong>,
                })}{" "}
                <span className="text-muted">
                  {t.phaseRate
                    .replace("{rate}", pct(p.ratePercent))
                    .replace("{kind}", twoPhase ? (i === 0 ? t.fixed : t.variableKind) : t.interest)}
                </span>
              </p>
            ))}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted">{t.totalCost}</p>
              <p className="text-sm font-semibold tabular-nums text-ink">
                {moneyWhole(totalRepayable)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">{t.totalInterest}</p>
              <p className="text-sm font-semibold tabular-nums text-ink">
                {moneyWhole(totalInterest)}
              </p>
            </div>
            {cashbackValue > 0 && (
              <div>
                <p className="text-xs text-muted">{t.cashbackLabel}</p>
                <p className="text-sm font-semibold tabular-nums text-secondary-600">
                  {moneyWhole(cashbackValue)}
                </p>
              </div>
            )}
          </div>

          {product.details && (
            <div className="mt-3 text-xs leading-5 text-muted">
              {locale !== "en" && <p className="font-semibold">{t.lenderDetails}</p>}
              <p lang="en" dir="ltr">{product.details}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- calculator (wizard) ---------- */

interface FormState {
  productType: ProductType;
  propertyValue: number;
  loanAmount: number;
  termYears: number;
  ber: Ber;
  application: "single" | "joint";
  age1: number;
  income1: number;
  age2: number;
  income2: number;
}

const DEFAULTS: FormState = {
  productType: "first-time",
  propertyValue: 300_000,
  loanAmount: 200_000,
  termYears: 30,
  ber: "X",
  application: "single",
  age1: 30,
  income1: 0,
  age2: 0,
  income2: 0,
};

export function IrelandMortgageCalculator({
  products,
  policy,
  ratesAsOf,
}: {
  products: LenderProduct[];
  policy: MortgagePolicy;
  ratesAsOf: string;
}) {
  const t = useT(mortgageMessages);
  const { moneyWhole, rate, locale } = useMortgageFormat();
  const ltvFmt = numberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const notice = (n: MortgageNotice): string => {
    switch (n.kind) {
      case "ltv":
        return t.notices.ltv
          .replace("{ltv}", ltvFmt.format(n.ltv))
          .replace("{max}", rate(n.maxLtvPercent))
          .replace("{deposit}", moneyWhole(n.deposit));
      case "lti":
        return t.notices.lti
          .replace("{loan}", moneyWhole(n.loan))
          .replace("{multiple}", String(n.multiple))
          .replace("{maxLoan}", moneyWhole(n.maxLoan));
      case "term":
        return (n.investment ? t.notices.termInvestment : t.notices.termResidential)
          .replace("{term}", String(n.termYears))
          .replace("{max}", String(n.maxTerm));
      case "age":
        return t.notices.age
          .replace("{term}", String(n.termYears))
          .replaceAll("{maxAge}", String(n.maxAgeAtEnd))
          .replace("{years}", String(n.yearsLeft));
    }
  };
  const [form, setForm] = useState<FormState>(DEFAULTS);
  const [step, setStep] = useState(1);
  const [error, setError] = useState<{ field: keyof FormState; text: string } | null>(null);
  const errorId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // After results render, bring the results section into view (not the page top).
  useEffect(() => {
    if (step === 3 && result) {
      // The Calculate button is gone with the form, so focus would fall to <body>.
      resultsRef.current?.focus({ preventScroll: true });
      // Smooth or instant follows globals.css, which honours reduced motion.
      resultsRef.current?.scrollIntoView({ block: "start" });
    }
  }, [step, result]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const maxTerm = maxTermFor(policy, form.productType);

  const fail = (field: keyof FormState, text: string) => {
    setError({ field, text });
    formRef.current?.querySelector<HTMLInputElement>(`input[name="${field}"]`)?.focus();
  };
  const field = (name: keyof FormState) => ({ name, error: error?.field === name ? errorId : undefined });

  const goToStep2 = () => {
    if (form.propertyValue <= 0) return fail("propertyValue", t.errors.value);
    if (form.loanAmount <= 0) return fail("loanAmount", t.errors.borrow);
    if (form.loanAmount > form.propertyValue) return fail("loanAmount", t.errors.tooMuch);
    if (form.termYears < 5 || form.termYears > maxTerm)
      return fail(
        "termYears",
        (form.productType === "investment" ? t.errors.termInvestment : t.errors.termResidential).replace(
          "{max}",
          String(maxTerm),
        ),
      );
    setError(null);
    setStep(2);
  };

  const calculate = () => {
    if (form.age1 < 18 || form.age1 > 80) return fail("age1", t.errors.age);
    if (form.income1 <= 0) return fail("income1", t.errors.income);
    if (form.application === "joint") {
      if (form.age2 < 18 || form.age2 > 80) return fail("age2", t.errors.age2);
      if (form.income2 <= 0) return fail("income2", t.errors.income2);
    }
    setError(null);

    const joint = form.application === "joint";
    setResult(
      compareProducts(
        {
          productType: form.productType,
          propertyValue: form.propertyValue,
          loanAmount: form.loanAmount,
          termYears: form.termYears,
          age: joint ? Math.max(form.age1, form.age2) : form.age1,
          income: form.income1 + (joint ? form.income2 : 0),
          ber: form.ber,
        },
        products,
        policy,
      ),
    );
    setStep(3);
  };

  const newCalculation = () => {
    setForm(DEFAULTS);
    setResult(null);
    setError(null);
    setStep(1);
  };

  /* ---------- step 3: results ---------- */

  if (step === 3 && result) {
    return (
      <div ref={resultsRef} tabIndex={-1} role="group" aria-label={t.steps[2]} className="scroll-mt-24 outline-none">
        <StepIndicator current={3} />

        {/* requirements summary */}
        <div className="mx-auto mt-8 max-w-2xl rounded-none border border-line bg-surface-muted p-6 text-center">
          <h2 className="font-display text-base font-semibold text-ink">
            {t.requirements}
          </h2>
          <p className="mt-2 text-sm text-ink">
            {t.over.replace("{loan}", moneyWhole(form.loanAmount)).replace("{years}", String(form.termYears))}
          </p>
          <p className="mt-1 text-sm text-ink">
            {t.propertyValue.replace("{value}", moneyWhole(form.propertyValue))}
          </p>
          <p className="mt-1 text-sm text-ink">
            {t.ageLine.replace(
              "{age}",
              String(form.application === "joint" ? Math.max(form.age1, form.age2) : form.age1),
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setStep(1);
              setError(null);
            }}
            className="mt-3 cursor-pointer text-sm font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
          >
            {t.change}
          </button>
        </div>

        {result.notices.length > 0 && (
          <div className="mx-auto mt-6 max-w-2xl space-y-3">
            {result.notices.map(notice).map((w) => (
              <p
                key={w}
                className="rounded-none border border-primary-400/40 bg-primary-50 px-4 py-3 text-sm leading-6 text-primary-600"
              >
                {w}
              </p>
            ))}
          </div>
        )}

        <div className="mt-10">
          <h2 className="font-display text-lg font-medium text-ink">{t.topResults}</h2>
          <p className="mt-1 text-sm text-muted">
            {t.ratesFor
              .replace("{ltv}", ltvFmt.format(form.loanAmount / form.propertyValue))
              .replace("{ber}", t.berOptions[form.ber])}
          </p>
          <div className="mt-4">
            <QuoteList result={result} termYears={form.termYears} />
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <button type="button" className={btnOutline} onClick={() => setStep(2)}>
            {t.goBack}
          </button>
          <button type="button" className={btnPrimary} onClick={newCalculation}>
            {t.newCalc}
          </button>
        </div>

        <p className="mt-8 text-center text-xs leading-5 text-muted">
          {t.footnote.replace("{date}", localDate(locale, ratesAsOf))}
        </p>
        <AdviceNote className="mt-4" />
      </div>
    );
  }

  /* ---------- steps 1 & 2: form ---------- */

  return (
    // noValidate: goToStep2 and calculate check every field, in the page's language.
    <form
      ref={formRef}
      noValidate
      className="mx-auto max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 1) goToStep2();
        else calculate();
      }}
    >
      <StepIndicator current={step} />

      <div className="mt-8 flex flex-col gap-5">
        {step === 1 ? (
          <>
            <SegmentedField
              label={t.productType}
              value={form.productType}
              onChange={(v) => set("productType", v)}
              options={PRODUCT_TYPES.map((o) => ({ ...o, label: t.productTypes[o.value] }))}
            />
            <CurrencyField
              {...field("propertyValue")}
              label={t.homeValue}
              value={form.propertyValue}
              onChange={(v) => set("propertyValue", v)}
            />
            <CurrencyField
              {...field("loanAmount")}
              label={t.borrow}
              value={form.loanAmount}
              onChange={(v) => set("loanAmount", v)}
              hint={
                form.propertyValue > 0 && form.loanAmount > 0
                  ? t.ltvHint.replace("{ltv}", ltvFmt.format(form.loanAmount / form.propertyValue))
                  : undefined
              }
            />
            <NumberField
              {...field("termYears")}
              label={t.term}
              value={form.termYears}
              onChange={(v) => set("termYears", v)}
              suffix={t.yearsSuffix}
              max={maxTerm}
            />
            <SelectField label={t.ber} value={form.ber} onChange={(v) => set("ber", v as Ber)} hint={t.berHint}>
              {BERS.map((b) => (
                <option key={b} value={b}>
                  {t.berOptions[b]}
                </option>
              ))}
            </SelectField>
          </>
        ) : (
          <>
            <SegmentedField
              label={t.application}
              value={form.application}
              onChange={(v) => set("application", v)}
              options={[
                { value: "single", label: t.single },
                { value: "joint", label: t.joint },
              ]}
            />

            <h2 className="mt-2 font-display text-sm font-semibold uppercase tracking-wide text-muted">
              {t.applicant}
            </h2>
            <NumberField
              {...field("age1")}
              label={t.ageNext}
              value={form.age1}
              onChange={(v) => set("age1", v)}
              suffix={t.yearsSuffix}
              max={80}
            />
            <CurrencyField
              {...field("income1")}
              label={t.income}
              value={form.income1}
              onChange={(v) => set("income1", v)}
            />

            {form.application === "joint" && (
              <>
                <h2 className="mt-2 font-display text-sm font-semibold uppercase tracking-wide text-muted">
                  {t.secondApplicant}
                </h2>
                <NumberField
                  {...field("age2")}
                  label={t.ageNext}
                  value={form.age2}
                  onChange={(v) => set("age2", v)}
                  suffix={t.yearsSuffix}
                  max={80}
                />
                <CurrencyField
                  {...field("income2")}
                  label={t.income}
                  value={form.income2}
                  onChange={(v) => set("income2", v)}
                />
              </>
            )}
          </>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-5 rounded-none border border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error.text}
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        {step === 2 && (
          <button
            type="button"
            className={btnOutline}
            onClick={() => {
              setError(null);
              setStep(1);
            }}
          >
            {t.back}
          </button>
        )}
        <button type="submit" className={btnPrimary}>
          {step === 1 ? t.next : t.calculate}
        </button>
      </div>
      <AdviceNote className="mt-6" />
    </form>
  );
}
