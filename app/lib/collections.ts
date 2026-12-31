import { ObjectId } from "mongodb";
import type { Binary, Collection } from "mongodb";
import { getDb } from "./mongodb";
import type { Block } from "./post-blocks";
import type { ImageType } from "./image-info";
import type { RateBand } from "./ireland-mortgage";
import type { PostCategory, PostImage, PostStatus } from "./post-types";

/* Typed collection accessors and document shapes. SERVER ONLY.
 *
 * One place that names every collection and spells out what a document holds,
 * so a field rename is a compile error rather than a silent `undefined`. This
 * file is the authoritative schema: see db/schema.md for the narrative
 * version, and scripts/db-indexes.mjs for the indexes.
 *
 * Conventions:
 *  - Fields are camelCase; the mapping to the shapes the UI consumes happens
 *    in each feature module, never in a page.
 *  - Timestamps are real BSON Dates, never strings.
 *  - Money and rate values are BSON doubles: numbers in, numbers out. No
 *    caller should ever need to wrap a stored value in `Number(...)`.
 */

/* ── auth ──────────────────────────────────────────────────────────────────
 * One document per account, holding both the credentials and the profile.
 * Auth.js owns `name`/`email`/`emailVerified`/`image` (its adapter reads and
 * writes them by those exact names); `role`, `passwordHash` and `createdAt`
 * are ours. Keeping them together means a role lookup is never a second query.
 */

export type UserRole = "client" | "admin";

export interface UserDoc {
  _id: ObjectId;
  /** Display name, as the user entered it at signup or as Google reports it. */
  name: string | null;
  /** Always stored lowercased: the unique index is the account boundary. */
  email: string;
  /** Set when ownership of the address has been proved. Null = unverified. */
  emailVerified: Date | null;
  /** Avatar URL from Google. Was user_metadata.avatar_url. */
  image: string | null;
  role: UserRole;
  /** bcrypt hash. Null until the address is confirmed, and for accounts that
      only ever signed in with Google. */
  passwordHash: string | null;
  /**
   * When a password reset last completed. Absent on accounts that never had
   * one, so treat it as optional everywhere.
   *
   * Sessions are JWTs with no server-side row to delete, so this is what
   * revokes them: the jwt callback in auth.ts compares it against the value
   * the token carries from its own sign-in, and any token older than the
   * reset stops validating. A reset assumes the old password may be in
   * someone else's hands, so leaving their session alive would defeat it.
   */
  passwordChangedAt?: Date;
  createdAt: Date;
}

/** Auth.js adapter-managed OAuth links (one per provider per user). */
export interface AccountDoc {
  _id: ObjectId;
  userId: ObjectId;
  provider: string;
  providerAccountId: string;
  type: string;
  [key: string]: unknown;
}

/**
 * Single-use signup confirmation tokens.
 *
 * Deliberately ours rather than the adapter's `verification_tokens`: that
 * collection is shaped for Auth.js' own Email provider flow, and /auth/confirm
 * is a custom route. Only the SHA-256 of the token is stored, so a database
 * leak cannot be replayed into a confirmed account. Expiry is enforced twice:
 * a TTL index reaps rows, and the route re-checks `expiresAt` (TTL sweeps run
 * about once a minute, so it is not a security boundary on its own).
 */
