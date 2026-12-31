/* Unit tests for the mortgage comparison: the High Value minimum-loan rule
   and the integrity of the static rate snapshot (the fallback when the
   database is unreachable).
   Run: node --test app/lib/ireland-mortgage.test.ts */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  BERS,
  LENDER_PRODUCTS,
  compareProducts,
  formatBands,
  lenderRatePage,
  parseBands,
  type Ber,
  type ComparisonInput,
  type LenderProduct,
} from "./ireland-mortgage.ts";
import { changes, parseProduct } from "../admin/mortgage-rates/parse-product.ts";
import { cpuMs } from "./cpu-time.ts";
import { plural } from "./i18n.ts";
import { mortgageMessages, productName } from "./messages/mortgage.ts";

const input = (loanAmount: number): ComparisonInput => ({
  productType: "first-time",
  propertyValue: Math.round(loanAmount / 0.8),
  loanAmount,
  termYears: 30,
  age: 30,
  income: 200_000,
  ber: "B",
});

const ids = (loan: number) => compareProducts(input(loan)).quotes.map((q) => String(q.product.id));

test("High Value rates are hidden below their minimum loan", () => {
  const under = ids(249_999);
  assert.ok(!under.some((id) => id.includes("hvm")));
  assert.ok(under.includes("boi-3f"), "ordinary rates still show");
});

test("High Value rates show from exactly their minimum loan", () => {
  const at250 = ids(250_000);
  for (const id of ["boi-hvm-1f", "boi-hvm-4f", "boi-hvm-5f", "boi-hvm-7f", "aib-hvm-4f", "ptsb-hvm-3f", "ptsb-hvm-green-5f"]) {
    assert.ok(at250.includes(id), id);
  }
  assert.ok(!at250.includes("avant-hvm-4f"), "Avant's needs €300,000");
  assert.ok(ids(300_000).includes("avant-hvm-4f"));
});

test("High Value rates are never offered on buy-to-let", () => {
  const btl = compareProducts({ ...input(400_000), productType: "investment", propertyValue: 600_000 });
  assert.ok(!btl.quotes.some((q) => q.product.name.includes("High Value")));
});

test("snapshot rows are plausible and consistent", () => {
  const seen = new Set<string>();
  for (const p of LENDER_PRODUCTS) {
    const id = String(p.id);
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
    assert.ok(p.ratePercent >= 0.5 && p.ratePercent <= 15, id);
    assert.ok(p.aprcPercent >= 0.5 && p.aprcPercent <= 20, id);
    assert.ok(p.maxLtv >= 0.5 && p.maxLtv <= 1, id);
    assert.equal(p.cashback != null, p.cashbackPercent != null, `${id}: badge and cashback % disagree`);
    // A High Value name always carries its minimum, and those rates pay no cashback.
    if (/\(High Value\)$/.test(p.name)) assert.ok(p.minLoan != null, id);
    if (p.name.endsWith("(High Value)")) assert.equal(p.cashbackPercent, undefined, id);
    if (p.minLoan != null) assert.ok(p.minLoan > 0, id);
    if (p.bands) {
      // The admin form's own rules: plausible, sorted, main rate among the lines.
      assert.deepEqual(parseBands(formatBands(p.bands), p.ratePercent), p.bands, id);
      assert.ok(
        p.bands.some(
          (b) =>
            b.maxLtv === p.maxLtv &&
            b.ratePercent === p.ratePercent &&
            b.aprcPercent === p.aprcPercent &&
            b.revertRatePercent === p.revertRatePercent,
        ),
        `${id}: top-level rate is not one of its bands`,
      );
    }
  }
});

test("comparison stays fast over the whole snapshot", () => {
  const start = cpuMs();
  for (let i = 0; i < 2_000; i++) compareProducts(input(200_000 + i * 100));
  const ms = cpuMs() - start;
  // 75 products x 2,000 runs; budget is generous for slow CI runners.
  assert.ok(ms < 1_500, `took ${ms.toFixed(0)}ms`);
});

/* ---------- the buyer's own rate ---------- */

