/* Unit tests for the Budget 2027 personal view.
   Run: node --test app/lib/budget-2027.test.ts   (Node 22.6+ strips types)

   The worked examples are the Department of Finance's ("Budget 2027 Tax Policy
   Changes", 6 Oct 2026). Its PRSI blends the October rate rise, and so does ours
   (see RATES_<year>.prsi). A total can still differ from theirs by a euro. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { compareYears, computeIrishTax } from "./ireland-income-tax.ts";
import {
  EMPTY_PROFILE,
  allMeasures,
  helpToBuy,
  incomeTaxInputFor,
  personalise,
  type BudgetProfile,
  type PersonalLine,
} from "./budget-2027.ts";
import { budgetWords } from "./budget-2027-words.ts";
import { budgetMessages } from "./messages/budget.ts";
import { calcMessages } from "./messages/calc.ts";

const profile = (over: Partial<BudgetProfile>): BudgetProfile => ({ ...EMPTY_PROFILE, ...over });

const amount = (line: PersonalLine | undefined) =>
  line && line.impact.kind === "exact" ? line.impact.amount : NaN;

const byId = (lines: PersonalLine[], id: string) => lines.find((l) => l.id === id);

test("an empty profile shows nothing", () => {
  const r = personalise(EMPTY_PROFILE);
  assert.equal(r.exact.length + r.perUnit.length + r.info.length, 0);
  assert.equal(r.totalPerYear, 0);
  assert.equal(r.totalOnce, 0);
});

test("DoF Example 4: single, €52,000, gains €688", () => {
  const r = personalise(profile({ employee: true, employmentIncome: 52_000 }));
  assert.equal(Math.round(amount(byId(r.exact, "income-tax"))), 766); // €750 income tax + €16 USC
  assert.ok(Math.abs(r.totalPerYear - 688) <= 1, `total ${r.totalPerYear}`);
});

test("DoF Example 3: single, €75,000, renting at €1,700 a month, gains €803", () => {
  const r = personalise(
    profile({ employee: true, employmentIncome: 75_000, renting: true, rentMonthly: 1_700 }),
  );
  assert.equal(Math.round(amount(byId(r.exact, "rent-credit"))), 150);
  assert.ok(Math.abs(r.totalPerYear - 803) <= 1, `total ${r.totalPerYear}`);
});

test("DoF Example 1: minimum wage, 39 hours, €28,697, gains €1,386", () => {
  const r = personalise(
    profile({ employee: true, minimumWage: true, minimumWageHours: 39, employmentIncome: 28_697 }),
  );
  assert.ok(Math.abs(r.totalPerYear - 1_386) <= 2, `total ${r.totalPerYear}`);
});

test("minimum wage with the pay left blank: the rise is still after tax, on pay worked out from the hours", () => {
  const line = (over: Partial<BudgetProfile>) =>
    byId(personalise(profile({ employee: true, minimumWage: true, minimumWageHours: 39, ...over })).exact, "minimum-wage");
  const pay = 39 * 14.15 * 52;
  const blank = line({});
  const typed = line({ employmentIncome: pay });
  assert.equal(amount(blank), amount(typed), "the same as typing that pay");
  assert.equal(Math.round(amount(blank)), 1_179);
  const impact = blank!.impact;
  assert.ok(impact.kind === "exact");
  assert.equal(impact.variant, "payBlank");
  assert.equal(impact.vars?.pay, pay);
  assert.match(impact.detail, /You left your pay blank, so this assumes €28,696 a year/);
  assert.ok(typed!.impact.kind === "exact" && !typed!.impact.detail.includes("blank"));

  const f = { eur: (n: number) => `€${Math.round(n).toLocaleString("en-IE")}`, eur2: (n: number) => `€${n.toFixed(2)}`, num: String, pct: (n: number) => `${n}%` };
  assert.equal(budgetWords(blank!, budgetMessages.en, f).body, impact.detail, "the page says what the module says");
  for (const [locale, t] of Object.entries(budgetMessages)) {
    const { body } = budgetWords(blank!, t, f);
    assert.ok(body.includes("€28,696") && !/[{}]/.test(body), `${locale}: ${body}`);
    assert.ok(!budgetWords(typed!, t, f).body.includes("€28,696"), locale);
  }
});

test("DoF Example 9: one income €55,500 with the Home Carer credit", () => {
  const r = personalise(
    profile({
      employee: true,
      employmentIncome: 55_500,
      married: true,
      homeCarer: true,
      hasChildren: true, childrenUnder12: 4,
    }),
  );
  // Income tax €3,650 → €2,675 (€975) and USC €1,198 → €1,182 (€16).
  assert.equal(Math.round(amount(byId(r.exact, "income-tax"))), 991);
  assert.ok(byId(r.info, "home-carer"), "explains the Home Carer credit");
});

test("the tax lines add up to the engine's take-home change", () => {
  const p = profile({
    employee: true,
    employmentIncome: 64_000,
    married: true,
    spouseIncome: 21_000,
    renting: true,
    rentMonthly: 2_100,
  });
  const r = personalise(p);
  const tax = ["income-tax", "prsi", "rent-credit"].reduce((s, id) => s + amount(byId(r.exact, id)), 0);
  assert.ok(Math.abs(tax - compareYears(incomeTaxInputFor(p), 2027, 2026).delta.annual) < 0.01);
});

test("Help to Buy: lesser of the cap, 10% of the price and tax paid", () => {
  assert.equal(helpToBuy(400_000, 50_000, 35_000), 35_000);
  assert.equal(helpToBuy(320_000, 0, 35_000), 32_000, "10% of the price");
  assert.equal(helpToBuy(400_000, 31_000, 35_000), 31_000, "tax paid");

  const gain = (homePrice: number, taxPaidFourYears = 0) =>
    personalise(profile({ buyingFirstHome: true, homePrice, taxPaidFourYears }));
  assert.equal(amount(byId(gain(400_000).exact, "help-to-buy")), 5_000);
  assert.equal(amount(byId(gain(320_000).exact, "help-to-buy")), 2_000);
  assert.equal(amount(byId(gain(400_000, 31_000).exact, "help-to-buy")), 1_000);
  const tooDear = gain(520_000);
  assert.equal(byId(tooDear.exact, "help-to-buy"), undefined);
  assert.ok(byId(tooDear.info, "help-to-buy"), "explains the €500,000 limit");
  assert.equal(gain(400_000).totalOnce, 5_000, "one-off, not yearly");
  assert.equal(gain(400_000).totalPerYear, 0);
});

test("welfare: €10, €3, €5 and €6 a week, €18 for WFP, €500 once", () => {
  const r = personalise(
    profile({
      welfarePayment: true,
      livingAlone: true,
      fuelAllowance: true,
      workingFamilyPayment: true,
      disabilityPayment: true,
      hasChildren: true, childrenUnder12: 1,
      children12Plus: 1,
    }),
  );
  assert.equal(amount(byId(r.exact, "welfare-rates")), 520);
  assert.equal(amount(byId(r.exact, "living-alone")), 156);
  assert.equal(amount(byId(r.exact, "fuel-allowance")), 140);
  assert.equal(amount(byId(r.exact, "child-support")), 624);
  assert.equal(amount(byId(r.exact, "working-family-payment")), 936);
  assert.equal(amount(byId(r.exact, "cost-of-disability")), 500);
  assert.equal(r.totalPerYear, 520 + 156 + 140 + 624 + 936);
  assert.equal(r.totalOnce, 500);
});

test("per-unit and info lines never enter the totals", () => {
  const r = personalise(
    profile({ diesel: true, dieselLitresPerWeek: 40, smoker: true, packsPerWeek: 5, mightSell: true, funds: true }),
  );
  assert.equal(r.exact.length, 0);
  assert.equal(r.totalPerYear, 0);
  assert.ok(r.perUnit.length >= 2 && r.info.length >= 2);
});

test("fuel: petrol and diesel are separate lines, both can apply", () => {
  const r = personalise(profile({ petrol: true, diesel: true, petrolLitresPerWeek: 60, dieselLitresPerWeek: 60 }));
  const line = (id: string) => {
    const l = r.perUnit.find((x) => x.id === id);
    return l && l.impact.kind === "perUnit" ? l.impact : undefined;
  };
  // Per litre: 25c + €1.28/60 = 27.1c petrol; 30c + €1.48/60 = 32.5c diesel.
  assert.equal(line("petrol")?.change, "27c a litre more");
  assert.equal(line("diesel")?.change, "32c a litre more");
  // A year at 60 litres a week: 60 × 52 × €0.27133 = €847; × €0.32467 = €1,013.
  assert.match(line("petrol")?.estimate ?? "", /€847 a year more/);
  assert.match(line("diesel")?.estimate ?? "", /€1,013 a year more/);
  assert.equal(line("petrol")?.cheaper, false);
  const noUsage = personalise(profile({ petrol: true })).perUnit.find((x) => x.id === "petrol");
  assert.equal(noUsage?.impact.kind === "perUnit" && noUsage.impact.estimate, undefined);
});

test("heating: savings shown per unit, and per year from usage", () => {
  const r = personalise(profile({ heatingOil: true, heatingOilLitresPerYear: 1_500, gas: true, gasKwhPerYear: 11_000 }));
  const oil = r.perUnit.find((x) => x.id === "heating-oil");
  const gas = r.perUnit.find((x) => x.id === "gas");
  assert.ok(oil?.impact.kind === "perUnit" && oil.impact.cheaper);
  assert.match(oil?.impact.kind === "perUnit" ? oil.impact.estimate ?? "" : "", /€65 a year less/); // 1.5 × €43 = €64.50
  assert.match(gas?.impact.kind === "perUnit" ? gas.impact.estimate ?? "" : "", /€32 a year less/);
});

test("only what applies: a renter sees nothing about farms, companies or pensions", () => {
  const r = personalise(profile({ employee: true, employmentIncome: 40_000, renting: true, rentMonthly: 1_500 }));
  const ids = [...r.exact, ...r.perUnit, ...r.info].map((l) => l.id);
  for (const id of ["farm", "company", "welfare-rates", "cgt", "help-to-buy"]) {
    assert.equal(ids.includes(id), false, id);
  }
});

test("timeline: dated lines in order, undated ones last", () => {
  // The student contribution names an academic year, not a date.
  const r = personalise(profile({ smoker: true, heatingOil: true, funds: true, welfarePayment: true, college: true, studentsInCollege: 1 }));
  const dates = r.timeline.filter((t) => t.starts.date).map((t) => t.starts.date as string);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(r.timeline.at(-1)?.starts.label, "2026/27 academic year");
});

test("every measure has a status and a start label; ids are unique", () => {
  const all = allMeasures();
  assert.equal(new Set(all.map((m) => m.id)).size, all.length);
  for (const m of all) {
    assert.ok(m.statusLabel.length > 0, m.id);
    assert.ok(m.starts.label.length > 0, m.id);
    assert.ok(m.summary.length > 0, m.id);
    assert.ok(m.source.url.startsWith("https://"), m.id);
  }
});

/* The planner leaves age blank under 66. Auto-enrolment is the same 1.5% in both
   years, so only take-home moves with age, never the year on year tax lines. */
