/* How long personal data is kept, as promised on /privacy. Pure, so the rule
   is unit-tested; scripts/retention-cleanup.ts applies it once a day
   (.github/workflows/retention.yml). Change the privacy page with it. */

/** Questions, their replies and resource requests are deleted this long
    after the last activity. */
export const RETENTION_YEARS = 2;

/** An account whose email address was never confirmed is deleted this long
    after it was created. */
export const UNCONFIRMED_DAYS = 7;

/** The moment before which data is out of date: `years` before `now`. */
export function retentionCutoff(now: Date, years: number = RETENTION_YEARS): Date {
  const cutoff = new Date(now.getTime());
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - years);
  return cutoff;
}

/** Questions whose last message, from either side, is before the cutoff.
    `lastAdminMessageAt: null` also matches a question never answered. */
export function staleEnquiryFilter(cutoff: Date) {
  return {
    lastClientMessageAt: { $lt: cutoff },
    $or: [{ lastAdminMessageAt: null }, { lastAdminMessageAt: { $lt: cutoff } }],
  };
}

/** Resource requests made before the cutoff. */
export function staleToolkitRequestFilter(cutoff: Date) {
  return { createdAt: { $lt: cutoff } };
}

/** Accounts whose address was never confirmed in time. `keep` holds the ids of
    accounts with a linked provider, a question or a confirmation link that is
    still good: those are never deleted here, and neither is an admin. `$lt` on a date never matches a missing
    `createdAt`, so old rows without one are left alone. */
export function unconfirmedAccountFilter<Id>(now: Date, keep: Id[]) {
  return {
    emailVerified: null,
    role: { $ne: "admin" },
    createdAt: { $lt: new Date(now.getTime() - UNCONFIRMED_DAYS * 24 * 60 * 60 * 1000) },
    _id: { $nin: keep },
  };
}
