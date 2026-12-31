// Integration tests for sign-up, confirmation and the unconfirmed-account
// clean-up: the real server actions, Auth.js and scripts/retention-cleanup.ts
// against a throwaway local MongoDB. Not part of `npm test` (CI has no
// database), and in a folder of its own because app/lib/script-imports.test.ts
// holds everything directly in scripts/ to plain-Node imports. Mail is a fake,
// and only a local database is accepted.
//   node --test scripts/tests/signup-security.test.mjs
//   TEST_MONGODB_URI=mongodb://127.0.0.1:27017 node --test scripts/tests/signup-security.test.mjs
import { after as afterAll, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const uri = process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27099";
assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/, "local database only");
const ADMIN = "boss@example.com";
Object.assign(process.env, {
  MONGODB_URI: uri,
  MONGODB_DB: "launch_signup",
  AUTH_SECRET: "test-secret-for-a-throwaway-database",
  AUTH_URL: "https://site.invalid",
  AUTH_GOOGLE_ID: "",
  AUTH_GOOGLE_SECRET: "",
  ADMIN_EMAILS: ADMIN,
  SMTP_HOST: "smtp.invalid",
  SMTP_PORT: "465",
  SMTP_USER: "u",
  SMTP_PASS: "p",
  MAIL_FROM: "a@site.invalid",
});

/* ---- What Next and SMTP provide, faked. The rest is the app's own code. ---- */

const MAIL_MS = 60;
const fake = (globalThis.__fake = {
  mails: [],
  later: [],
  config: null,
  headers: () => new Headers({ "x-real-ip": crypto.randomUUID(), host: "site.invalid" }),
  sendMail: async (mail) => {
    await new Promise((r) => setTimeout(r, MAIL_MS));
    fake.mails.push(mail);
  },
});
globalThis.fetch = () => {
  throw new Error("no test may reach the network");
};
const js = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
const realUrl = (spec) => import.meta.resolve(spec);
const STUBS = {
  "next/headers": js(`export const headers = async () => __fake.headers();
    export const cookies = async () => ({ get() {}, getAll: () => [], set() {}, delete() {} });`),
  "next/server": js(`import s from ${JSON.stringify(realUrl("next/server.js"))};
    export const { NextResponse, NextRequest } = s; export const after = (fn) => { __fake.later.push(fn); };`),
  "next/navigation": realUrl("next/navigation.js"),
  nodemailer: js(`export default { createTransport: () => ({ sendMail: (m) => __fake.sendMail(m) }) };`),
};
const nextAuth = realUrl("next-auth");
registerHooks({
  resolve(spec, ctx, next) {
    if (STUBS[spec]) return { url: STUBS[spec], shortCircuit: true };
    // Only the app's import, so that the wrapper can still reach the real one.
    if (spec === "next-auth" && ctx.parentURL?.endsWith("/auth.ts")) {
      return {
        url: js(`import real from ${JSON.stringify(nextAuth)}; export * from ${JSON.stringify(nextAuth)};
          export default (config) => real((__fake.config = config));`),
        shortCircuit: true,
      };
    }
    if (spec.startsWith(".") && ctx.parentURL?.startsWith("file:")) {
      const base = fileURLToPath(new URL(spec, ctx.parentURL));
      for (const end of [".ts", "/index.ts"]) {
        if (existsSync(base + end)) return { url: pathToFileURL(base + end).href, shortCircuit: true };
      }
    }
    return next(spec, ctx);
  },
});

const logged = [];
for (const level of ["log", "info", "warn", "error"]) {
  console[level] = (...args) => logged.push(args.map((a) => (a instanceof Error ? `${a.stack} ${a.cause?.err}` : JSON.stringify(a))).join(" "));
}

const { getMongoClient, getDb } = await import("../../app/lib/mongodb.ts");
const { signup } = await import("../../app/signup/actions.ts");
const { confirmEmailAction } = await import("../../app/auth/confirm/actions.ts");
const { login } = await import("../../app/login/actions.ts");
const { requestResetCode } = await import("../../app/forgot-password/actions.ts");
const { createVerificationToken } = await import("../../app/lib/auth/tokens.ts");
const { hashPassword, verifyPassword } = await import("../../app/lib/auth/password.ts");

const db = await getDb();
const users = db.collection("users");
const tokens = db.collection("email_verification_tokens");

/* ---- Steps a person takes. ---- */

const E = "alice@example.com";
const OWNER = "owner-password-1";
const STRANGER = "stranger-password-1";
const form = (fields) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const settle = async () => {
  for (const fn of fake.later.splice(0)) await fn();
};
/** Posts the form the way an old cached page or a script would: a password
    field is sent too, and must count for nothing. */