test("a blank age leaves the income tax, USC and PRSI lines right", () => {
  for (const employmentIncome of [15_000, 20_000, 60_000, 120_000]) {
    const input = incomeTaxInputFor(profile({ employee: true, employmentIncome, renting: true, rentMonthly: 1_000 }));
    const aged = { ...input, age: 35 };
    for (const year of [2026, 2027]) {
      const [a, b] = [computeIrishTax(input, year), computeIrishTax(aged, year)];
      assert.deepEqual([a.incomeTax.netTax, a.usc.total, a.prsi.total], [b.incomeTax.netTax, b.usc.total, b.prsi.total]);
    }
    const annual = (i: typeof input) => compareYears(i, 2027, 2026).delta.annual;
    assert.ok(Math.abs(annual(input) - annual(aged)) < 0.01, String(employmentIncome));
  }
  // Take-home itself does need the age, so the calculator asks for it.
  const sixty = incomeTaxInputFor(profile({ employee: true, employmentIncome: 60_000 }));
  assert.equal(sixty.age, 0);
  assert.equal(Math.round(computeIrishTax({ ...sixty, age: 35 }, 2027).netIncome), 44_701);
});

/* Finance (No. 2) Act 2026 s.31(2) and s.83(24): law, but nothing starts until
   the Minister for Finance makes an order. */