const at = (loanAmount: number, propertyValue: number, over: Partial<ComparisonInput> = {}) =>
  compareProducts({ ...input(loanAmount), propertyValue, ...over });
const find = (r: ReturnType<typeof compareProducts>, id: string) => r.quotes.find((q) => q.product.id === id);
const rateOf = (id: string, loan: number, value: number, over?: Partial<ComparisonInput>) =>
  find(at(loan, value, over), id)?.product.ratePercent;

test("a loan exactly on a band edge gets the lower band, one euro more does not", () => {
  assert.equal(rateOf("ptsb-4f", 300_000, 500_000), 3.2);
  assert.equal(rateOf("ptsb-4f", 300_001, 500_000), 3.45);
  assert.equal(rateOf("ptsb-4f", 400_000, 500_000), 3.45);
  assert.equal(rateOf("ptsb-4f", 400_001, 500_000), 3.7);
});

test("PTSB 4 year at 59.5% loan-to-value is 3.20%, with its own APRC and revert rate", () => {
  const q = find(at(250_000, 420_000), "ptsb-4f");
  assert.ok(q);
  assert.equal(q.product.ratePercent, 3.2);
  assert.equal(q.product.aprcPercent, 4.04);
  assert.equal(q.monthly, 1081.17);
  assert.deepEqual(q.phases.map((p) => p.ratePercent), [3.2, 4.4]);
});

test("Bank of Ireland is priced by BER letter, exempt dearest", () => {
  const rates = BERS.map((ber) => rateOf("boi-5f", 300_000, 400_000, { ber }));
  assert.deepEqual(rates, [3.9, 3.95, 4, 4.05, 4.1, 4.15, 4.2, 4.25]);
});

test("green rates need A or B, and GreenA needs A", () => {
  const shown = (id: string) => BERS.filter((ber: Ber) => rateOf(id, 300_000, 400_000, { ber }) != null);
  assert.deepEqual(shown("aib-green-5f"), ["A", "B"]);
  assert.deepEqual(shown("aib-greena-3f"), ["A"]);
  assert.deepEqual(shown("aib-3f"), BERS);
});

test("above the 90% limit the top band is still quoted", () => {
  assert.equal(rateOf("ptsb-4f", 380_000, 400_000), 3.7);
  assert.equal(rateOf("boi-5f", 380_000, 400_000, { ber: "X" }), 4.25);
});

test("a product without bands is quoted as it stands", () => {
  const row: LenderProduct = {
    id: "db", lender: "L", name: "3 Year Fixed", rateType: "fixed-3", ratePercent: 4, aprcPercent: 4.2,
    maxLtv: 0.9, revertRatePercent: 4.5, audience: ["first-time"],
  };
  for (const loan of [100_000, 360_000]) {
    const { quotes } = compareProducts({ ...input(loan), propertyValue: 400_000, ber: "X" }, [row]);
    assert.equal(quotes.length, 1);
    assert.equal(quotes[0].product, row);
  }
});

test("a product whose bands do not cover the buyer is not offered", () => {
  const row = { ...LENDER_PRODUCTS.find((p) => p.id === "ptsb-4f")!, bands: [{ maxLtv: 0.6, ratePercent: 3.2, aprcPercent: 4 }] };
  assert.equal(compareProducts({ ...input(300_000), propertyValue: 400_000 }, [row]).quotes.length, 0);
});

test("cash offers: Haven's minimum loan, the switcher sum, and percent offers", () => {
  const cash = (id: string, loan: number, productType: ComparisonInput["productType"]) =>
    find(at(loan, 600_000, { productType }), id)?.cashbackValue;
  assert.equal(cash("haven-3f", 250_000, "first-time"), 5_000);
  assert.equal(cash("haven-3f", 249_999, "first-time"), 0);
  assert.equal(cash("haven-3f", 249_999, "switch"), 3_000);
  assert.equal(cash("haven-3f", 250_000, "switch"), 5_000);
  assert.equal(cash("aib-3f", 300_000, "switch"), 3_000);
  assert.equal(cash("aib-3f", 300_000, "trading-up"), 0);
  assert.equal(cash("ebs-3f", 300_000, "first-time"), 6_000);
  assert.equal(cash("moco-3f", 300_000, "first-time"), 1_500);
});