export interface VerificationTokenDoc {
  _id: ObjectId;
  userId: ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Single-use password-reset codes. One per account at a time.
 *
 * A separate collection from the signup tokens above, not a flag on them.
 * Issuing a signup link does `deleteMany({ userId })` to invalidate the
 * previous one, and sharing a collection would let a resent confirmation
 * silently void a reset code the same person is mid-way through typing.
 *
 * Only the SHA-256 of the code is stored. The code is short enough to be
 * typed, so unlike the 256-bit signup token it is guessable given unlimited
 * tries: `attempts` is what makes it safe, and it is counted here rather than
 * only in the rate limiter because that limiter fails OPEN on a database
 * error. This counter lives in the same write path as the redemption, so if it
 * cannot be read the redemption cannot happen either.
 */
export interface PasswordResetTokenDoc {
  _id: ObjectId;
  userId: ObjectId;
  codeHash: string;
  /** Wrong guesses spent against this code. Burnt once it hits the cap. */
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
}

/* ── enquiries ─────────────────────────────────────────────────────────── */

/**
 * A contact-form submission and the head of its conversation thread.
 *
 * `ref` (not `_id`) is the public identifier. The portal and the admin inbox
 * render it as "Ref #0042", so it has to stay a short incrementing number; an
 * ObjectId would surface as 24 characters of hex. See `nextSequence`.
 *
 * `lastClientMessageAt` / `lastAdminMessageAt` are denormalised: they are the
 * newest message from each side, maintained on every insert. Keeping them on
 * the document turns the unread test into a plain field comparison that the
 * list query and the unread count can both use directly, instead of scanning
 * the thread once per row.
 */
export interface EnquiryDoc {
  _id: ObjectId;
  ref: number;
  name: string;
  email: string;
  company: string | null;
  service: string | null;
  message: string;
  /** The account that owns this enquiry; null for guest submissions. */
  userId: ObjectId | null;
  adminLastReadAt: Date | null;
  clientLastReadAt: Date | null;
  /** Newest client message. Seeded to createdAt: the opening message counts. */
  lastClientMessageAt: Date;
  /** Newest admin reply, or null when the team has not replied yet. */
  lastAdminMessageAt: Date | null;
  createdAt: Date;
}

export type MessageSender = "admin" | "client";

/** A reply in an enquiry thread. Keyed by the enquiry's public `ref`. */
export interface EnquiryMessageDoc {
  _id: ObjectId;
  enquiryRef: number;
  sender: MessageSender;
  senderUserId: ObjectId | null;
  body: string;
  createdAt: Date;
}

/* ── calculator rates ──────────────────────────────────────────────────── */

/** One document per tax year; `_id` is the year. Was tax_rates. */
export interface TaxRatesDoc {
  _id: number;
  rates: unknown;
  updatedAt: Date;
}

/**
 * One document per editable calculator; `_id` is the calculator slug.
 * `config` is null when an admin reviewed the code defaults without overriding
 * them: the loader then keeps using the code fallback, so no rate drifts.
 */
export interface CalculatorSettingsDoc {
  _id: string;
  config: unknown | null;
  reviewedAt: Date;
  updatedAt: Date;
}

/** CGT's singleton config. `_id` is always 1. */
export interface CgtSettingsDoc {
  _id: 1;
  config: unknown;
  reviewedAt: Date;
  updatedAt: Date;
}

/** One indexation multiplier per year; `_id` is the year key (e.g. "2002"). */
export interface CgtMultiplierDoc {
  _id: string;
  yearLabel: string;
  sortOrder: number;
  multiplier: number;
  updatedAt: Date;
}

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

export type ProductAudience =
  | "first-time"
  | "trading-up"
  | "switch"
  | "investment";

export interface MortgageProductDoc {
  _id: ObjectId;
  lender: string;
  name: string;
  rateType: RateType;
  ratePercent: number;
  aprcPercent: number;
  maxLtv: number;
  green: boolean;
  /** Free-text badge. The structured fields below drive the maths. */
  cashback: string | null;
  /** Variable rate the loan reverts to when a fixed period ends. */
  revertRatePercent: number | null;
  cashbackPercent: number | null;
  cashbackFlat: number | null;
  /** Smallest loan the rate is offered on; absent or null = no minimum. */
  minLoan?: number | null;
  /** Smallest loan `cashbackFlat` is paid on; absent or null = any loan. */
  cashbackMinLoan?: number | null;
  /** Euro paid to switchers when it beats the other cashback. */
  switcherCash?: number | null;
  /** Rates by loan-to-value or BER, lowest LTV first; absent or null = one rate for everyone. */
  bands?: RateBand[] | null;
  details: string | null;
  audience: ProductAudience[];
  active: boolean;
  updatedAt: Date;
}

/** Central Bank policy numbers. Singleton; `_id` is always 1. */
export interface MortgageSettingsDoc {
  _id: 1;
  ratesAsOf: string;
  ltiFirstTime: number;
  ltiTradingUp: number;
  maxLtvOwner: number;
  maxLtvInvestment: number;
  maxAgeAtEnd: number;
  maxTermOwner: number;
  maxTermInvestment: number;
  updatedAt: Date;
}

/* ── blog ──────────────────────────────────────────────────────────────── */

/**
 * A blog post, written in /admin/posts.
 *
 * Public pages only ever read posts through `publishedFilter` in
 * lib/posts.ts, so a draft cannot leak through a forgotten condition.
 *
 * `publishedAt` is set the first time a post goes live and kept through an
 * unpublish, so republishing does not re-date it, and a non-null value in the
 * past is also what locks `slug`: a URL that has been live may be linked to.
 * `readingMinutes` is denormalised on every save so the listing can leave
 * `blocks` out of its projection.
 */
export interface PostDoc {
  _id: ObjectId;
  /** The public URL segment. Unique index. */
  slug: string;
  title: string;
  /** Card text and meta description. */
  excerpt: string;
  /** The body, as typed blocks; see lib/post-blocks.ts. */
  blocks: Block[];
  category: PostCategory;
  cover: PostImage;
  readingMinutes: number;
  status: PostStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  /** Present only on posts the news agent drafted. Absent on every post an
      admin wrote, so treat it as optional everywhere. */
  origin?: PostOrigin;
}

/** A source the news agent wrote a post from. */
export interface PostOriginSource {
  url: string;
  title: string;
  publisher: string;
  publishedAt: Date | null;
  /** The licence's attribution statement, copied in at draft time so a
      later change to the source list never rewrites an old post's credits. */
  attribution: string;
}

/**
 * Provenance of an AI-drafted post (scripts/news-agent.ts).
 *
 * The save action keeps it through edits: `updatePost` is a `$set` of the
 * editor's fields only. `reviewedBy`/`reviewedAt` are stamped the first time
 * the post is published, which needs the "facts checked" box ticked: that
 * human review is what exempts the post from the EU AI Act's Art. 50(4)
 * labelling duty, so it has to be a real step, not a default.
 */
export interface PostOrigin {
  kind: "ai";
  runId: ObjectId;
  provider: string;
  model: string;
  /** PROMPT_VERSION in lib/news-sources.ts when it was drafted. */
  promptVersion: string;
  format: "single" | "roundup";
  generatedAt: Date;
  sources: PostOriginSource[];
  /** What the reviewer must check: unmatched figures, empty picture slots. */
  flags: string[];
  /** AFFECTED_CALCULATORS keys whose rates this story may change. */
  affects: string[];
  reviewedBy: string | null;
  reviewedAt: Date | null;
}

/**
 * A picture uploaded in the post editor, served at /media/<id>.
 *
 * Stored twice, both already shrunk in the browser: up to 2,000px for the
 * page and up to 900px for cards and thumbnails. `type` and the sizes are
 * read from the bytes on upload (lib/image-info.ts), never taken from the
 * browser, and are what the picture is served with. `sha256` is of the large
 * copy and is unique, so uploading the same picture twice reuses the first.
 * A document never changes after insert, which is what lets /media send it
 * with an immutable cache header.
 */
export interface MediaDoc {
  _id: ObjectId;
  type: ImageType;
  width: number;
  height: number;
  data: Binary;
  smallType: ImageType;
  smallWidth: number;
  smallHeight: number;
  small: Binary;
  /** Bytes of both copies together, for keeping an eye on storage. */
  bytes: number;
  sha256: string;
  uploadedBy: string;
  createdAt: Date;
}

/* ── news agent ────────────────────────────────────────────────────────── */

export type NewsItemStatus =
  /** Matched BLOCKED_TITLES; never sent to the model. */
  | "blocked"
  /** Scored under NEWS_LIMITS.minScore. */
  | "low"
  /** Repeats a recent post. */
  | "duplicate"
  /** Qualified, but past the per-run cap and the round-up's room. */
  | "over-cap"
  /** Too little source text to write from honestly. */
  | "thin"
  /** Drafting failed; retried on the next run while `attempts` < 2. */
  | "failed"
  | "drafted"
  /** Its draft was published. */
  | "published"
  /** Its draft was rejected in the editor; `note` holds the reason. */
  | "rejected"
  /** Its draft was never opened and was removed after NEWS_LIMITS.expireDays. */
  | "expired";

/**
 * Every item the news agent has seen, so nothing is triaged or drafted twice.
 *
 * `_id` is the SHA-256 of the canonical URL (`urlHash` in lib/news-parse.ts),
 * so "have we seen this?" is a primary-key lookup and two runs cannot insert
 * the same item. A TTL index on `firstSeenAt` keeps it bounded; the agent's
 * lookback window is far shorter than the TTL, so an expired row can never
 * come back as new.
 */
export interface NewsItemDoc {
  _id: string;
  url: string;
  sourceId: string;
  title: string;
  publishedAt: Date | null;
  status: NewsItemStatus;
  score: number | null;
  reason: string | null;
  affects: string[];
  postId: ObjectId | null;
  /** Rejection reason, or what went wrong. */
  note: string | null;
  attempts: number;
  runId: ObjectId;
  firstSeenAt: Date;
  updatedAt: Date;
}

export type NewsRunStatus = "running" | "ok" | "failed";

/** One run of the news agent, for the history in /admin/news. */
export interface NewsRunDoc {
  _id: ObjectId;
  trigger: "schedule" | "manual" | "local";
  /** The GitHub Actions run, when it ran there. */
  runUrl: string | null;
  status: NewsRunStatus;
  startedAt: Date;
  finishedAt: Date | null;
  counts: {
    fetched: number;
    fresh: number;
    blocked: number;
    triaged: number;
    qualified: number;
    drafted: number;
    failed: number;
  };
  sources: { id: string; ok: boolean; items: number; error: string | null }[];
  models: { provider: string; model: string; calls: number; tokens: number }[];
  postIds: ObjectId[];
  errors: string[];
  promptVersion: string;
}

/* ── operational ───────────────────────────────────────────────────────── */

/** Best-effort history of every admin rate change. */
export interface RateAuditDoc {
  _id: ObjectId;
  area: string;
  action: string;
  summary: string | null;
  details: unknown;
  changedBy: string | null;
  changedAt: Date;
}

/**
 * Fixed-window throttle counters for public actions.
 *
 * `_id` is the whole (action, keyHash, windowStart) triple, so an upsert is
 * atomic without a second unique index. Identifiers are SHA-256 hashes: raw
 * IPs and email addresses are never stored. A TTL index on `windowStart` keeps
 * the collection bounded without a scheduler.
 */
export interface RateLimitDoc {
  _id: { action: string; keyHash: string; windowStart: Date };
  count: number;
  windowStart: Date;
}

export type ToolkitRequestStatus = "pending" | "sent";

/** A Founders Hub "request a copy" submission. Fulfilment is manual. */
export interface ToolkitRequestDoc {
  _id: ObjectId;
  resourceTitle: string;
  name: string;
  /** Empty when not given. */
  phone: string;
  email: string;
  /** Requester's organisation website, stored with its scheme; empty when not given. */
  website: string;
  purpose: string;
  status: ToolkitRequestStatus;
  sentAt: Date | null;
  createdAt: Date;
}

/** Monotonic sequence sources for public, human-readable ids. */
/** One coin's closing euro price for one past day, cached for the crypto
    calculator (app/lib/crypto-prices.ts). A past close never changes, so
    rows are never updated or expired. _id is "BTC:2026-03-19". */
export interface CryptoPriceDoc {
  _id: string;
  eur: number;
  source: "Coinbase" | "Bitstamp";
  fetchedAt: Date;
}

export interface CounterDoc {
  _id: string;
  seq: number;
}

/**
 * Collation for the email lookups that must ignore case.
 *
 * Strength 2 compares case-insensitively. It has to be passed on the QUERY as
 * well as the index: a query without it will not use a collated index and
 * will match case-sensitively instead, which is a silent wrong answer rather
 * than an error. Every such lookup goes through a helper in this codebase for
 * exactly that reason; see scripts/db-indexes.mjs for the matching indexes.
 */
export const CASE_INSENSITIVE = { locale: "en", strength: 2 } as const;

/**
 * Parse an id that arrived from a form or a URL, or null when it is not one.
 *
 * Stricter than `ObjectId.isValid`, which also accepts any 12-character
 * string and would happily turn a stray word into a valid-looking id.
 */
export function toObjectId(id: string | null | undefined): ObjectId | null {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) return null;
  return new ObjectId(id);
}

