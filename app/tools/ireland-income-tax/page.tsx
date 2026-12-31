import type { Metadata } from "next";
import { ReviewedBy } from "../../components/reviewed-by";
import { GuideLink } from "../../components/guide-link";
import { Breadcrumbs, BudgetNote, Container, PageHero } from "../../components/ui";
import { ContactCta } from "../../components/sections";
import { CalculatorTabs } from "../../components/tool-tabs";
import { IrelandIncomeTaxCalculator } from "../../components/ireland-income-tax-calculator";
import { getTaxRates } from "../../lib/tax-data";
import { comparisonYears, PRSI_EXEMPT_AGE, workedExample } from "../../lib/ireland-income-tax";
import { LATEST_BUDGET } from "../../lib/budgets";
import { numberFormat, percent } from "../../lib/i18n";
import { getLocale, getT } from "../../lib/messages";
import { incomeTaxMessages } from "../../lib/messages/income-tax";
import { calcMessages } from "../../lib/messages/calc";
import { toolNames } from "../../lib/messages/tool-names";

/* The newest year with rates against the year before (comparisonYears). */
export async function generateMetadata(): Promise<Metadata> {
  const { current, prior } = comparisonYears(await getTaxRates());
  const t = await getT(incomeTaxMessages);
  const years = (s: string) => s.replace("{current}", String(current)).replace("{prior}", String(prior));
  return { title: years(t.meta.title), description: years(t.meta.description) };
}

export default async function IrelandIncomeTaxPage() {
  const ratesByYear = await getTaxRates();
  const { current, prior } = comparisonYears(ratesByYear);
  const t = await getT(incomeTaxMessages);
  const c = await getT(calcMessages);
  const locale = await getLocale();
  const years = (s: string) => s.replace("{current}", String(current)).replace("{prior}", String(prior));
  const eur = numberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const rate = (fraction: number) => percent(locale, fraction * 100);
  const { incomeTax, usc, autoEnrolment } = ratesByYear[current];
  const pay = 50_000;
  const example = workedExample(pay, current, prior, ratesByYear);
  // ponytail: the sentence has room for four USC bands; reword it if a Budget adds one.
  const answer: Record<string, string | number> = {
    current,
    prior,
    lowRate: rate(incomeTax.standardRate),
    highRate: rate(incomeTax.higherRate),
    band: eur.format(incomeTax.srcop.single),
    credits: eur.format(incomeTax.credits.personalSingle + incomeTax.credits.employeePaye),
    uscExempt: eur.format(usc.exemptionThreshold),
    ...Object.fromEntries(
      usc.bands.flatMap((b, i) => [
        [`usc${i + 1}`, rate(b.rate)],
        [`uscTo${i + 1}`, eur.format(b.upTo)],
      ]),
    ),
    reducedIncome: eur.format(usc.reduced.incomeCeiling),
    reducedAge: usc.reduced.ageThreshold,
    prsiAge: PRSI_EXEMPT_AGE,
    pay: eur.format(pay),
    keep: eur.format(Math.round(example.keep / 10) * 10),
    gain: eur.format(example.gain),
    aeMin: autoEnrolment.minAge,
    aeMax: autoEnrolment.maxAge,
    ae: eur.format(example.autoEnrolment),
  };
  const budgetLabel = toolNames[locale][LATEST_BUDGET.href]?.label ?? LATEST_BUDGET.label;
  return (
    <>
      <PageHero
        image="deskFinance"
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: c.home, href: "/" },
              { label: c.tools },
              { label: t.crumb },
            ]}
          />
        }
        title={t.title}
        lede={years(t.lede)}
      />

      <Container className="py-16 sm:py-20">
        <CalculatorTabs current="/tools/ireland-income-tax" />

        <p className="mb-8 max-w-3xl text-base leading-7 text-ink-body">
          {t.answer.replace(/\{(\w+)\}/g, (raw, key) => String(answer[key] ?? raw))}
        </p>

        <div className="rounded-none border border-line bg-canvas p-5 sm:p-8 lg:p-10">
          <IrelandIncomeTaxCalculator
            ratesByYear={ratesByYear}
            currentYear={current}
            priorYear={prior}
          />
        </div>

        <BudgetNote>
          {current < LATEST_BUDGET.year
            ? t.budgetBefore
            : years(t.budgetAfter).replace("{budget}", budgetLabel)}
        </BudgetNote>
        <ReviewedBy className="mt-2" />
        <GuideLink slug="how-irish-income-tax-works" />

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {t.notes.map((raw) => ({ title: years(raw.title), body: years(raw.body) })).map((note) => (
            <div key={note.title} className="rounded-none border border-line bg-surface p-6">
              <h2 className="font-display text-base font-medium tracking-tight text-ink">
                {note.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">{note.body}</p>
            </div>
          ))}
        </div>
      </Container>

      <ContactCta />
    </>
  );
}
