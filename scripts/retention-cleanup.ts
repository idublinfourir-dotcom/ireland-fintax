// Delete personal data past its retention period (app/lib/retention.ts), as
// /privacy promises: questions with their replies, resource requests, and
// accounts whose email address was never confirmed.
//   node scripts/retention-cleanup.ts            delete
//   node scripts/retention-cleanup.ts --dry-run  count only
// Run daily by .github/workflows/retention.yml. Logs counts, never people.
import { MongoClient } from "mongodb";
import { dbName, mongoUri } from "./load-env.mjs";
import {
  RETENTION_YEARS,
  retentionCutoff,
  staleEnquiryFilter,
  staleToolkitRequestFilter,
  unconfirmedAccountFilter,
} from "../app/lib/retention.ts";

const dryRun = process.argv.includes("--dry-run");
const now = new Date();
const cutoff = retentionCutoff(now);
const client = new MongoClient(mongoUri(), { serverSelectionTimeoutMS: 15_000 });

try {
  await client.connect();
  const db = client.db(dbName);
  const enquiries = db.collection("enquiries");
  const messages = db.collection("enquiry_messages");
  const requests = db.collection("toolkit_requests");
  const users = db.collection("users");

  const refs = (await enquiries.find(staleEnquiryFilter(cutoff), { projection: { ref: 1 } }).toArray())
    .map((e) => e.ref);
  const staleRequests = await requests.countDocuments(staleToolkitRequestFilter(cutoff));

  // The filter goes to deleteMany itself, so an account confirmed while this
  // runs no longer matches and stays.
  const keep = [
    ...(await db.collection("accounts").distinct("userId")),
    ...(await enquiries.distinct("userId")),
    // Someone who asked again on day 7 holds a link that is still good.
    ...(await db.collection("email_verification_tokens").distinct("userId", { expiresAt: { $gt: now } })),
  ];
  const unconfirmed = unconfirmedAccountFilter(now, keep);
  const staleAccounts = await users.countDocuments(unconfirmed);

  let deletedMessages = 0;
  let deletedQuestions = 0;
  let deletedRequests = 0;
  let deletedAccounts = 0;
  if (!dryRun) {
    // Replies first: a stop half way leaves questions behind for the next
    // run, never replies without their question.
    if (refs.length) {
      deletedMessages = (await messages.deleteMany({ enquiryRef: { $in: refs } })).deletedCount;
      deletedQuestions = (await enquiries.deleteMany({ ref: { $in: refs } })).deletedCount;
    }
    deletedRequests = (await requests.deleteMany(staleToolkitRequestFilter(cutoff))).deletedCount;
    deletedAccounts = (await users.deleteMany(unconfirmed)).deletedCount;
  }

  console.log(
    `[retention] ${dryRun ? "dry run, " : ""}${RETENTION_YEARS}-year cutoff ${cutoff.toISOString()}: ` +
      `${refs.length} question(s) due (${deletedQuestions} deleted, ${deletedMessages} replies), ` +
      `${staleRequests} resource request(s) due (${deletedRequests} deleted), ` +
      `${staleAccounts} unconfirmed account(s) due (${deletedAccounts} deleted)`,
  );
} finally {
  await client.close();
}