/**
 * Parse an enquiry's public reference number, or null when it is not one.
 * Every server action validates a submitted ref through here.
 */
export function toEnquiryRef(value: string | null | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null;
  const ref = Number(value);
  return Number.isSafeInteger(ref) && ref > 0 ? ref : null;
}

/* ── accessors ─────────────────────────────────────────────────────────── */

export const COLLECTIONS = {
  users: "users",
  accounts: "accounts",
  sessions: "sessions",
  verificationTokens: "email_verification_tokens",
  passwordResetTokens: "password_reset_tokens",
  enquiries: "enquiries",
  enquiryMessages: "enquiry_messages",
  taxRates: "tax_rates",
  calculatorSettings: "calculator_settings",
  cgtSettings: "cgt_settings",
  cgtMultipliers: "cgt_multipliers",
  mortgageProducts: "mortgage_products",
  mortgageSettings: "mortgage_settings",
  posts: "posts",
  media: "media",
  rateAudit: "rate_audit",
  rateLimits: "request_rate_limits",
  toolkitRequests: "toolkit_requests",
  counters: "counters",
  newsItems: "news_items",
  newsRuns: "news_runs",
  cryptoPrices: "crypto_prices",
} as const;

async function collection<T extends { _id: unknown }>(
  name: string,
): Promise<Collection<T>> {
  // The driver's Collection<T> requires a Document-shaped T; our _id unions
  // (number, string, composite) are narrower than its default constraint.
  return (await getDb()).collection(name) as unknown as Collection<T>;
}

