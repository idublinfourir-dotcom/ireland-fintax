import type { Metadata } from "next";
import { ReviewedBy } from "../../components/reviewed-by";
import { GuideLink } from "../../components/guide-link";
import { Breadcrumbs, BudgetNote, Container, PageHero } from "../../components/ui";
import { ContactCta } from "../../components/sections";
import { PersonalTabs } from "../../components/tool-tabs";
import { IrelandMortgageCalculator } from "../../components/ireland-mortgage-calculator";
import { getMortgageData } from "../../lib/mortgage-data";
import { getMessages, getT } from "../../lib/messages";
import { mortgageMessages } from "../../lib/messages/mortgage";
import { calcMessages } from "../../lib/messages/calc";
import { toolNames } from "../../lib/messages/tool-names";
import { LocaleLink } from "../../components/locale-link";
import { localDate } from "../../lib/i18n";

/* Same order as t.outside.items. */
const OUTSIDE_LINKS = ["https://localauthorityhomeloan.ie/", "https://creditunionmortgage.ie/our-mortgage/"];

export async function generateMetadata(): Promise<Metadata> {
  return (await getT(mortgageMessages)).meta;
}


export default async function IrelandMortgagePage() {
  const { locale } = await getMessages();
  const t = await getT(mortgageMessages);
  const c = await getT(calcMessages);
  const stampDuty = (await getT(toolNames))["/personal/stamp-duty"];
  const { products, policy, ratesAsOf } = await getMortgageData();

  return (
    <>
      <PageHero
        image="deskFinance"
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: c.home, href: "/" },
              { label: t.crumbHub, href: "/personal/mortgage" },
              { label: t.crumb },
            ]}
          />
        }
        title={t.title}
        lede={t.lede.replace("{date}", localDate(locale, ratesAsOf))}
      />

      <Container className="py-16 sm:py-20">
        <PersonalTabs current="/personal/mortgage" />

        <div className="rounded-none border border-line bg-canvas p-6 sm:p-8 lg:p-10">
          <IrelandMortgageCalculator
            products={products}
            policy={policy}
            ratesAsOf={ratesAsOf}
          />
        </div>

        <section className="mt-6 rounded-none border border-line bg-surface p-6">
          <h2 className="font-display text-base font-medium tracking-tight text-ink">{t.outside.title}</h2>
          <ul className="mt-3 space-y-3 text-sm leading-6 text-muted">
            {t.outside.items.map((item, i) => (
              <li key={item.title}>
                <a
                  href={OUTSIDE_LINKS[i]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary-600 transition-colors duration-200 hover:text-primary-500"
                >
                  {item.title}
                </a>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            {t.outside.checked.replace("{date}", localDate(locale, "December 2026"))}
          </p>
        </section>

        <p className="mt-6 text-sm leading-6">
          <LocaleLink
            locale={locale}
            href="/personal/stamp-duty"
            className="font-semibold text-primary-600 transition-colors duration-200 hover:text-primary-500"
          >
            {stampDuty.desc} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>
          </LocaleLink>
        </p>
        <BudgetNote>{t.budgetNote}</BudgetNote>
        <ReviewedBy className="mt-2" />
        <GuideLink slug="how-much-can-you-borrow-mortgage-rules" />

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
