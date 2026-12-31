/* ──────────────────────────────────────────────────────────────────────────
   Ireland mortgage repayments engine: mortgages.ie-style comparison.
   Pure functions + a static lender-rate snapshot: no React, no I/O.
   The UI (ireland-mortgage-calculator.tsx) imports these so the figures
   stay in one auditable place.

   Live products and policy come from MongoDB (mortgage_products /
   mortgage_settings, editable in /admin/mortgage-rates: see
   mortgage-data.ts). LENDER_PRODUCTS and DEFAULT_POLICY below are the
   seed data and the fallback when the DB is unreachable. Monthly
   payments use the standard annuity formula, which reproduces the
   mortgages.ie calculator exactly (e.g. €200,000 @ 3.2% over 30 years
   → €864.93/month).
   ────────────────────────────────────────────────────────────────────────── */

export const RATES_AS_OF = "December 2026";

/* ---------- product / applicant types ---------- */

export type ProductType = "first-time" | "trading-up" | "switch" | "investment";

export const PRODUCT_TYPES: { value: ProductType; label: string }[] = [
  { value: "first-time", label: "First Time Buyer" },
  { value: "trading-up", label: "Trading up" },
  { value: "switch", label: "Switch" },
  { value: "investment", label: "Investment Property" },
];

export type RateType =
  | "variable"
  | "fixed-1"
  | "fixed-2"
  | "fixed-3"
  | "fixed-4"
  | "fixed-5"
  | "fixed-7"
  | "fixed-10"
  | "fixed-full";

export const RATE_TYPE_LABELS: Record<RateType, string> = {
  variable: "Variable",
  "fixed-1": "1 Yr Fixed",
  "fixed-2": "2 Yr Fixed",
  "fixed-3": "3 Yr Fixed",
  "fixed-4": "4 Yr Fixed",
  "fixed-5": "5 Yr Fixed",
  "fixed-7": "7 Yr Fixed",
  "fixed-10": "10 Yr Fixed",
  "fixed-full": "Full-term Fixed",
};

/* Tab order on the results screen (mirrors mortgages.ie). */
export const RATE_TYPE_TABS: RateType[] = [
  "variable",
  "fixed-1",
  "fixed-2",
  "fixed-3",
  "fixed-4",
  "fixed-5",
  "fixed-7",
  "fixed-10",
  "fixed-full",
];

/** Years the initial rate is locked for: "fixed-3" → 3, full-term → whole term. */
export function fixedYearsFor(rateType: RateType, termYears: number): number {
  if (rateType === "variable") return 0;
  if (rateType === "fixed-full") return termYears;
  return Math.min(termYears, Number(rateType.slice("fixed-".length)));
}

/* ---------- lender rate snapshot ---------- */

/* Each lender's own rates page, by the lender name the rows carry (read
   31 Dec 2026). ICS keeps its buy-to-let rates on a second page. */
const RATE_PAGES = new Map<string, { url: string; buyToLet?: string }>([
  ["AIB", { url: "https://www.aib.ie/our-products/mortgages/mortgage-interest-rates" }],
  ["Avant Money", { url: "https://www.avantmoney.ie/mortgages/products-and-rates" }],
  ["Bank of Ireland", { url: "https://personalbanking.bankofireland.com/borrow/mortgages/mortgage-interest-rates/" }],
  ["EBS", { url: "https://www.ebs.ie/mortgages/mortgage-interest-rates" }],
  ["Haven (AIB Group)", { url: "https://www.havenmortgages.ie/mortgage-centre/mortgage-rates" }],
  ["ICS Mortgages", {
    url: "https://www.icsmortgages.ie/mortgages/owner-occupier-rates",
    buyToLet: "https://www.icsmortgages.ie/mortgages/buy-to-let-rates",
  }],
  ["MoCo", { url: "https://www.moco.ie/moco/our-rates" }],
  ["Núa", { url: "https://nuamoney.com/mortgage-rates" }],
  ["PTSB", { url: "https://www.ptsb.ie/mortgages/mortgage-interest-rates/" }],
]);

/** The lender's own page for this product's rate. Undefined: a lender not listed above. */
export function lenderRatePage(product: Pick<LenderProduct, "lender" | "audience">): string | undefined {
  const page = RATE_PAGES.get(product.lender);
  return (product.audience.includes("investment") && page?.buyToLet) || page?.url;
}

/** BER letter, the same on old (A1 to G) and new (A0 to G) certificates. "X": exempt, or not known. */
export type Ber = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "X";
export const BERS: Ber[] = ["A", "B", "C", "D", "E", "F", "G", "X"];

/** One price of a product that varies by loan-to-value or by BER letter. */
export interface RateBand {
  maxLtv: number;
  /** Absent: the same for every BER. */
  ber?: Ber;
  ratePercent: number;
  aprcPercent: number;
  /** Absent: the product's own revert rate, if it has one. */
  revertRatePercent?: number;
}

export interface LenderProduct {
  id: string | number;
  lender: string;
  name: string;
  rateType: RateType;
  /** Nominal annual rate, e.g. 3.2 for 3.2%. */
  ratePercent: number;
  /** Annual Percentage Rate of Charge, e.g. 3.9 for 3.9%. */
  aprcPercent: number;
  /** Maximum loan-to-value this rate is available at (0.9 = 90%). */
  maxLtv: number;
  /** Green mortgage: requires an energy-efficient home (BER A or B). */
  green?: boolean;
  /** Lender incentive shown as a badge, e.g. "2% cashback". */
  cashback?: string;
  /** Variable rate the loan rolls to when the fixed period ends (e.g. 4.15).
      Absent → the product rate is assumed for the whole term. */
  revertRatePercent?: number;
  /** Structured cashback: % of the loan paid at drawdown (e.g. 2 for 2%). */
  cashbackPercent?: number;
  /** Flat euro cashback (e.g. 5000 for a €5,000 offer). */
  cashbackFlat?: number;
  /** Smallest loan the flat cashback is paid on. */
  cashbackMinLoan?: number;
  /** Euro paid to switchers instead, when it beats the cashback above. */
  switcherCash?: number;
  /** Smallest loan the rate is offered on (High Value rates: 250000). */
  minLoan?: number;
  /** Longer offer description shown in the per-product details view. */
  details?: string;
  /** Lowest loan-to-value first. The rates above are then one of these, the
      one shown where no buyer is known (home page, admin list). Absent: one
      rate for everyone. */
  bands?: RateBand[];
  /** Which buyer types the product is open to. */
  audience: ProductType[];
}

const OWNER_OCCUPIER: ProductType[] = ["first-time", "trading-up", "switch"];

const band = (
  maxLtv: number,
  ratePercent: number,
  aprcPercent: number,
  revertRatePercent?: number,
  ber?: Ber,
): RateBand => ({
  maxLtv,
  ratePercent,
  aprcPercent,
  ...(revertRatePercent != null && { revertRatePercent }),
  ...(ber && { ber }),
});

/* The December 2026 snapshot: every rate and band read on the lenders' own
   pages on 31 Dec 2026. The top-level rate of a row is its top LTV band, or
   the BER G rate at Bank of Ireland; `bands` holds the rest. Before that, the
   November 2026 snapshot (17 Nov 2026: every term AIB, Haven, Avant and
   Bank of Ireland offer, read live; PTSB (effective 22 Oct) and ICS (correct
   as at 1 Nov) from pages the owner pasted; High Value rows carry `minLoan`. Re-checked
   16 Nov 2026: Avant, Bank of Ireland
   and Haven live, AIB and PTSB from archived copies of 1 and 2 Nov, ICS from
   its own rates page, correct as at 1 Nov). Before that, the
   October 2026 snapshot: the live rows as re-checked on the lenders' own
   pages on 28 Oct 2026. Withdrawn products are hidden in the database, not listed here. */
