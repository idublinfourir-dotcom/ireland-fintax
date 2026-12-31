"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import {
  mortgageProductsCollection,
  mortgageSettingsCollection,
  toObjectId,
} from "../../lib/collections";
import { requireAdmin } from "../../lib/auth/guards";
import { formNumber } from "../../lib/form-number";
import { recordAudit } from "../../lib/rate-audit";
import { changes, parseProduct } from "./parse-product";

export interface ActionState {
  status: "idle" | "saved" | "error";
  message?: string;
}

function revalidate() {
  revalidatePath("/personal/mortgage");
  revalidatePath("/admin/mortgage-rates");
}

const num = formNumber;

/** Insert (no id) or update (hidden id field) a lender product. */
export async function saveProduct(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const parsed = parseProduct(formData);
  if (typeof parsed === "string") return { status: "error", message: parsed };

  const id = String(formData.get("id") ?? "").trim();
  const _id = id ? toObjectId(id) : null;
  if (id && !_id) return { status: "error", message: "Unknown product." };

  let changed: ReturnType<typeof changes> = [];
  try {
    const products = await mortgageProductsCollection();
    if (_id) {
      const before = await products.findOneAndUpdate(
        { _id },
        { $set: { ...parsed, updatedAt: new Date() } },
        { returnDocument: "before" },
      );
      if (!before) {
        return { status: "error", message: "That product no longer exists." };
      }
      changed = changes(before as unknown as Record<string, unknown>, { ...parsed });
    } else {
      await products.insertOne({
        _id: new ObjectId(),
        ...parsed,
        updatedAt: new Date(),
      });
    }
  } catch (err) {
    console.error("[mortgage-rates] save failed:", err);
    return { status: "error", message: "Could not save: check the values." };
  }

  if (!_id || changed.length > 0) {
    await recordAudit({
      area: "mortgage-products",
      action: _id ? "update" : "add",
      summary: `${_id ? "Updated" : "Added"} ${parsed.lender} ${parsed.name}`,
      details: _id ? { id, changes: changed } : parsed,
      changedBy: user.email ?? "admin",
    });
  }
  revalidate();
  return { status: "saved", message: id ? "Saved." : "Product added." };
}

export async function deleteProduct(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const _id = toObjectId(String(formData.get("id") ?? "").trim());
  if (!_id) return { status: "error", message: "Missing product id." };

  let removed: Record<string, unknown> | null = null;
  try {
    const products = await mortgageProductsCollection();
    removed = (await products.findOneAndDelete({ _id })) as Record<string, unknown> | null;
  } catch (err) {
    console.error("[mortgage-rates] delete failed:", err);
    return { status: "error", message: "Could not delete." };
  }

  if (removed) {
    // The whole row, so a mistaken delete can be put back by hand.
    const row = { ...removed };
    delete row._id;
    await recordAudit({
      area: "mortgage-products",
      action: "delete",
      summary: `Deleted ${String(row.lender)} ${String(row.name)}`,
      details: { id: _id.toHexString(), row },
      changedBy: user.email ?? "admin",
    });
  }
  revalidate();
  return { status: "saved", message: "Deleted." };
}

/** Update the single policy/settings row (Central Bank limits + rates label). */
export async function updateSettings(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();

  const ratesAsOf = String(formData.get("rates_as_of") ?? "").trim();
  const ltiFirstTime = num(formData.get("lti_first_time"));
  const ltiTradingUp = num(formData.get("lti_trading_up"));
  const maxLtvOwner = num(formData.get("max_ltv_owner_percent")) / 100;
  const maxLtvInvestment = num(formData.get("max_ltv_investment_percent")) / 100;
  const maxAgeAtEnd = num(formData.get("max_age_at_end"));
  const maxTermOwner = num(formData.get("max_term_owner"));
  const maxTermInvestment = num(formData.get("max_term_investment"));

  if (!ratesAsOf) return { status: "error", message: "Rates-as-of label is required." };
  if (!Number.isFinite(ltiFirstTime) || ltiFirstTime <= 0 || ltiFirstTime > 20)
    return { status: "error", message: "First-time buyer LTI looks wrong." };
  if (!Number.isFinite(ltiTradingUp) || ltiTradingUp <= 0 || ltiTradingUp > 20)
    return { status: "error", message: "Trading-up LTI looks wrong." };
  if (!Number.isFinite(maxLtvOwner) || maxLtvOwner <= 0 || maxLtvOwner > 1)
    return { status: "error", message: "Owner max LTV must be between 1 and 100." };
  if (!Number.isFinite(maxLtvInvestment) || maxLtvInvestment <= 0 || maxLtvInvestment > 1)
    return { status: "error", message: "Investment max LTV must be between 1 and 100." };
  if (!Number.isInteger(maxAgeAtEnd) || maxAgeAtEnd < 50 || maxAgeAtEnd > 100)
    return { status: "error", message: "Max age at end of term must be 50 to 100." };
  if (!Number.isInteger(maxTermOwner) || maxTermOwner < 5 || maxTermOwner > 45)
    return { status: "error", message: "Residential max term must be 5 to 45 years." };
  if (!Number.isInteger(maxTermInvestment) || maxTermInvestment < 5 || maxTermInvestment > 45)
    return { status: "error", message: "Investment max term must be 5 to 45 years." };

  const next = {
    ratesAsOf,
    ltiFirstTime,
    ltiTradingUp,
    maxLtvOwner,
    maxLtvInvestment,
    maxAgeAtEnd,
    maxTermOwner,
    maxTermInvestment,
  };
  let changed: ReturnType<typeof changes> = [];
  try {
    const settings = await mortgageSettingsCollection();
    const before = await settings.findOneAndUpdate(
      { _id: 1 },
      { $set: { ...next, updatedAt: new Date() } },
      { upsert: true, returnDocument: "before" },
    );
    changed = changes(before as unknown as Record<string, unknown> | null, next);
  } catch (err) {
    console.error("[mortgage-rates] settings save failed:", err);
    return { status: "error", message: "Could not save settings." };
  }

  if (changed.length > 0) {
    await recordAudit({
      area: "mortgage-settings",
      action: "update",
      summary: "Updated mortgage policy and rates date",
      details: { changes: changed },
      changedBy: user.email ?? "admin",
    });
  }
  revalidate();
  return { status: "saved", message: "Policy saved." };
}
