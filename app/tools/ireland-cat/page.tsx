import type { Metadata } from "next";
import { ReviewedBy } from "../../components/reviewed-by";
import { Breadcrumbs, BudgetNote, Container, PageHero } from "../../components/ui";
import { ContactCta } from "../../components/sections";
import { CalculatorTabs } from "../../components/tool-tabs";
import { IrelandCatCalculator } from "../../components/ireland-cat-calculator";
import { CAT_AGGREGATION_FROM, CAT_LAST_REVIEWED, CAT_THRESHOLDS_FROM } from "../../lib/ireland-cat";
import { getCatData } from "../../lib/cat-data";
import { getMessages, getT } from "../../lib/messages";
import { catMessages } from "../../lib/messages/cat";
import { calcMessages } from "../../lib/messages/calc";
import { localDate, numberFormat, percent } from "../../lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return (await getT(catMessages)).meta;
}


export default async function IrelandCatPage() {
  const { locale } = await getMessages();
  const t = await getT(catMessages);
  const c = await getT(calcMessages);
  const { config } = await getCatData();
  const eur = numberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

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
        lede={t.lede.replace("{date}", localDate(locale, CAT_LAST_REVIEWED))}
      />

      <Container className="py-16 sm:py-20">
        <CalculatorTabs current="/tools/ireland-cat" />

        <p className="mb-8 max-w-3xl text-base leading-7 text-ink-body">
          {t.shortAnswer
            .replace("{from}", localDate(locale, CAT_THRESHOLDS_FROM))
            .replace("{a}", eur.format(config.thresholds.groupA))
            .replace("{b}", eur.format(config.thresholds.groupB))
            .replace("{c}", eur.format(config.thresholds.groupC))
            .replace("{since}", localDate(locale, CAT_AGGREGATION_FROM))
            .replace("{rate}", percent(locale, config.ratePercent))}
        </p>

        <div className="rounded-none border border-line bg-canvas p-6 sm:p-8 lg:p-10">
          <IrelandCatCalculator config={config} />
        </div>

        <BudgetNote>{t.budgetNote}</BudgetNote>
        <ReviewedBy className="mt-2" />

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {t.notes.map((note) => (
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