export const LENDER_PRODUCTS: LenderProduct[] = [
  // ── Green fixed ──
  {
    id: "haven-green-4f",
    lender: "Haven (AIB Group)",
    name: "4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 3.2,
    aprcPercent: 3.9,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.15,
    details: "Green rate for homes rated BER A or B. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-green-5f",
    lender: "AIB",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 3.4,
    aprcPercent: 3.97,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.15,
    details: "Green rate for homes rated BER A or B. 3.40% above 80% loan-to-value; 3.30% from 50% to 80%, 3.20% at 50% or less. APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.2, 3.63, 3.75),
      band(0.8, 3.3, 3.8, 3.95),
      band(0.9, 3.4, 3.97, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-green-2f",
    lender: "AIB",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 3.35,
    aprcPercent: 4.11,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.15,
    details: "Green rate for homes rated BER A or B. 3.35% above 80% loan-to-value; 3.25% from 50% to 80%, 3.15% at 50% or less. APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.15, 3.73, 3.75),
      band(0.8, 3.25, 3.92, 3.95),
      band(0.9, 3.35, 4.11, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  // ── AIB (aib.ie rate table, read 17 Nov 2026; top LTV band shown) ──
  {
    id: "aib-1f",
    lender: "AIB",
    name: "1 Year Fixed",
    rateType: "fixed-1",
    ratePercent: 3.5,
    aprcPercent: 4.19,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "3.50% above 80% loan-to-value; 3.40% from 50% to 80%, 3.30% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.3, 3.79, 3.75),
      band(0.8, 3.4, 3.99, 3.95),
      band(0.9, 3.5, 4.19, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-2f",
    lender: "AIB",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 3.55,
    aprcPercent: 4.14,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "3.55% above 80% loan-to-value; 3.45% from 50% to 80%, 3.35% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.35, 3.77, 3.75),
      band(0.8, 3.45, 3.96, 3.95),
      band(0.9, 3.55, 4.14, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-3f",
    lender: "AIB",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 3.7,
    aprcPercent: 4.14,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "3.70% above 80% loan-to-value; 3.60% from 50% to 80%, 3.50% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.5, 3.77, 3.75),
      band(0.8, 3.6, 3.95, 3.95),
      band(0.9, 3.7, 4.14, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-4f",
    lender: "AIB",
    name: "4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 3.75,
    aprcPercent: 4.12,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "3.75% above 80% loan-to-value; 3.65% from 50% to 80%, 3.55% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.55, 3.77, 3.75),
      band(0.8, 3.65, 3.94, 3.95),
      band(0.9, 3.75, 4.12, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-5f",
    lender: "AIB",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 3.85,
    aprcPercent: 4.13,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "3.85% above 80% loan-to-value; 3.75% from 50% to 80%, 3.65% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.65, 3.79, 3.75),
      band(0.8, 3.75, 3.96, 3.95),
      band(0.9, 3.85, 4.13, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-7f",
    lender: "AIB",
    name: "7 Year Fixed",
    rateType: "fixed-7",
    ratePercent: 4.05,
    aprcPercent: 4.19,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "4.05% above 80% loan-to-value; 3.95% from 50% to 80%, 3.85% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.85, 3.88, 3.75),
      band(0.8, 3.95, 4.04, 3.95),
      band(0.9, 4.05, 4.19, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-10f",
    lender: "AIB",
    name: "10 Year Fixed",
    rateType: "fixed-10",
    ratePercent: 4.2,
    aprcPercent: 4.27,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "4.20% above 80% loan-to-value; 4.10% from 50% to 80%, 4.00% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 4, 3.99, 3.75),
      band(0.8, 4.1, 4.13, 3.95),
      band(0.9, 4.2, 4.27, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-hvm-4f",
    lender: "AIB",
    name: "4 Year Fixed (High Value)",
    rateType: "fixed-4",
    ratePercent: 3.25,
    aprcPercent: 3.97,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    minLoan: 250000,
    details: "Higher Value rate for loans of €250,000 or more. 3.25% above 80% loan-to-value; 3.20% from 50% to 80%, 3.15% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). APRC on a 30-year term. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.15, 3.65, 3.75),
      band(0.8, 3.2, 3.81, 3.95),
      band(0.9, 3.25, 3.97, 4.15),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  // ── Haven (havenmortgages.ie, read 17 Nov 2026) ──
  {
    id: "haven-1f",
    lender: "Haven (AIB Group)",
    name: "1 Year Fixed",
    rateType: "fixed-1",
    ratePercent: 3.55,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-2f",
    lender: "Haven (AIB Group)",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 3.6,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-3f",
    lender: "Haven (AIB Group)",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 3.75,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-5f",
    lender: "Haven (AIB Group)",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 3.9,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-7f",
    lender: "Haven (AIB Group)",
    name: "7 Year Fixed",
    rateType: "fixed-7",
    ratePercent: 4.1,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-10f",
    lender: "Haven (AIB Group)",
    name: "10 Year Fixed",
    rateType: "fixed-10",
    ratePercent: 4.25,
    aprcPercent: 4.4,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to Haven's variable rate (4.15% above 80% loan-to-value). APRC on a €100,000 loan over 20 years. €5,000 cashback on loans of €250,000 or more; €3,000 for smaller loans that switch to Haven.",
    cashbackFlat: 5000,
    cashbackMinLoan: 250000,
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  // ── Avant Money (correct as of 10 Nov 2026) ──
  {
    id: "avant-3f",
    lender: "Avant Money",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 3.7,
    aprcPercent: 3.97,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 3.95,
    cashbackPercent: 2,
    details: "3.70% above 80% loan-to-value; 3.45% at 80% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less). 2% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.45, 3.74, 3.75),
      band(0.7, 3.45, 3.74, 3.75),
      band(0.8, 3.45, 3.89, 3.95),
      band(0.9, 3.7, 3.97, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-4f",
    lender: "Avant Money",
    name: "4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 3.7,
    aprcPercent: 3.94,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 3.95,
    cashbackPercent: 2,
    details: "3.70% above 80% loan-to-value; 3.40% at 80% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less). 2% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.4, 3.7, 3.75),
      band(0.7, 3.4, 3.7, 3.75),
      band(0.8, 3.4, 3.82, 3.95),
      band(0.9, 3.7, 3.94, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-5f",
    lender: "Avant Money",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 3.7,
    aprcPercent: 3.92,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 3.95,
    cashbackPercent: 2,
    details: "3.70% above 80% loan-to-value; 3.45% at 80% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less). 2% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.45, 3.69, 3.75),
      band(0.7, 3.45, 3.69, 3.75),
      band(0.8, 3.45, 3.8, 3.95),
      band(0.9, 3.7, 3.92, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-7f",
    lender: "Avant Money",
    name: "7 Year Fixed",
    rateType: "fixed-7",
    ratePercent: 3.95,
    aprcPercent: 4.05,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 3.95,
    cashbackPercent: 2,
    details: "3.95% above 80% loan-to-value; 3.80% at 80% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less). 2% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.8, 3.87, 3.75),
      band(0.7, 3.8, 3.87, 3.75),
      band(0.8, 3.8, 3.95, 3.95),
      band(0.9, 3.95, 4.05, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-10f",
    lender: "Avant Money",
    name: "10 Year Fixed",
    rateType: "fixed-10",
    ratePercent: 3.95,
    aprcPercent: 4.05,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 3.95,
    cashbackPercent: 2,
    details: "3.95% above 80% loan-to-value; 3.80% at 80% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less). 2% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.8, 3.88, 3.75),
      band(0.7, 3.8, 3.88, 3.75),
      band(0.8, 3.8, 3.92, 3.95),
      band(0.9, 3.95, 4.05, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-hvm-4f",
    lender: "Avant Money",
    name: "4 Year Fixed (High Value)",
    rateType: "fixed-4",
    ratePercent: 3.6,
    aprcPercent: 3.9,
    maxLtv: 0.9,
    revertRatePercent: 3.95,
    minLoan: 300000,
    details: "High Value Mortgage for loans of €300,000 or more; no cashback. 3.60% above 80% loan-to-value; 3.30% from 60% to 80%, 3.20% at 60% or less. Rolls to a follow-on variable rate of 3.95% (3.75% at 70% loan-to-value or less).",
    bands: [
      band(0.6, 3.2, 3.62, 3.75),
      band(0.7, 3.3, 3.66, 3.75),
      band(0.8, 3.3, 3.78, 3.95),
      band(0.9, 3.6, 3.9, 3.95),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-full",
    lender: "Avant Money",
    name: "Full-term Fixed",
    rateType: "fixed-full",
    ratePercent: 3.8,
    aprcPercent: 3.88,
    maxLtv: 0.9,
    cashback: "1% cashback",
    cashbackPercent: 1,
    details: "The One Mortgage: fixed for the whole term. 3.80% above 80% loan-to-value; 3.40% at 80% or less (APRC 3.47% over 30 years). 1% cashback on drawdowns up to 31 December 2027.",
    bands: [
      band(0.6, 3.4, 3.47),
      band(0.7, 3.4, 3.47),
      band(0.8, 3.4, 3.47),
      band(0.9, 3.8, 3.88),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── Bank of Ireland (priced by BER; top-level rate is BER G) ──
  {
    id: "boi-2f",
    lender: "Bank of Ireland",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 4.1,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 4.10% is the BER G rate; BER A is 3.80% and BER-exempt homes pay 4.15%. Cashback Plus pays 2% at drawdown and 1% more after 5 years on qualifying fixed rates.",
    bands: [
      band(0.9, 3.8, 4.2, 4.15, "A"),
      band(0.9, 3.85, 4.2, 4.15, "B"),
      band(0.9, 3.9, 4.2, 4.15, "C"),
      band(0.9, 3.95, 4.2, 4.15, "D"),
      band(0.9, 4, 4.2, 4.15, "E"),
      band(0.9, 4.05, 4.2, 4.15, "F"),
      band(0.9, 4.1, 4.2, 4.15, "G"),
      band(0.9, 4.15, 4.3, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-5f",
    lender: "Bank of Ireland",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 4.2,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 4.20% is the BER G rate; BER A is 3.90% and BER-exempt homes pay 4.25%. Cashback Plus pays 2% at drawdown and 1% more after 5 years on qualifying fixed rates.",
    bands: [
      band(0.9, 3.9, 4.1, 4.15, "A"),
      band(0.9, 3.95, 4.2, 4.15, "B"),
      band(0.9, 4, 4.2, 4.15, "C"),
      band(0.9, 4.05, 4.2, 4.15, "D"),
      band(0.9, 4.1, 4.2, 4.15, "E"),
      band(0.9, 4.15, 4.3, 4.15, "F"),
      band(0.9, 4.2, 4.3, 4.15, "G"),
      band(0.9, 4.25, 4.4, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-hvm-1f",
    lender: "Bank of Ireland",
    name: "1 Year Fixed (High Value)",
    rateType: "fixed-1",
    ratePercent: 3.6,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    minLoan: 250000,
    details: "Priced by the home's BER: 3.60% is the BER G rate; BER A is 3.30% and BER-exempt homes pay 3.65%. High Value rate for loans of €250,000 or more to buy, build or switch in a home you live in; no cashback. Rolls to the standard variable rate (4.15%) or another fixed rate.",
    bands: [
      band(0.9, 3.3, 4.2, 4.15, "A"),
      band(0.9, 3.35, 4.2, 4.15, "B"),
      band(0.9, 3.4, 4.2, 4.15, "C"),
      band(0.9, 3.45, 4.2, 4.15, "D"),
      band(0.9, 3.5, 4.2, 4.15, "E"),
      band(0.9, 3.55, 4.2, 4.15, "F"),
      band(0.9, 3.6, 4.2, 4.15, "G"),
      band(0.9, 3.65, 4.2, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-3f",
    lender: "Bank of Ireland",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 4.2,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 4.20% is the BER G rate; BER A is 3.90% and BER-exempt homes pay 4.25%. Cashback Plus pays 2% at drawdown and 1% more after 5 years on qualifying fixed rates.",
    bands: [
      band(0.9, 3.9, 4.2, 4.15, "A"),
      band(0.9, 3.95, 4.2, 4.15, "B"),
      band(0.9, 4, 4.2, 4.15, "C"),
      band(0.9, 4.05, 4.2, 4.15, "D"),
      band(0.9, 4.1, 4.2, 4.15, "E"),
      band(0.9, 4.15, 4.3, 4.15, "F"),
      band(0.9, 4.2, 4.3, 4.15, "G"),
      band(0.9, 4.25, 4.4, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-hvm-4f",
    lender: "Bank of Ireland",
    name: "4 Year Fixed (High Value)",
    rateType: "fixed-4",
    ratePercent: 3.4,
    aprcPercent: 3.9,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    minLoan: 250000,
    details: "Priced by the home's BER: 3.40% is the BER G rate; BER A is 3.10% and BER-exempt homes pay 3.45%. High Value rate for loans of €250,000 or more to buy, build or switch in a home you live in; no cashback. Rolls to the standard variable rate (4.15%) or another fixed rate.",
    bands: [
      band(0.9, 3.1, 3.8, 4.15, "A"),
      band(0.9, 3.15, 3.8, 4.15, "B"),
      band(0.9, 3.2, 3.9, 4.15, "C"),
      band(0.9, 3.25, 3.9, 4.15, "D"),
      band(0.9, 3.3, 3.9, 4.15, "E"),
      band(0.9, 3.35, 3.9, 4.15, "F"),
      band(0.9, 3.4, 3.9, 4.15, "G"),
      band(0.9, 3.45, 4, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-hvm-5f",
    lender: "Bank of Ireland",
    name: "5 Year Fixed (High Value)",
    rateType: "fixed-5",
    ratePercent: 3.7,
    aprcPercent: 4.0,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    minLoan: 250000,
    details: "Priced by the home's BER: 3.70% is the BER G rate; BER A is 3.40% and BER-exempt homes pay 3.75%. High Value rate for loans of €250,000 or more to buy, build or switch in a home you live in; no cashback. Rolls to the standard variable rate (4.15%) or another fixed rate.",
    bands: [
      band(0.9, 3.4, 3.9, 4.15, "A"),
      band(0.9, 3.45, 3.9, 4.15, "B"),
      band(0.9, 3.5, 3.9, 4.15, "C"),
      band(0.9, 3.55, 4, 4.15, "D"),
      band(0.9, 3.6, 4, 4.15, "E"),
      band(0.9, 3.65, 4, 4.15, "F"),
      band(0.9, 3.7, 4, 4.15, "G"),
      band(0.9, 3.75, 4.1, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-hvm-7f",
    lender: "Bank of Ireland",
    name: "7 Year Fixed (High Value)",
    rateType: "fixed-7",
    ratePercent: 3.75,
    aprcPercent: 4.0,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    minLoan: 250000,
    details: "Priced by the home's BER: 3.75% is the BER G rate; BER A is 3.45% and BER-exempt homes pay 3.80%. High Value rate for loans of €250,000 or more to buy, build or switch in a home you live in; no cashback. Rolls to the standard variable rate (4.15%) or another fixed rate.",
    bands: [
      band(0.9, 3.45, 3.8, 4.15, "A"),
      band(0.9, 3.5, 3.8, 4.15, "B"),
      band(0.9, 3.55, 3.9, 4.15, "C"),
      band(0.9, 3.6, 3.9, 4.15, "D"),
      band(0.9, 3.65, 3.9, 4.15, "E"),
      band(0.9, 3.7, 4, 4.15, "F"),
      band(0.9, 3.75, 4, 4.15, "G"),
      band(0.9, 3.8, 4, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-10f",
    lender: "Bank of Ireland",
    name: "10 Year Fixed",
    rateType: "fixed-10",
    ratePercent: 4.5,
    aprcPercent: 4.6,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 4.50% is the BER G rate; BER A is 4.20% and BER-exempt homes pay 4.55%. Cashback Plus pays 2% at drawdown and 1% more after 5 years on qualifying fixed rates.",
    bands: [
      band(0.9, 4.2, 4.3, 4.15, "A"),
      band(0.9, 4.25, 4.4, 4.15, "B"),
      band(0.9, 4.3, 4.4, 4.15, "C"),
      band(0.9, 4.35, 4.5, 4.15, "D"),
      band(0.9, 4.4, 4.5, 4.15, "E"),
      band(0.9, 4.45, 4.6, 4.15, "F"),
      band(0.9, 4.5, 4.6, 4.15, "G"),
      band(0.9, 4.55, 4.7, 4.15, "X"),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── PTSB (effective 22 Oct 2026) ──
  {
    id: "ptsb-3f",
    lender: "PTSB",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 4.25,
    aprcPercent: 4.7,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "4.25% above 80% loan-to-value; 4.05% from 60% to 80%, 3.90% at 60% or less. Green rate for BER A or B homes: 4.05% above 80%. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 3.9, 4.37, 4.4),
      band(0.8, 4.05, 4.49, 4.5),
      band(0.9, 4.25, 4.7, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-5f",
    lender: "PTSB",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 4.1,
    aprcPercent: 4.55,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "4.10% above 80% loan-to-value; 3.90% from 60% to 80%, 3.75% at 60% or less. Green rate for BER A or B homes: 3.95% above 80%. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 3.75, 4.21, 4.4),
      band(0.8, 3.9, 4.34, 4.5),
      band(0.9, 4.1, 4.55, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-2f",
    lender: "PTSB",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 4.4,
    aprcPercent: 4.78,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "4.40% above 80% loan-to-value; 4.20% from 60% to 80%, 4.05% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 4.05, 4.46, 4.4),
      band(0.8, 4.2, 4.57, 4.5),
      band(0.9, 4.4, 4.78, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-4f",
    lender: "PTSB",
    name: "4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 3.7,
    aprcPercent: 4.43,
    maxLtv: 0.9,
    revertRatePercent: 4.7,
    details: "3.70% above 80% loan-to-value; 3.45% from 60% to 80%, 3.20% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). The 2% cashback offer excludes this rate.",
    bands: [
      band(0.6, 3.2, 4.04, 4.4),
      band(0.8, 3.45, 4.21, 4.5),
      band(0.9, 3.7, 4.43, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-7f",
    lender: "PTSB",
    name: "7 Year Fixed",
    rateType: "fixed-7",
    ratePercent: 3.95,
    aprcPercent: 4.36,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "3.95% above 80% loan-to-value; 3.75% from 60% to 80%, 3.60% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 3.6, 4.02, 4.4),
      band(0.8, 3.75, 4.16, 4.5),
      band(0.9, 3.95, 4.36, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-green-3f",
    lender: "PTSB",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 4.05,
    aprcPercent: 4.64,
    maxLtv: 0.9,
    green: true,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "Green rate for BER A or B homes. 4.05% above 80% loan-to-value; 3.85% from 60% to 80%, 3.70% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 3.7, 4.31, 4.4),
      band(0.8, 3.85, 4.43, 4.5),
      band(0.9, 4.05, 4.64, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-green-5f",
    lender: "PTSB",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 3.95,
    aprcPercent: 4.47,
    maxLtv: 0.9,
    green: true,
    cashback: "2% cashback",
    revertRatePercent: 4.7,
    cashbackPercent: 2,
    details: "Green rate for BER A or B homes. 3.95% above 80% loan-to-value; 3.75% from 60% to 80%, 3.60% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less). 2% cashback at drawdown.",
    bands: [
      band(0.6, 3.6, 4.14, 4.4),
      band(0.8, 3.75, 4.27, 4.5),
      band(0.9, 3.95, 4.47, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-hvm-3f",
    lender: "PTSB",
    name: "3 Year Fixed (High Value)",
    rateType: "fixed-3",
    ratePercent: 4.05,
    aprcPercent: 4.64,
    maxLtv: 0.9,
    revertRatePercent: 4.7,
    minLoan: 250000,
    details: "High Value rate for loans of €250,000 or more. PTSB's page does not say the 2% cashback applies to these rates, so none is counted. 4.05% above 80% loan-to-value; 3.80% from 60% to 80%, 3.70% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less).",
    bands: [
      band(0.6, 3.7, 4.31, 4.4),
      band(0.8, 3.8, 4.41, 4.5),
      band(0.9, 4.05, 4.64, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-hvm-5f",
    lender: "PTSB",
    name: "5 Year Fixed (High Value)",
    rateType: "fixed-5",
    ratePercent: 3.95,
    aprcPercent: 4.47,
    maxLtv: 0.9,
    revertRatePercent: 4.7,
    minLoan: 250000,
    details: "High Value rate for loans of €250,000 or more. PTSB's page does not say the 2% cashback applies to these rates, so none is counted. 3.95% above 80% loan-to-value; 3.70% from 60% to 80%, 3.60% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less).",
    bands: [
      band(0.6, 3.6, 4.14, 4.4),
      band(0.8, 3.7, 4.24, 4.5),
      band(0.9, 3.95, 4.47, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-hvm-green-3f",
    lender: "PTSB",
    name: "3 Year Fixed (High Value)",
    rateType: "fixed-3",
    ratePercent: 3.95,
    aprcPercent: 4.6,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.7,
    minLoan: 250000,
    details: "Green rate for BER A or B homes. High Value rate for loans of €250,000 or more. PTSB's page does not say the 2% cashback applies to these rates, so none is counted. 3.95% above 80% loan-to-value; 3.75% from 60% to 80%, 3.55% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less).",
    bands: [
      band(0.6, 3.55, 4.26, 4.4),
      band(0.8, 3.75, 4.4, 4.5),
      band(0.9, 3.95, 4.6, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ptsb-hvm-green-5f",
    lender: "PTSB",
    name: "5 Year Fixed (High Value)",
    rateType: "fixed-5",
    ratePercent: 3.85,
    aprcPercent: 4.42,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.7,
    minLoan: 250000,
    details: "Green rate for BER A or B homes. High Value rate for loans of €250,000 or more. PTSB's page does not say the 2% cashback applies to these rates, so none is counted. 3.85% above 80% loan-to-value; 3.65% from 60% to 80%, 3.50% at 60% or less. Rolls to PTSB's managed variable rate for your loan-to-value (4.70% above 80%, 4.50% from 60% to 80%, 4.40% at 60% or less).",
    bands: [
      band(0.6, 3.5, 4.09, 4.4),
      band(0.8, 3.65, 4.22, 4.5),
      band(0.9, 3.85, 4.42, 4.7),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── ICS Mortgages (icsmortgages.ie rates page, correct as at 1 Nov 2026) ──
  {
    id: "ics-3f",
    lender: "ICS Mortgages",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 5.95,
    aprcPercent: 5.49,
    maxLtv: 0.9,
    revertRatePercent: 5.1,
    details: "5.95% (APRC 5.49%) above 70% loan-to-value; 5.90% (APRC 5.48%) at 70% or less. Rolls to ICS's variable rate of 5.10%.",
    bands: [
      band(0.7, 5.9, 5.48, 5.1),
      band(0.9, 5.95, 5.49, 5.1),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ics-5f",
    lender: "ICS Mortgages",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 5.95,
    aprcPercent: 5.61,
    maxLtv: 0.9,
    revertRatePercent: 5.1,
    details: "5.95% (APRC 5.61%) above 70% loan-to-value; 5.90% (APRC 5.59%) at 70% or less. Rolls to ICS's variable rate of 5.10%.",
    bands: [
      band(0.7, 5.9, 5.59, 5.1),
      band(0.9, 5.95, 5.61, 5.1),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── Variable ──
  {
    id: "ics-var",
    lender: "ICS Mortgages",
    name: "Variable",
    rateType: "variable",
    ratePercent: 5.1,
    aprcPercent: 5.27,
    maxLtv: 0.9,
    details: "Same rate at every loan-to-value up to 90%.",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "boi-svr",
    lender: "Bank of Ireland",
    name: "Standard Variable",
    rateType: "variable",
    ratePercent: 4.15,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "aib-var",
    lender: "AIB",
    name: "LTV Variable",
    rateType: "variable",
    ratePercent: 4.15,
    aprcPercent: 4.24,
    maxLtv: 0.9,
    details: "4.15% above 80% loan-to-value; 3.95% from 50% to 80%, 3.75% at 50% or less. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.75, 3.83),
      band(0.8, 3.95, 4.04),
      band(0.9, 4.15, 4.24),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "haven-var",
    lender: "Haven (AIB Group)",
    name: "Variable",
    rateType: "variable",
    ratePercent: 4.15,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    details: "4.15% above 80% loan-to-value; 3.95% from 50% to 80%, 3.75% at 50% or less. €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3.75, 3.9),
      band(0.8, 3.95, 4.1),
      band(0.9, 4.15, 4.3),
    ],
    switcherCash: 3000,
    audience: OWNER_OCCUPIER,
  },
  {
    id: "avant-flex",
    lender: "Avant Money",
    name: "Flex Mortgage (variable)",
    rateType: "variable",
    ratePercent: 4.41,
    aprcPercent: 4.52,
    maxLtv: 0.9,
    details: "12-month Euribor plus a margin fixed for the life of the loan, reset on the 10th of each month. 4.41% above 80% loan-to-value; 4.21% (APRC 4.32%) at 80% or less. Rate for 10 December 2026 to 9 January 2027.",
    bands: [
      band(0.8, 4.21, 4.32),
      band(0.9, 4.41, 4.52),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── EBS (https://www.ebs.ie/mortgages/mortgage-interest-rates, read 31 Dec 2026) ──
  {
    id: "ebs-1f",
    lender: "EBS",
    name: "1 Year Fixed",
    rateType: "fixed-1",
    ratePercent: 3.85,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    revertRatePercent: 4.15,
    details: "Same rate at every loan-to-value. Rolls to EBS's variable rate (4.15% above 80% loan-to-value).",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ebs-2f",
    lender: "EBS",
    name: "2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 3.9,
    aprcPercent: 4.2,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Same rate at every loan-to-value. Rolls to EBS's variable rate (4.15% above 80% loan-to-value). 2% cashback at drawdown and 1% more after 5 years, on loans taken out by 31 December 2027; only the 2% is counted here.",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ebs-3f",
    lender: "EBS",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 4.3,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Same rate at every loan-to-value. Rolls to EBS's variable rate (4.15% above 80% loan-to-value). 2% cashback at drawdown and 1% more after 5 years, on loans taken out by 31 December 2027; only the 2% is counted here.",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ebs-5f",
    lender: "EBS",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 4.4,
    aprcPercent: 4.4,
    maxLtv: 0.9,
    cashback: "2% cashback",
    revertRatePercent: 4.15,
    cashbackPercent: 2,
    details: "Same rate at every loan-to-value. Rolls to EBS's variable rate (4.15% above 80% loan-to-value). 2% cashback at drawdown and 1% more after 5 years, on loans taken out by 31 December 2027; only the 2% is counted here.",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ebs-green-4f",
    lender: "EBS",
    name: "4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 3.2,
    aprcPercent: 3.9,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.15,
    switcherCash: 3000,
    details: "Green rate for homes rated BER A or B. Same rate at every loan-to-value. Rolls to EBS's variable rate (4.15% above 80% loan-to-value). €3,000 cashback for switchers.",
    audience: OWNER_OCCUPIER,
  },
  {
    id: "ebs-var",
    lender: "EBS",
    name: "Variable",
    rateType: "variable",
    ratePercent: 4.15,
    aprcPercent: 4.3,
    maxLtv: 0.9,
    details: "4.15% above 80% loan-to-value; 3.95% from 50% to 80%, 3.75% at 50% or less.",
    bands: [
      band(0.5, 3.75, 3.9),
      band(0.8, 3.95, 4.1),
      band(0.9, 4.15, 4.3),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── MoCo (https://www.moco.ie/moco/our-rates, read 31 Dec 2026) ──
  {
    id: "moco-3f",
    lender: "MoCo",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 4.45,
    aprcPercent: 4.66,
    maxLtv: 0.9,
    revertRatePercent: 4.6,
    cashbackFlat: 1500,
    minLoan: 125000,
    details: "4.45% above 80% loan-to-value; 4.25% from 70% to 80%, 4.15% from 60% to 70%, 4.10% at 60% or less. MoCo does not publish the variable rate that follows: 4.60% is worked out from its published APRCs. €1,500 cashback. Minimum loan €125,000. Sold through mortgage brokers only.",
    bands: [
      band(0.6, 4.1, 4.55, 4.6),
      band(0.7, 4.15, 4.57, 4.6),
      band(0.8, 4.25, 4.6, 4.6),
      band(0.9, 4.45, 4.66, 4.6),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "moco-5f",
    lender: "MoCo",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 4.45,
    aprcPercent: 4.64,
    maxLtv: 0.9,
    revertRatePercent: 4.6,
    cashbackFlat: 1500,
    minLoan: 125000,
    details: "4.45% above 80% loan-to-value; 4.25% from 70% to 80%, 4.15% from 60% to 70%, 4.10% at 60% or less. MoCo does not publish the variable rate that follows: 4.60% is worked out from its published APRCs. €1,500 cashback. Minimum loan €125,000. Sold through mortgage brokers only.",
    bands: [
      band(0.6, 4.1, 4.46, 4.6),
      band(0.7, 4.15, 4.49, 4.6),
      band(0.8, 4.25, 4.54, 4.6),
      band(0.9, 4.45, 4.64, 4.6),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── Núa (https://nuamoney.com/mortgage-rates, read 31 Dec 2026) ──
  {
    id: "nua-3f",
    lender: "Núa",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 5.85,
    aprcPercent: 5.81,
    maxLtv: 0.9,
    revertRatePercent: 5.5,
    minLoan: 50000,
    details: "5.85% above 80% loan-to-value; 5.75% from 70% to 80%, 5.25% from 60% to 70%, 4.95% at 60% or less. Rolls to Núa's variable rate of 5.50%. Minimum loan €50,000.",
    bands: [
      band(0.6, 4.95, 5.51, 5.5),
      band(0.7, 5.25, 5.61, 5.5),
      band(0.8, 5.75, 5.78, 5.5),
      band(0.9, 5.85, 5.81, 5.5),
    ],
    audience: OWNER_OCCUPIER,
  },
  {
    id: "nua-5f",
    lender: "Núa",
    name: "5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 5.85,
    aprcPercent: 5.88,
    maxLtv: 0.9,
    revertRatePercent: 5.5,
    minLoan: 50000,
    details: "5.85% above 80% loan-to-value; 5.75% from 70% to 80%, 5.25% from 60% to 70%, 4.95% at 60% or less. Rolls to Núa's variable rate of 5.50%. Minimum loan €50,000.",
    bands: [
      band(0.6, 4.95, 5.41, 5.5),
      band(0.7, 5.25, 5.57, 5.5),
      band(0.8, 5.75, 5.83, 5.5),
      band(0.9, 5.85, 5.88, 5.5),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── PTSB (https://www.ptsb.ie/mortgages/mortgage-interest-rates/, read 31 Dec 2026) ──
  {
    id: "ptsb-var",
    lender: "PTSB",
    name: "Variable",
    rateType: "variable",
    ratePercent: 4.7,
    aprcPercent: 4.85,
    maxLtv: 0.9,
    details: "Managed variable rate. 4.70% above 80% loan-to-value; 4.50% from 60% to 80%, 4.40% at 60% or less.",
    bands: [
      band(0.6, 4.4, 4.54),
      band(0.8, 4.5, 4.64),
      band(0.9, 4.7, 4.85),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── AIB (https://www.aib.ie/our-products/mortgages/mortgage-interest-rates, read 31 Dec 2026) ──
  {
    id: "aib-greena-3f",
    lender: "AIB",
    name: "3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 3.2,
    aprcPercent: 4.02,
    maxLtv: 0.9,
    green: true,
    revertRatePercent: 4.15,
    switcherCash: 3000,
    details: "GreenA rate for homes rated BER A only. 3.20% above 80% loan-to-value; 3.10% from 50% to 80%, 3.00% at 50% or less. Rolls to AIB's LTV variable rate (4.15% above 80% loan-to-value). €3,000 cashback for switchers.",
    bands: [
      band(0.5, 3, 3.66, 3.75, "A"),
      band(0.8, 3.1, 3.84, 3.95, "A"),
      band(0.9, 3.2, 4.02, 4.15, "A"),
    ],
    audience: OWNER_OCCUPIER,
  },
  // ── Buy-to-let ──
  {
    id: "boi-btl-2f",
    lender: "Bank of Ireland",
    name: "Buy-to-Let 2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 5.95,
    aprcPercent: 6.3,
    maxLtv: 0.7,
    cashback: "2% cashback",
    revertRatePercent: 4.85,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 5.95% is the BER G rate; BER A is 5.65% and BER-exempt homes pay 6.00%. Rolls to the buy-to-let variable rate of 4.85%. 2% cashback at drawdown on buy-to-let fixed rates.",
    bands: [
      band(0.7, 5.65, 6, 4.85, "A"),
      band(0.7, 5.7, 6, 4.85, "B"),
      band(0.7, 5.75, 6.1, 4.85, "C"),
      band(0.7, 5.8, 6.1, 4.85, "D"),
      band(0.7, 5.85, 6.2, 4.85, "E"),
      band(0.7, 5.9, 6.3, 4.85, "F"),
      band(0.7, 5.95, 6.3, 4.85, "G"),
      band(0.7, 6, 6.4, 4.85, "X"),
    ],
    audience: ["investment"],
  },
  {
    id: "boi-btl-5f",
    lender: "Bank of Ireland",
    name: "Buy-to-Let 5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 6.1,
    aprcPercent: 6.5,
    maxLtv: 0.7,
    cashback: "2% cashback",
    revertRatePercent: 4.85,
    cashbackPercent: 2,
    details: "Priced by the home's BER: 6.10% is the BER G rate; BER A is 5.80% and BER-exempt homes pay 6.15%. Rolls to the buy-to-let variable rate of 4.85%. 2% cashback at drawdown on buy-to-let fixed rates.",
    bands: [
      band(0.7, 5.8, 6.1, 4.85, "A"),
      band(0.7, 5.85, 6.2, 4.85, "B"),
      band(0.7, 5.9, 6.3, 4.85, "C"),
      band(0.7, 5.95, 6.3, 4.85, "D"),
      band(0.7, 6, 6.4, 4.85, "E"),
      band(0.7, 6.05, 6.4, 4.85, "F"),
      band(0.7, 6.1, 6.5, 4.85, "G"),
      band(0.7, 6.15, 6.5, 4.85, "X"),
    ],
    audience: ["investment"],
  },
  {
    id: "ptsb-btl-3f",
    lender: "PTSB",
    name: "Buy-to-Let 3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 5.65,
    aprcPercent: 5.94,
    maxLtv: 0.7,
    revertRatePercent: 5.55,
    details: "Up to 70% loan-to-value. Rolls to PTSB's buy-to-let managed variable rate for your loan-to-value at account opening (5.55% above 60%). Minimum loan €40,000.",
    bands: [
      band(0.5, 5.65, 5.94, 5.3),
      band(0.6, 5.65, 5.94, 5.45),
      band(0.7, 5.65, 5.94, 5.55),
    ],
    audience: ["investment"],
  },
  {
    id: "ptsb-btl-5f",
    lender: "PTSB",
    name: "Buy-to-Let 5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 5.85,
    aprcPercent: 6.06,
    maxLtv: 0.7,
    revertRatePercent: 5.55,
    details: "Up to 70% loan-to-value. Rolls to PTSB's buy-to-let managed variable rate for your loan-to-value at account opening (5.55% above 60%). Minimum loan €40,000.",
    bands: [
      band(0.5, 5.85, 6.06, 5.3),
      band(0.6, 5.85, 6.06, 5.45),
      band(0.7, 5.85, 6.06, 5.55),
    ],
    audience: ["investment"],
  },
  {
    id: "ptsb-btl-var",
    lender: "PTSB",
    name: "Buy-to-Let Variable",
    rateType: "variable",
    ratePercent: 5.55,
    aprcPercent: 5.9,
    maxLtv: 0.7,
    details: "5.55% above 60% loan-to-value; 5.45% from 50% to 60%, 5.30% at 50% or less. Minimum loan €40,000.",
    bands: [
      band(0.5, 5.3, 5.64),
      band(0.6, 5.45, 5.8),
      band(0.7, 5.55, 5.9),
    ],
    audience: ["investment"],
  },
  {
    id: "ics-btl-var",
    lender: "ICS Mortgages",
    name: "Buy-to-Let Variable",
    rateType: "variable",
    ratePercent: 6.05,
    aprcPercent: 6.42,
    maxLtv: 0.7,
    details: "Individual investors, capital and interest: 6.05% (APRC 6.42%) at 70% loan-to-value or less, 5.95% (APRC 6.31%) at 60% or less. Company investors: APRC 6.45% / 6.35%. Interest-only, Flexi and pension rates differ.",
    bands: [
      band(0.6, 5.95, 6.31),
      band(0.7, 6.05, 6.42),
    ],
    audience: ["investment"],
  },
  // ── Bank of Ireland (https://personalbanking.bankofireland.com/borrow/mortgages/mortgage-interest-rates/, read 31 Dec 2026) ──
  {
    id: "boi-btl-var",
    lender: "Bank of Ireland",
    name: "Buy-to-Let Variable",
    rateType: "variable",
    ratePercent: 4.85,
    aprcPercent: 5.1,
    maxLtv: 0.7,
    details: "Up to 70% loan-to-value. Same rate for every BER.",
    audience: ["investment"],
  },
  // ── AIB (https://www.aib.ie/our-products/mortgages/mortgage-interest-rates, read 31 Dec 2026) ──
  {
    id: "aib-btl-var",
    lender: "AIB",
    name: "Buy-to-Let Variable",
    rateType: "variable",
    ratePercent: 5.2,
    aprcPercent: 5.34,
    maxLtv: 0.7,
    details: "Up to 70% loan-to-value. APRC on a 20-year term.",
    audience: ["investment"],
  },
  {
    id: "aib-btl-1f",
    lender: "AIB",
    name: "Buy-to-Let 1 Year Fixed",
    rateType: "fixed-1",
    ratePercent: 7.3,
    aprcPercent: 5.6,
    maxLtv: 0.7,
    revertRatePercent: 5.2,
    details: "Up to 70% loan-to-value. Rolls to AIB's buy-to-let variable rate of 5.20%. APRC on a 20-year term.",
    audience: ["investment"],
  },
  {
    id: "aib-btl-2f",
    lender: "AIB",
    name: "Buy-to-Let 2 Year Fixed",
    rateType: "fixed-2",
    ratePercent: 7.5,
    aprcPercent: 5.89,
    maxLtv: 0.7,
    revertRatePercent: 5.2,
    details: "Up to 70% loan-to-value. Rolls to AIB's buy-to-let variable rate of 5.20%. APRC on a 20-year term.",
    audience: ["investment"],
  },
  {
    id: "aib-btl-3f",
    lender: "AIB",
    name: "Buy-to-Let 3 Year Fixed",
    rateType: "fixed-3",
    ratePercent: 7.7,
    aprcPercent: 6.2,
    maxLtv: 0.7,
    revertRatePercent: 5.2,
    details: "Up to 70% loan-to-value. Rolls to AIB's buy-to-let variable rate of 5.20%. APRC on a 20-year term.",
    audience: ["investment"],
  },
  {
    id: "aib-btl-4f",
    lender: "AIB",
    name: "Buy-to-Let 4 Year Fixed",
    rateType: "fixed-4",
    ratePercent: 7.9,
    aprcPercent: 6.54,
    maxLtv: 0.7,
    revertRatePercent: 5.2,
    details: "Up to 70% loan-to-value. Rolls to AIB's buy-to-let variable rate of 5.20%. APRC on a 20-year term.",
    audience: ["investment"],
  },
  {
    id: "aib-btl-5f",
    lender: "AIB",
    name: "Buy-to-Let 5 Year Fixed",
    rateType: "fixed-5",
    ratePercent: 8.1,
    aprcPercent: 6.89,
    maxLtv: 0.7,
    revertRatePercent: 5.2,
    details: "Up to 70% loan-to-value. Rolls to AIB's buy-to-let variable rate of 5.20%. APRC on a 20-year term.",
    audience: ["investment"],
  },
];

/* ---------- bands as text, for the admin form ---------- */

const MAX_BANDS = 20;

/** One band a line: "up to LTV % | rate | APRC | rate after fixed | BER letter",
    the last two optional. Returns the bands, or a message naming the bad line. */
export function parseBands(text: string, mainRatePercent: number): RateBand[] | string {
  const lines = text
    .split("\n")
    .map((line, i) => ({ n: i + 1, cells: line.split("|").map((c) => c.trim()) }))
    .filter(({ cells }) => cells.some(Boolean));
  if (lines.length === 0) return [];
  if (lines.length > MAX_BANDS) return `Rates by loan-to-value or BER: at most ${MAX_BANDS} lines.`;

  // Digits only: Number() alone would also take "1e1", "0x5" and "".
  const num = (s: string) => (/^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN);
  const outside = (v: number, min: number, max: number) => !(v >= min && v <= max);

  const bands: RateBand[] = [];
  for (const { n, cells } of lines) {
    const bad = (why: string) => `Rates by loan-to-value or BER, line ${n}: ${why}`;
    if (cells.length < 3 || cells.length > 5)
      return bad("expected up to LTV % | rate | APRC | rate after fixed | BER letter.");
    const [ltv, rate, aprc] = cells.map(num);
    const revert = cells[3] ? num(cells[3]) : undefined;
    const ber = cells[4] ? BERS.find((b) => b === cells[4].toUpperCase()) : undefined;
    if (outside(ltv, 50, 100)) return bad("LTV looks wrong: expected 50 to 100 (%).");
    if (outside(rate, 0.5, 15)) return bad("rate looks wrong: expected 0.5 to 15 (%).");
    if (outside(aprc, 0.5, 20)) return bad("APRC looks wrong: expected 0.5 to 20 (%).");
    if (revert !== undefined && outside(revert, 0.5, 15))
      return bad("rate after fixed looks wrong: expected 0.5 to 15 (%), or leave it empty.");
    if (cells[4] && !ber) return bad(`BER letter must be one of ${BERS.join(", ")}, or empty.`);
    if (bands.some((b) => b.maxLtv === ltv / 100 && b.ber === ber))
      return bad("the same LTV and BER letter are on an earlier line.");
    // A line for every BER would hide the lettered lines above its LTV.
    if (bands.length > 0 && !bands[0].ber !== !ber)
      return bad("give a BER letter on every line or on none.");
    bands.push(band(ltv / 100, rate, aprc, revert, ber));
  }
  if (!bands.some((b) => b.ratePercent === mainRatePercent))
    return `Rates by loan-to-value or BER: the main interest rate (${mainRatePercent}) must be one of the lines.`;
  // The comparison takes the first band that covers the loan.
  return bands.sort((a, b) => a.maxLtv - b.maxLtv);
}

/** The inverse of parseBands. */
export const formatBands = (bands: RateBand[]): string =>
  bands
    .map((b) =>
      [Number((b.maxLtv * 100).toFixed(4)), b.ratePercent, b.aprcPercent, b.revertRatePercent ?? "", b.ber ?? ""]
        .join(" | ")
        .replace(/[ |]+$/, ""),
    )
    .join("\n");

/* ========================================================================== */
/* Maths                                                                       */
/* ========================================================================== */

/** Standard amortising repayment: M = P·r(1+r)^n / ((1+r)^n − 1). */
export function monthlyPayment(
  loan: number,
  ratePercent: number,
  termYears: number,
): number {
  const n = Math.max(1, Math.round(termYears * 12));
  const r = ratePercent / 100 / 12;
  if (r === 0) return loan / n;
  const factor = Math.pow(1 + r, n);
  return (loan * r * factor) / (factor - 1);
}

/** Balance still owed after `months` payments of `monthly` on `loan`. */
function remainingBalance(
  loan: number,
  ratePercent: number,
  monthly: number,
  months: number,
): number {
  const r = ratePercent / 100 / 12;
  if (r === 0) return Math.max(0, loan - monthly * months);
  const factor = Math.pow(1 + r, months);
  return Math.max(0, loan * factor - (monthly * (factor - 1)) / r);
}

/* ---------- Central Bank guardrails (warnings only) ---------- */

/* Policy numbers live in the mortgage_settings DB row so a rule change is an
   admin edit, not a deploy. These defaults double as the fallback when the DB
   is unreachable and as the seed values in scripts/db-seed.mjs. */
export interface MortgagePolicy {
  ltiFirstTime: number;
  ltiTradingUp: number;
  maxLtvOwner: number;
  maxLtvInvestment: number;
  /** Most lenders require the mortgage to end by this age. */
  maxAgeAtEnd: number;
  /** Longest term lenders offer on a residential (owner-occupier) mortgage. */
  maxTermOwner: number;
  /** Longest term lenders offer on a buy-to-let / investment mortgage. */
  maxTermInvestment: number;
}

export const DEFAULT_POLICY: MortgagePolicy = {
  ltiFirstTime: 4,
  ltiTradingUp: 3.5,
  maxLtvOwner: 0.9,
  maxLtvInvestment: 0.7,
  maxAgeAtEnd: 70,
  maxTermOwner: 35,
  maxTermInvestment: 25,
};

function ltiMultipleFor(policy: MortgagePolicy, type: ProductType): number | null {
  if (type === "first-time") return policy.ltiFirstTime;
  if (type === "trading-up") return policy.ltiTradingUp;
  // Switching an existing loan isn't a new LTI test; BTL isn't income-bound.
  return null;
}

function maxLtvFor(policy: MortgagePolicy, type: ProductType): number {
  return type === "investment" ? policy.maxLtvInvestment : policy.maxLtvOwner;
}

/** Longest available term for the buyer type (owner 35y / investment 25y by default). */
export function maxTermFor(policy: MortgagePolicy, type: ProductType): number {
  return type === "investment" ? policy.maxTermInvestment : policy.maxTermOwner;
}

export interface ComparisonInput {
  productType: ProductType;
  propertyValue: number;
  loanAmount: number;
  termYears: number;
  /** Age next birthday: oldest applicant when joint. */
  age: number;
  /** Combined gross annual income of all applicants. */
  income: number;
  /** Gates green rates and picks the band where a lender prices by BER. */
  ber: Ber;
}

export interface RepaymentPhase {
  years: number;
  ratePercent: number;
  monthly: number;
}

export interface ProductQuote {
  product: LenderProduct;
  /** Repayment during the initial (fixed) period. */
  monthly: number;
  totalRepayable: number;
  totalInterest: number;
  /** One phase for single-rate products; two when a fixed rate reverts to variable. */
  phases: RepaymentPhase[];
  /** Euro value of the structured cashback for this loan (0 when none). */
  cashbackValue: number;
}

/* Two-phase quote, matching how lenders illustrate fixed products: the payment
   is set as if the fixed rate ran the whole term; when the fixed period ends,
   the remaining balance re-amortises at the lender's variable (revert) rate.
   E.g. €360,000 over 35y, 2y fixed @ 3.8% reverting to 4.15% →
   €1,551.09/month for 2 years, €1,623.28 for 33, total cost €680,045. */
/* Lender illustrations total the payment rounded to the cent, so we do too:
   this is what makes the totals match published examples exactly. */
const toCent = (n: number) => Math.round(n * 100) / 100;

export function quoteProduct(
  product: LenderProduct,
  loan: number,
  termYears: number,
  switching = false,
): ProductQuote {
  const months = Math.max(1, Math.round(termYears * 12));
  const monthly = toCent(monthlyPayment(loan, product.ratePercent, termYears));
  const fixedMonths = Math.round(fixedYearsFor(product.rateType, termYears) * 12);

  let phases: RepaymentPhase[];
  let totalRepayable: number;
  if (
    product.revertRatePercent != null &&
    fixedMonths > 0 &&
    fixedMonths < months
  ) {
    const fixedYears = fixedMonths / 12;
    const balance = remainingBalance(loan, product.ratePercent, monthly, fixedMonths);
    const revertMonthly = toCent(
      monthlyPayment(balance, product.revertRatePercent, termYears - fixedYears),
    );
    phases = [
      { years: fixedYears, ratePercent: product.ratePercent, monthly },
      {
        years: termYears - fixedYears,
        ratePercent: product.revertRatePercent,
        monthly: revertMonthly,
      },
    ];
    totalRepayable = monthly * fixedMonths + revertMonthly * (months - fixedMonths);
  } else {
    phases = [{ years: termYears, ratePercent: product.ratePercent, monthly }];
    totalRepayable = monthly * months;
  }

  const cashback =
    ((product.cashbackPercent ?? 0) / 100) * loan +
    (loan >= (product.cashbackMinLoan ?? 0) ? (product.cashbackFlat ?? 0) : 0);
  const cashbackValue = switching ? Math.max(cashback, product.switcherCash ?? 0) : cashback;

  return {
    product,
    monthly,
    totalRepayable,
    totalInterest: Math.max(0, totalRepayable - loan),
    phases,
    cashbackValue,
  };
}

export interface ComparisonResult {
  ltv: number;
  quotes: ProductQuote[];
  /** Rate types with at least one quote: drives the filter tabs. */
  availableRateTypes: RateType[];
  /** English sentences, one per notice below. */
  warnings: string[];
  /** The same warnings as data, for pages in another language to phrase. */
  notices: MortgageNotice[];
}

export type MortgageNotice =
  | { kind: "ltv"; ltv: number; maxLtvPercent: number; deposit: number }
  | { kind: "lti"; loan: number; multiple: number; maxLoan: number }
  | { kind: "term"; termYears: number; maxTerm: number; investment: boolean }
  | { kind: "age"; termYears: number; maxAgeAtEnd: number; yearsLeft: number };

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));

/** The product at this buyer's own price, or null when no band covers them. */
function atBuyersRate(product: LenderProduct, ltv: number, ber: Ber): LenderProduct | null {
  if (!product.bands?.length) return product;
  const band = product.bands.find((b) => ltv <= b.maxLtv + 1e-9 && (!b.ber || b.ber === ber));
  return band
    ? {
        ...product,
        ratePercent: band.ratePercent,
        aprcPercent: band.aprcPercent,
        revertRatePercent: band.revertRatePercent ?? product.revertRatePercent,
      }
    : null;
}

export function compareProducts(
  input: ComparisonInput,
  products: LenderProduct[] = LENDER_PRODUCTS,
  policy: MortgagePolicy = DEFAULT_POLICY,
): ComparisonResult {
  const value = Math.max(0, input.propertyValue);
  const loan = Math.max(0, input.loanAmount);
  const ltv = value > 0 ? loan / value : 0;

  const warnings: string[] = [];
  const notices: MortgageNotice[] = [];

  const maxLtv = maxLtvFor(policy, input.productType);
  if (ltv > maxLtv + 1e-9) {
    notices.push({ kind: "ltv", ltv, maxLtvPercent: Math.round(maxLtv * 100), deposit: value * (1 - maxLtv) });
    warnings.push(
      `Your loan is ${new Intl.NumberFormat("en-IE", {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(ltv)} of the property value: above the ${Math.round(
        maxLtv * 100,
      )}% Central Bank loan-to-value limit. You would need a deposit of at least ${fmtEur(
        value * (1 - maxLtv),
      )}.`,
    );
  }

  const ltiMultiple = ltiMultipleFor(policy, input.productType);
  if (ltiMultiple !== null && input.income > 0 && loan > ltiMultiple * input.income) {
    notices.push({ kind: "lti", loan, multiple: ltiMultiple, maxLoan: ltiMultiple * input.income });
    warnings.push(
      `A ${fmtEur(loan)} loan is above the ${ltiMultiple}× loan-to-income limit for your income (max ${fmtEur(
        ltiMultiple * input.income,
      )}). Lenders may still approve under an exemption.`,
    );
  }

  const maxTerm = maxTermFor(policy, input.productType);
  if (input.termYears > maxTerm) {
    notices.push({ kind: "term", termYears: input.termYears, maxTerm, investment: input.productType === "investment" });
    warnings.push(
      `A ${input.termYears}-year term is longer than the ${maxTerm}-year maximum lenders offer on ${
        input.productType === "investment" ? "an investment" : "a residential"
      } mortgage.`,
    );
  }

  if (input.age > 0 && input.age + input.termYears > policy.maxAgeAtEnd) {
    notices.push({
      kind: "age",
      termYears: input.termYears,
      maxAgeAtEnd: policy.maxAgeAtEnd,
      yearsLeft: Math.max(5, policy.maxAgeAtEnd - input.age),
    });
    warnings.push(
      `A ${input.termYears}-year term would run past age ${policy.maxAgeAtEnd}. Most lenders cap the term so the mortgage ends by ${policy.maxAgeAtEnd}, around ${Math.max(
        5,
        policy.maxAgeAtEnd - input.age,
      )} years in your case.`,
    );
  }

  // Products the buyer qualifies for: right audience, the rate's LTV band
  // covers this loan, the loan meets any minimum (High Value rates), and
  // green rates only for BER A or B homes. If the loan
  // already breaches the Central Bank LTV cap we still quote 90%-band
  // products so the buyer sees indicative repayments.
  const effectiveLtv = Math.min(ltv, maxLtv);
  const quotes: ProductQuote[] = products.filter(
    (p) =>
      p.audience.includes(input.productType) &&
      effectiveLtv <= p.maxLtv + 1e-9 &&
      loan >= (p.minLoan ?? 0) &&
      (!p.green || input.ber === "A" || input.ber === "B"),
  )
    .flatMap((p) => atBuyersRate(p, effectiveLtv, input.ber) ?? [])
    .map((product) => quoteProduct(product, loan, input.termYears, input.productType === "switch"))
    .sort((a, b) => a.monthly - b.monthly);

  const availableRateTypes = RATE_TYPE_TABS.filter((t) =>
    quotes.some((q) => q.product.rateType === t),
  );

  return { ltv, quotes, availableRateTypes, warnings, notices };
}