test("only the measures waiting for a ministerial order say so", () => {
  const waiting = allMeasures().filter((m) => m.status === "awaiting-order").map((m) => m.id);
  assert.deepEqual(waiting, ["derelict-property", "investment-account"]);
});

test("no Budget line calls the signed Act a Bill or not yet law, in any language", () => {
  const stale = /\bbill\b|proyecto de ley|projeto de lei|bhille airgeadais|مشروع قانون|not yet law/i;
  for (const [locale, t] of Object.entries(budgetMessages)) {
    assert.deepEqual(Object.keys(t.statuses), Object.keys(budgetMessages.en.statuses), locale);
    assert.ok(!/undefined/.test(allMeasures().map((m) => String(t.statuses[m.status])).join()), locale);
    const { everythingLede, planner, ...rest } = t; // the lede and the gas bill hint use the words correctly
    assert.ok(everythingLede && planner);
    assert.doesNotMatch(JSON.stringify(rest), stale, locale);
    assert.doesNotMatch(calcMessages[locale as keyof typeof calcMessages].budgetStatus, stale, locale);
  }
});

test("the figures handed to the income tax calculator", () => {
  const input = incomeTaxInputFor(
    profile({ employee: true, employmentIncome: 48_000, married: true, spouseIncome: 9_000, homeCarer: true, renting: true, rentMonthly: 1_250, hasChildren: true, childrenUnder12: 2 }),
  );
  assert.equal(input.maritalStatus, "married");
  assert.equal(input.employmentIncome, 48_000);
  assert.equal(input.spouseEmploymentIncome, 9_000);
  assert.equal(input.rentPaid, 15_000);
  assert.equal(input.claimHomeCarerCredit, true);
  assert.equal(input.age, 0, "no invented age");
});