const register = async (email, password = STRANGER) => {
  const state = await signup({}, form({ full_name: "Some Name", email, password }));
  await settle();
  return state;
};
const linkIn = (mail) => mail.text.match(/token=([0-9a-f]{64})/)[1];
const confirm = async (token, password, next = "") => {
  try {
    return await confirmEmailAction({}, form({ token, password, next }));
  } catch (err) {
    if (!err.digest?.startsWith("NEXT_REDIRECT")) throw err;
    return { to: err.digest.split(";")[2] };
  }
};
const signsIn = async (email, password) => {
  try {
    return !(await login({}, form({ email, password }))).error;
  } catch (err) {
    if (!err.digest?.startsWith("NEXT_REDIRECT")) throw err;
    return true;
  }
};
const seed = async (doc) =>
  (await users.insertOne({ name: "Some Name", image: null, role: "client", emailVerified: null, passwordHash: null, createdAt: new Date(), ...doc })).insertedId;
const REFUSED = { to: "/login?notice=confirm" };

beforeEach(async () => {
  await db.dropDatabase();
  await users.createIndex({ email: 1 }, { unique: true });
  await tokens.createIndex({ tokenHash: 1 }, { unique: true });
  fake.mails.length = 0;
  fake.later.length = 0;
});
afterAll(async () => {
  await db.dropDatabase();
  await (await getMongoClient()).close();
});

/* ---- Whose password works. ---- */

test("signing up stores no password, and nobody can sign in before confirming", async () => {
  assert.equal((await register(E)).checkEmail, true);
  const user = await users.findOne({ email: E });
  assert.equal(user.passwordHash, null);
  assert.equal(user.emailVerified, null);
  assert.equal(await signsIn(E, STRANGER), false);
});

test("stranger first, then owner: only the owner's password works", async () => {
  await register(E, STRANGER);
  await register(E, OWNER);
  assert.equal(await users.countDocuments(), 1);
  assert.deepEqual(await confirm(linkIn(fake.mails.at(-1)), OWNER), { to: "/portal" });
  assert.equal(await signsIn(E, STRANGER), false);
  assert.equal(await signsIn(E, OWNER), true);
});

test("stranger only, and the owner opens the mail she did not ask for", async () => {
  await register(E, STRANGER);
  await confirm(linkIn(fake.mails[0]), OWNER);
  assert.equal(await signsIn(E, STRANGER), false);
  assert.equal(await signsIn(E, OWNER), true);
});

test("owner first, then stranger: before or after she confirms, nothing of the stranger's works", async () => {
  await register(E, OWNER);
  await register(E, STRANGER);
  assert.deepEqual(await confirm(linkIn(fake.mails[0]), OWNER), REFUSED); // replaced by the newer link
  await confirm(linkIn(fake.mails[1]), OWNER);
  await register(E, STRANGER);
  assert.equal(fake.mails[2].subject, "You already have an account");
  assert.doesNotMatch(fake.mails[2].text, /token=/);
  assert.equal(await tokens.countDocuments(), 0);
  assert.equal(await signsIn(E, STRANGER), false);
  assert.equal(await signsIn(E, OWNER), true);
});

test("an old pending account with a stranger's hash: confirming overwrites it", async () => {
  const id = await seed({ email: E, passwordHash: await hashPassword(STRANGER) });
  await confirm(await createVerificationToken(id), OWNER);
  const { passwordHash, emailVerified } = await users.findOne({ _id: id });
  assert.ok(emailVerified);
  assert.equal(await verifyPassword(STRANGER, passwordHash), false);
  assert.equal(await verifyPassword(OWNER, passwordHash), true);
});

test("an old pending account with a stranger's hash: Google sign-in still clears it", async () => {
  const id = await seed({ email: E, passwordHash: await hashPassword(STRANGER) });
  await createVerificationToken(id);
  await fake.config.events.signIn({ user: { id: id.toHexString(), email: E }, account: { provider: "google" } });
  const user = await users.findOne({ _id: id });
  assert.ok(user.emailVerified);
  assert.equal(user.passwordHash, null);
  assert.equal(await tokens.countDocuments(), 0);
});

test("an ADMIN_EMAILS address: a stranger gains nothing, the owner becomes admin", async () => {
  await register(ADMIN, STRANGER);
  assert.equal(await signsIn(ADMIN, STRANGER), false);
  await confirm(linkIn(fake.mails[0]), OWNER);
  assert.equal(await signsIn(ADMIN, STRANGER), false);
  assert.equal(await signsIn(ADMIN, OWNER), true);
  assert.equal((await users.findOne({ email: ADMIN })).role, "admin");
});

/* ---- The link. ---- */