export const usersCollection = () => collection<UserDoc>(COLLECTIONS.users);
export const accountsCollection = () =>
  collection<AccountDoc>(COLLECTIONS.accounts);
export const verificationTokensCollection = () =>
  collection<VerificationTokenDoc>(COLLECTIONS.verificationTokens);
export const passwordResetTokensCollection = () =>
  collection<PasswordResetTokenDoc>(COLLECTIONS.passwordResetTokens);
export const enquiriesCollection = () =>
  collection<EnquiryDoc>(COLLECTIONS.enquiries);
export const enquiryMessagesCollection = () =>
  collection<EnquiryMessageDoc>(COLLECTIONS.enquiryMessages);
export const taxRatesCollection = () =>
  collection<TaxRatesDoc>(COLLECTIONS.taxRates);
export const calculatorSettingsCollection = () =>
  collection<CalculatorSettingsDoc>(COLLECTIONS.calculatorSettings);
export const cgtSettingsCollection = () =>
  collection<CgtSettingsDoc>(COLLECTIONS.cgtSettings);
export const cgtMultipliersCollection = () =>
  collection<CgtMultiplierDoc>(COLLECTIONS.cgtMultipliers);
export const mortgageProductsCollection = () =>
  collection<MortgageProductDoc>(COLLECTIONS.mortgageProducts);