/* ---------- the admin form ---------- */

test("bands parse from text in any order, and format back", () => {
  const text = "90 | 3.7 | 4.43 | 4.7\r\n\n 60|3.2|4.04|4.4 \n80 | 3.45 | 4.21";
  const bands = parseBands(text, 3.7);
  assert.deepEqual(bands, [
    { maxLtv: 0.6, ratePercent: 3.2, aprcPercent: 4.04, revertRatePercent: 4.4 },
    { maxLtv: 0.8, ratePercent: 3.45, aprcPercent: 4.21 },
    { maxLtv: 0.9, ratePercent: 3.7, aprcPercent: 4.43, revertRatePercent: 4.7 },
  ]);
  assert.equal(formatBands(bands as Exclude<typeof bands, string>), "60 | 3.2 | 4.04 | 4.4\n80 | 3.45 | 4.21\n90 | 3.7 | 4.43 | 4.7");
  assert.deepEqual(parseBands("90 | 4 | 4.2 | | a", 4), [{ maxLtv: 0.9, ber: "A", ratePercent: 4, aprcPercent: 4.2 }]);
  assert.deepEqual(parseBands(" \n ", 4), []);
});

test("bad or hostile band text is refused with the line named", () => {
  const good = "90 | 4 | 4.2";
  for (const [line, why] of [
    ["90 | 4", /line 2: expected/],
    ["90 | 4 | 4.2 | 4.5 | A | x", /line 2: expected/],
    ["9 | 4 | 4.2", /line 2: LTV/],
    ["80 | 35 | 4.2", /line 2: rate looks/],
    ["80 | 3,5 | 4.2", /line 2: rate looks/],
    ["80 | 1e1 | 4.2", /line 2: rate looks/],
    ["80 | 0x5 | 4.2", /line 2: rate looks/],
    ["80 | -4 | 4.2", /line 2: rate looks/],
    ["80 | 4 | NaN", /line 2: APRC/],
    ["80 | 4 | 4.2 | Infinity", /line 2: rate after fixed/],
    ["80 | 4 | 4.2 | | B3", /line 2: BER letter must/],
    ["80 | 4 | 4.2 | | <script>", /line 2: BER letter must/],
    ["80 | 4 | 4.2 | | A", /line 2: give a BER letter/],
    ["90 | 4.1 | 4.3", /line 2: the same LTV/],
    ['{"$gt": ""}', /line 2: expected/],
  ] as const) {
    assert.match(String(parseBands(`${good}\n${line}`, 4)), why, line);
  }
  assert.match(String(parseBands(good, 3.9)), /main interest rate \(3.9\) must be one of the lines/);
  assert.match(String(parseBands(Array(21).fill(good).join("\n"), 4)), /at most 20 lines/);
  const start = cpuMs();
  parseBands(`${"9".repeat(500_000)}x | ${" |".repeat(200_000)}`, 4);
  assert.ok(cpuMs() - start < 500, "a huge paste must not hang the server");
});

