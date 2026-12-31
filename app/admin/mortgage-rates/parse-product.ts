/* The pure half of actions.ts: form in, document out. A "use server" file may
   only export async actions, so this lives apart where tests can reach it. */

import type { ProductAudience, RateType } from "../../lib/collections";
import { formNumber } from "../../lib/form-number.ts";
import { formatBands, parseBands, type RateBand } from "../../lib/ireland-mortgage.ts";

const RATE_TYPES = [
  "variable",
  "fixed-1",
  "fixed-2",
  "fixed-3",
  "fixed-4",
  "fixed-5",
  "fixed-7",
  "fixed-10",
  "fixed-full",
] as const;

const AUDIENCES = ["first-time", "trading-up", "switch", "investment"] as const;

/** The fields of `after` whose value differs from `before`, for the change
    log. Compared as JSON so arrays (the buyer types) compare by content; bands
    are logged as the lines the admin typed, not as nested objects. */
export function changes(
  before: Record<string, unknown> | null,
  after: Record<string, unknown>,
): { field: string; from: unknown; to: unknown }[] {
  const value = (row: Record<string, unknown> | null, k: string) =>
    k === "bands" && row?.[k] ? formatBands(row[k] as RateBand[]) : (row?.[k] ?? null);
  return Object.keys(after)
    .map((k) => ({ field: k, from: value(before, k), to: value(after, k) }))
    .filter(({ from, to }) => JSON.stringify(from) !== JSON.stringify(to));
}

/** Optional numeric field: empty input → null, otherwise the parsed number. */
const optNum = (v: FormDataEntryValue | null): number | null => {
  const s = String(v ?? "").trim();
  return s === "" ? null : Number(s);
};

export interface ParsedProduct {
  lender: string;
  name: string;
  rateType: RateType;
  ratePercent: number;
  aprcPercent: number;
  maxLtv: number;
  green: boolean;
  cashback: string | null;
  revertRatePercent: number | null;
  cashbackPercent: number | null;
  cashbackFlat: number | null;
  minLoan: number | null;
  cashbackMinLoan: number | null;
  switcherCash: number | null;
  bands: RateBand[] | null;
  details: string | null;
  audience: ProductAudience[];
  active: boolean;
}

export function parseProduct(formData: FormData): ParsedProduct | string {
  const lender = String(formData.get("lender") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const rateType = String(formData.get("rate_type") ?? "");
  const ratePercent = formNumber(formData.get("rate_percent"));
  const aprcPercent = formNumber(formData.get("aprc_percent"));
  // Entered as a percentage (90), stored as a fraction (0.9).
  const maxLtv = formNumber(formData.get("max_ltv_percent")) / 100;
  const cashback = String(formData.get("cashback") ?? "").trim();
  const revertRatePercent = optNum(formData.get("revert_rate_percent"));
  const cashbackPercent = optNum(formData.get("cashback_percent"));
  const cashbackFlat = optNum(formData.get("cashback_flat"));
  const minLoan = optNum(formData.get("min_loan"));
  const cashbackMinLoan = optNum(formData.get("cashback_min_loan"));
  const switcherCash = optNum(formData.get("switcher_cash"));
  const details = String(formData.get("details") ?? "").trim();
  const audience = formData
    .getAll("audience")
    .map(String)
    .filter((a): a is (typeof AUDIENCES)[number] =>
      (AUDIENCES as readonly string[]).includes(a),
    );

  if (!lender) return "Lender is required.";
  if (!name) return "Product name is required.";
  if (!(RATE_TYPES as readonly string[]).includes(rateType))
    return "Pick a rate type.";
  /* Plausibility ranges, not just possible ones: they catch a slipped decimal
     point (35 for 3.5, 9 for 90) before it reaches the public table. Irish
     mortgage rates have sat between about 2% and 8% for two decades. */
  if (!Number.isFinite(ratePercent) || ratePercent < 0.5 || ratePercent > 15)
    return "Interest rate looks wrong: expected 0.5 to 15 (%).";
  if (!Number.isFinite(aprcPercent) || aprcPercent < 0.5 || aprcPercent > 20)
    return "APRC looks wrong: expected 0.5 to 20 (%).";
  if (!Number.isFinite(maxLtv) || maxLtv < 0.5 || maxLtv > 1)
    return "Max LTV looks wrong: expected 50 to 100 (%).";
  if (
    revertRatePercent !== null &&
    (!Number.isFinite(revertRatePercent) || revertRatePercent < 0.5 || revertRatePercent > 15)
  )
    return "Revert rate looks wrong: expected 0.5 to 15 (%), or leave it empty.";
  if (
    cashbackPercent !== null &&
    (!Number.isFinite(cashbackPercent) || cashbackPercent <= 0 || cashbackPercent > 10)
  )
    return "Cashback % looks wrong: expected up to 10 (%), or leave it empty.";
  if (
    cashbackFlat !== null &&
    (!Number.isFinite(cashbackFlat) || cashbackFlat <= 0 || cashbackFlat > 50_000)
  )
    return "Flat cashback looks wrong: expected up to €50,000, or leave it empty.";
  if (
    minLoan !== null &&
    (!Number.isFinite(minLoan) || minLoan <= 0 || minLoan > 5_000_000)
  )
    return "Minimum loan looks wrong: expected up to €5,000,000, or leave it empty.";
  if (
    cashbackMinLoan !== null &&
    (!Number.isFinite(cashbackMinLoan) || cashbackMinLoan <= 0 || cashbackMinLoan > 5_000_000)
  )
    return "Cashback minimum loan looks wrong: expected up to €5,000,000, or leave it empty.";
  if (
    switcherCash !== null &&
    (!Number.isFinite(switcherCash) || switcherCash <= 0 || switcherCash > 50_000)
  )
    return "Switcher cash looks wrong: expected up to €50,000, or leave it empty.";
  const bands = parseBands(String(formData.get("bands") ?? ""), ratePercent);
  if (typeof bands === "string") return bands;
  if (audience.length === 0) return "Pick at least one buyer type.";

  return {
    lender,
    name,
    // Narrowed by the RATE_TYPES check above.
    rateType: rateType as RateType,
    ratePercent,
    aprcPercent,
    maxLtv,
    green: formData.get("green") === "on",
    cashback: cashback || null,
    revertRatePercent,
    cashbackPercent,
    cashbackFlat,
    minLoan,
    cashbackMinLoan,
    switcherCash,
    bands: bands.length > 0 ? bands : null,
    details: details || null,
    audience,
    active: formData.get("active") === "on",
  };
}