test("Derelict Property Tax shows only for owners of a run-down building", () => {
  const owner = personalise(profile({ derelictProperty: true }));
  assert.ok(owner.info.find((l) => l.id === "derelict-property"));
  assert.equal(owner.timeline[0].starts.date, "2027-09-01");
  const renter = personalise(profile({ renting: true, rentMonthly: 1_000, employee: true, employmentIncome: 40_000 }));
  assert.equal([...renter.exact, ...renter.info].some((l) => l.id === "derelict-property"), false);
});

/* Employer PRSI is in the Social Welfare Act, not the Finance Act the rest of the company row cites. */
test("a company director sees employer PRSI once, under its own Act, and the same money total", () => {
  const worker = { employee: true, employmentIncome: 52_000 };
  const r = personalise(profile({ ...worker, companyDirector: true }));
  const without = personalise(profile(worker));
  assert.ok(Math.abs(r.totalPerYear - 688) <= 1, `total ${r.totalPerYear}`); // DoF Example 4, as before the split
  assert.deepEqual([r.totalPerYear, r.totalOnce], [without.totalPerYear, without.totalOnce]);

  const naming = [...r.exact, ...r.perUnit, ...r.info].filter((l) => /employer PRSI/i.test(l.title + JSON.stringify(l.impact)));
  assert.deepEqual(naming.map((l) => l.id), ["employer-prsi"]);
  assert.equal(naming[0].status, "welfare-act");
  assert.match(naming[0].source.label, /Social Welfare Act 2026/);
  assert.equal(naming[0].starts.date, "2027-01-01");
  assert.doesNotMatch(allMeasures().find((m) => m.id === "company")?.summary ?? "", /PRSI/);
});

test("the student contribution is in effect without naming an Act", () => {
  const m = allMeasures().find((x) => x.id === "student-contribution");
  assert.equal(m?.status, "in-effect");
  assert.doesNotMatch(m?.statusLabel ?? "", /law|act\b/i);
});

/* A measure missing from a language would fall back to English without failing. */
test("every language has every measure", () => {
  const ids = allMeasures().map((m) => m.id).sort();
  for (const [locale, t] of Object.entries(budgetMessages)) {
    assert.deepEqual(Object.keys(t.measures).sort(), ids, locale);
  }
});