export const mortgageSettingsCollection = () =>
  collection<MortgageSettingsDoc>(COLLECTIONS.mortgageSettings);
export const postsCollection = () => collection<PostDoc>(COLLECTIONS.posts);
export const mediaCollection = () => collection<MediaDoc>(COLLECTIONS.media);
export const rateAuditCollection = () =>
  collection<RateAuditDoc>(COLLECTIONS.rateAudit);
export const rateLimitsCollection = () =>
  collection<RateLimitDoc>(COLLECTIONS.rateLimits);
export const toolkitRequestsCollection = () =>
  collection<ToolkitRequestDoc>(COLLECTIONS.toolkitRequests);
export const countersCollection = () =>
  collection<CounterDoc>(COLLECTIONS.counters);
export const newsItemsCollection = () =>
  collection<NewsItemDoc>(COLLECTIONS.newsItems);
export const newsRunsCollection = () =>
  collection<NewsRunDoc>(COLLECTIONS.newsRuns);

/**
 * Allocate the next number in a named sequence.
 *
 * `findOneAndUpdate` with `$inc` is atomic server-side, so two enquiries
 * submitted in the same millisecond cannot receive the same ref: which a
 * read-then-write "max + 1" would not guarantee.
 */
export async function nextSequence(name: string): Promise<number> {
  const counters = await countersCollection();
  const doc = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );

  const seq = doc?.seq;
  if (typeof seq !== "number") {
    throw new Error(`Could not allocate a "${name}" sequence number.`);
  }
  return seq;
}
export const cryptoPricesCollection = () =>
  collection<CryptoPriceDoc>(COLLECTIONS.cryptoPrices);