const form = (over: Record<string, string> = {}) => {
  const f = new FormData();
  const fields = {
    lender: "PTSB", name: "4 Year Fixed", rate_type: "fixed-4", rate_percent: "3.7", aprc_percent: "4.43",
    max_ltv_percent: "90", audience: "switch", active: "on", ...over,
  };
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

test("the admin form gives the document that is saved", () => {
  const saved = parseProduct(form({ bands: "90 | 3.7 | 4.43 | 4.7", cashback_min_loan: "250000", switcher_cash: "3000" }));
  assert.deepEqual(saved, {
    lender: "PTSB", name: "4 Year Fixed", rateType: "fixed-4", ratePercent: 3.7, aprcPercent: 4.43, maxLtv: 0.9,
    green: false, cashback: null, revertRatePercent: null, cashbackPercent: null, cashbackFlat: null, minLoan: null,
    cashbackMinLoan: 250_000, switcherCash: 3_000,
    bands: [{ maxLtv: 0.9, ratePercent: 3.7, aprcPercent: 4.43, revertRatePercent: 4.7 }],
    details: null, audience: ["switch"], active: true,
  });
  const empty = parseProduct(form({ bands: "", cashback_min_loan: "", switcher_cash: "" }));
  assert.ok(typeof empty !== "string");
  assert.deepEqual([empty.bands, empty.cashbackMinLoan, empty.switcherCash], [null, null, null]);
});

test("the admin form refuses implausible values", () => {
  for (const [over, why] of [
    [{ switcher_cash: "300000" }, /Switcher cash/],
    [{ switcher_cash: "abc" }, /Switcher cash/],
    [{ cashback_min_loan: "-1" }, /Cashback minimum loan/],
    [{ rate_percent: "3.8", bands: "90 | 3.7 | 4.43" }, /main interest rate/],
    [{ bands: "90 | 37 | 4.43" }, /line 1: rate looks/],
  ] as const) {
    assert.match(String(parseProduct(form(over))), why);
  }
});

test("the change log shows bands as lines, and nothing when they did not change", () => {
  const before = { ratePercent: 3.7, bands: [{ maxLtv: 0.9, ratePercent: 3.7, aprcPercent: 4.43 }] };
  const after = { ratePercent: 3.7, bands: [{ maxLtv: 0.9, ratePercent: 3.7, aprcPercent: 4.5 }] };
  assert.deepEqual(changes(before, after), [{ field: "bands", from: "90 | 3.7 | 4.43", to: "90 | 3.7 | 4.5" }]);
  assert.deepEqual(changes(before, structuredClone(before)), []);
  // A row saved before bands existed has no such field.
  assert.deepEqual(changes({ ratePercent: 3.7 }, { ratePercent: 3.7, bands: null, switcherCash: null }), []);
});

/* ---------- lender links and names ---------- */

test("every lender in the snapshot has a link to its own rates page", () => {
  for (const p of LENDER_PRODUCTS) assert.match(lenderRatePage(p) ?? "", /^https:\/\//, p.lender);
  const [home, buyToLet] = ["ics-3f", "ics-btl-var"].map((id) => lenderRatePage(LENDER_PRODUCTS.find((p) => p.id === id)!));
  assert.match(home!, /owner-occupier/);
  assert.match(buyToLet!, /buy-to-let/);
});

test("a lender name we do not know gives no link, whatever it says", () => {
  for (const lender of ["", "aib", "constructor", "__proto__", "javascript:alert(1)", "https://example.com"]) {
    assert.equal(lenderRatePage({ lender, audience: ["first-time"] }), undefined, lender);
  }
});

test("product names and the first payment use the right plural", () => {
  const { es, pt, ga, ar, en } = mortgageMessages;
  assert.equal(productName("es", "1 Year Fixed", es), "Fijo 1 año");
  assert.equal(productName("pt", "Buy-to-Let 1 Year Fixed", pt), "Para alugar: Fixa 1 ano");
  assert.equal(productName("ga", "3 Year Fixed Green", ga), `${ga.rateTypes["fixed-3"]} (${ga.products.green})`);
  assert.equal(productName("ar", "2 Year Fixed", ar), ar.rateTypes["fixed-2"]);
  assert.equal(productName("es", "6 Year Fixed", es), "Fijo 6 años"); // no tab for 6 years
  assert.equal(productName("en", "3 Year Fixed", en), "3 Year Fixed");
  assert.equal(productName("es", "Something New", es), "Something New");
  assert.equal(plural("en", 1, en.monthlyFirst), "monthly, first year");
  assert.equal(plural("es", 1, es.monthlyFirst), "al mes, el primer año");
  assert.equal(plural("es", 3, es.monthlyFirst), "al mes, primeros 3 años");
  assert.equal(plural("ga", 3, ga.monthlyFirst), "sa mhí, an chéad 3 bliana");
  assert.equal(plural("ar", 2, ar.monthlyFirst), "شهريًا، أول سنتين");
});