test("a short password is refused and the link still works, on the page and on Auth.js's own endpoint", async () => {
  await register(E);
  const token = linkIn(fake.mails[0]);
  for (const bad of ["", "short12"]) {
    assert.deepEqual(await confirm(token, bad), { error: "Password must be at least 8 characters." });
    const provider = fake.config.providers.find((p) => p.options?.id === "verify-email").options;
    assert.equal(await provider.authorize({ token, password: bad }), null);
    assert.equal(await provider.authorize({ token }), null);
  }
  assert.equal(await tokens.countDocuments(), 1);
  assert.deepEqual(await confirm(token, OWNER), { to: "/portal" });
});

test("a used, unknown, malformed or expired link changes nothing", async () => {
  await register(E);
  const token = linkIn(fake.mails[0]);
  await confirm(token, OWNER);
  for (const t of [token, "f".repeat(64), "", '{"$gt":""}']) assert.deepEqual(await confirm(t, STRANGER), REFUSED);
  const id = await seed({ email: "late@example.com" });
  const late = await createVerificationToken(id);
  await tokens.updateOne({ userId: id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  assert.deepEqual(await confirm(late, STRANGER), REFUSED);
  assert.equal((await users.findOne({ _id: id })).emailVerified, null);
  assert.equal(await signsIn(E, STRANGER), false);
  assert.equal(await signsIn(E, OWNER), true);
});

test("a link still alive on a confirmed account cannot reset its password", async () => {
  const id = await seed({ email: E, emailVerified: new Date(), passwordHash: await hashPassword(OWNER) });
  assert.deepEqual(await confirm(await createVerificationToken(id), STRANGER), REFUSED);
  assert.equal(await signsIn(E, STRANGER), false);
  assert.equal(await signsIn(E, OWNER), true);
});

test("two confirms at once: exactly one wins, and only its password works", async () => {
  await register(E);
  const token = linkIn(fake.mails[0]);
  const [a, b] = await Promise.all([confirm(token, OWNER), confirm(token, STRANGER)]);
  assert.deepEqual([a.to, b.to].sort(), [REFUSED.to, "/portal"]);
  assert.equal(await signsIn(E, OWNER), a.to === "/portal");
  assert.equal(await signsIn(E, STRANGER), b.to === "/portal");
});

test("`next` is followed inside the site only", async () => {
  for (const [next, to] of [["/portal/settings", "/portal/settings"], ["/.//evil.ie", "/portal"], ["/ga//evil.ie", "/portal"], ["https://evil.ie", "/portal"]]) {
    const id = await seed({ email: `${crypto.randomUUID()}@example.com` });
    assert.deepEqual(await confirm(await createVerificationToken(id), OWNER, next), { to }, next);
  }
});

test("no link and no password was ever logged", async () => {
  await register(E);
  const token = linkIn(fake.mails[0]);
  await confirm(token, "short12");
  await confirm(token, OWNER);
  await confirm(token, OWNER);
  assert.ok(logged.length > 0, "the failures above are logged");
  assert.doesNotMatch(logged.join("\n"), /[0-9a-f]{64}|owner-password|stranger-password|short12/);
});

/* ---- Sign-up tells nobody who has an account. ---- */

test("new, pending and confirmed addresses get the same answer in about the same time", async (t) => {
  await seed({ email: "pending@example.com" });
  await seed({ email: "confirmed@example.com", emailVerified: new Date(), passwordHash: await hashPassword(OWNER) });
  const times = { new: [], pending: [], confirmed: [] };
  for (let i = 0; i < 41; i++) {
    await db.collection("request_rate_limits").deleteMany({});
    // Each round starts with a different kind, so warm-up favours none.
    for (const kind of [0, 1, 2].map((n) => Object.keys(times)[(n + i) % 3])) {
      const email = `${kind}${kind === "new" ? i : ""}@example.com`;
      const start = performance.now();
      const state = await signup({}, form({ full_name: "Some Name", email }));
      times[kind].push(performance.now() - start);
      assert.deepEqual(state, { checkEmail: true, values: { email, fullName: "Some Name" } });
      await settle();
    }
  }
  const median = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];
  const ms = Object.values(times).map(median);
  t.diagnostic(`sign-up median ms: new ${ms[0].toFixed(2)}, pending ${ms[1].toFixed(2)}, confirmed ${ms[2].toFixed(2)} (a mail takes ${MAIL_MS})`);
  assert.equal(fake.mails.length, 123);
  assert.ok(Math.max(...ms) - Math.min(...ms) < 5, `medians differ: ${ms}`);
  assert.ok(Math.max(...ms) < MAIL_MS, "the answer must not wait for the mail");
});

test("two sign-ups for one new address at once make one account and say the same", async () => {
  const states = await Promise.all([1, 2].map(() => signup({}, form({ full_name: "Some Name", email: E }))));
  assert.deepEqual(states[0], states[1]);
  await Promise.all(fake.later.splice(0).map((fn) => fn()));
  assert.equal(await users.countDocuments({ email: E }), 1);
});

test("the sign-up limit per address still holds", async () => {
  for (let i = 0; i < 3; i++) assert.equal((await register(E)).checkEmail, true);
  assert.match((await register(E)).error, /Too many account creation attempts/);
  assert.equal(fake.mails.length, 3);
});

/* ---- Asking for a reset code. ---- */

test("the reset form answers before it looks the address up, and only a confirmed one gets mail", async () => {
  await seed({ email: E, emailVerified: new Date(), passwordHash: "x" });
  await seed({ email: "pending@example.com" });
  for (const email of [E, "pending@example.com", "nobody@example.com"]) {
    assert.deepEqual(await requestResetCode({}, form({ email })), { sent: true, email });
    assert.equal(fake.mails.length, 0); // nothing the visitor waits for depends on the address
    await settle();
    assert.equal(fake.mails.splice(0).length, email === E ? 1 : 0, email);
  }
});

/* ---- The clean-up script. ---- */

const cleanup = (...args) =>
  execFileSync(process.execPath, [fileURLToPath(new URL("../retention-cleanup.ts", import.meta.url)), ...args], { encoding: "utf8" });
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

test("clean-up deletes only accounts never confirmed in 7 days", async () => {
  const old = daysAgo(8);
  await seed({ email: "due@example.com", createdAt: old });
  await seed({ email: "due-with-hash@example.com", createdAt: old, passwordHash: "x" });
  await seed({ email: "fresh@example.com", createdAt: daysAgo(6) });
  await seed({ email: "confirmed@example.com", createdAt: old, emailVerified: old });
  await seed({ email: ADMIN, createdAt: old, role: "admin" });
  const linked = await seed({ email: "linked@example.com", createdAt: old });
  await db.collection("accounts").insertOne({ userId: linked, provider: "google", providerAccountId: "1", type: "oidc" });
  const asked = await seed({ email: "asked@example.com", createdAt: old });
  await db.collection("enquiries").insertMany([
    { ref: 1, userId: asked, email: "asked@example.com", lastClientMessageAt: old, lastAdminMessageAt: null },
    { ref: 2, userId: null, email: "guest@example.com", lastClientMessageAt: old, lastAdminMessageAt: null },
  ]);
  const undated = await seed({ email: "undated@example.com" });
  await users.updateOne({ _id: undated }, { $unset: { createdAt: "" } });
  await seed({ email: "null-date@example.com", createdAt: null });
  // Asked for a fresh link on day 7: it must still work.
  await createVerificationToken(await seed({ email: "live-link@example.com", createdAt: old }));
  const { insertedId } = await tokens.insertOne({ userId: (await users.findOne({ email: "due@example.com" }))._id, tokenHash: "old", expiresAt: daysAgo(1) });
  assert.ok(insertedId); // an expired link keeps nothing

  assert.match(cleanup("--dry-run"), /2 unconfirmed account\(s\) due \(0 deleted\)/);
  assert.equal(await users.countDocuments(), 10);
  assert.match(cleanup(), /2 unconfirmed account\(s\) due \(2 deleted\)/);
  assert.deepEqual((await users.distinct("email")).sort(), [
    "asked@example.com", ADMIN, "confirmed@example.com", "fresh@example.com", "linked@example.com", "live-link@example.com", "null-date@example.com", "undated@example.com",
  ]);
  assert.equal(await db.collection("enquiries").countDocuments(), 2);
  assert.match(cleanup(), /0 unconfirmed account\(s\) due/);
});

test("clean-up of 5,000 accounts stays within its budget", async (t) => {
  const ids = (await users.insertMany(
    Array.from({ length: 5000 }, (_, i) => ({ email: `u${i}@example.com`, role: "client", emailVerified: i % 2 ? daysAgo(30) : null, createdAt: daysAgo(30) })),
  )).insertedIds;
  await db.collection("accounts").insertMany(Array.from({ length: 1000 }, (_, i) => ({ userId: ids[i], provider: "google", providerAccountId: String(i) })));
  const { unconfirmedAccountFilter } = await import("../../app/lib/retention.ts");
  const start = performance.now();
  const filter = unconfirmedAccountFilter(new Date(), await db.collection("accounts").distinct("userId"));
  const due = await users.countDocuments(filter);
  const { deletedCount } = await users.deleteMany(filter);
  const took = performance.now() - start;
  t.diagnostic(`5,000 accounts, ${deletedCount} deleted: ${took.toFixed(0)} ms`);
  assert.equal(due, 2000);
  assert.equal(deletedCount, 2000);
  assert.ok(took < 1000, `took ${took} ms`);
});
