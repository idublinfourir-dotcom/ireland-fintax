// Integration tests for what the public forms give away: the scrambled keys
// of the rate limiter, the reset form's answer time and the greeting of the
// sign-up mail. The real functions against a throwaway local MongoDB, set up
// the way signup-security.test.mjs is: mail is a fake, nothing reaches the
// network, and only a local database is accepted.
//   node --test scripts/tests/forms-privacy.test.mjs
import { after as afterAll, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const uri = process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27099";
assert.match(uri, /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/, "local database only");
const SECRET = "test-secret-for-a-throwaway-database";
Object.assign(process.env, {
  MONGODB_URI: uri,
  MONGODB_DB: "launch_s2",
  AUTH_SECRET: SECRET,
  AUTH_URL: "https://site.invalid",
  AUTH_GOOGLE_ID: "",
  AUTH_GOOGLE_SECRET: "",
  ADMIN_EMAILS: "",
  SMTP_HOST: "smtp.invalid",
  SMTP_PORT: "465",
  SMTP_USER: "u",
  SMTP_PASS: "p",
  MAIL_FROM: "a@site.invalid",
});

const MAIL_MS = 60;
const IP = "203.0.113.7";
const fake = (globalThis.__fake = {
  mails: [],
  later: [],
  ip: IP,
  mailFails: false,
  headers: () => new Headers({ "x-real-ip": fake.ip, host: "site.invalid" }),
  sendMail: async (mail) => {
    await new Promise((r) => setTimeout(r, MAIL_MS));
    if (fake.mailFails) throw new Error("the mail server refused");
    fake.mails.push(mail);
  },
});
globalThis.fetch = () => {
  throw new Error("no test may reach the network");
};
const js = (code) => `data:text/javascript,${encodeURIComponent(code)}`;
const STUBS = {
  "next/headers": js(`export const headers = async () => __fake.headers();
    export const cookies = async () => ({ get() {}, getAll: () => [], set() {}, delete() {} });`),
  "next/server": js(`import s from ${JSON.stringify(import.meta.resolve("next/server.js"))};
    export const { NextResponse, NextRequest } = s; export const after = (fn) => { __fake.later.push(fn); };`),
  "next/navigation": import.meta.resolve("next/navigation.js"),
  nodemailer: js(`export default { createTransport: () => ({ sendMail: (m) => __fake.sendMail(m) }) };`),
};
registerHooks({
  resolve(spec, ctx, next) {
    if (STUBS[spec]) return { url: STUBS[spec], shortCircuit: true };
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
  console[level] = (...args) => logged.push(args.map((a) => (a instanceof Error ? a.stack : JSON.stringify(a))).join(" "));
}

const { getMongoClient, getDb } = await import("../../app/lib/mongodb.ts");
const { allowPublicAction } = await import("../../app/lib/rate-limit.ts");
const { requestResetCode } = await import("../../app/forgot-password/actions.ts");
const { signup } = await import("../../app/signup/actions.ts");
const { hashPassword } = await import("../../app/lib/auth/password.ts");

const db = await getDb();
const users = db.collection("users");
const limits = db.collection("request_rate_limits");
const EMAIL = "alice@example.com";

const form = (fields) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const settle = async () => {
  for (const fn of fake.later.splice(0)) await fn();
};
const hit = (identity = EMAIL, max = 100) =>
  allowPublicAction({
    action: "test",
    identity,
    ip: { max: 100, windowSeconds: 3600 },
    identityLimit: { max, windowSeconds: 3600 },
  });
const keys = async () => (await limits.find().toArray()).map((d) => d._id.keyHash).sort();
const confirmed = async (email) =>
  users.insertOne({ name: "Alice", email, image: null, role: "client", emailVerified: new Date(), passwordHash: await hashPassword("a-password-1"), createdAt: new Date() });

beforeEach(async () => {
  await db.dropDatabase();
  await users.createIndex({ email: 1 }, { unique: true });
  Object.assign(fake, { ip: IP, mailFails: false });
  process.env.AUTH_SECRET = SECRET;
  for (const list of [fake.mails, fake.later, logged]) list.length = 0;
});
afterAll(async () => {
  await db.dropDatabase();
  await (await getMongoClient()).close();
});

/* ---- The rate limiter's keys. ---- */

test("one address gives one key, and another secret gives another", async () => {
  await hit();
  const first = await keys();
  assert.equal(first.length, 2); // the IP and the email
  await hit(` ${EMAIL.toUpperCase()} `);
  assert.deepEqual(await keys(), first);

  await limits.deleteMany({});
  process.env.AUTH_SECRET = "another-secret";
  await hit();
  for (const key of await keys()) assert.ok(!first.includes(key));
});

test("a stored key cannot be found by hashing every address", async () => {
  await hit();
  const plain = [`ip:${IP}`, `identity:${EMAIL}`].map((v) => createHash("sha256").update(v).digest("hex"));
  for (const key of await keys()) assert.ok(!plain.includes(key));
  assert.doesNotMatch(JSON.stringify(await limits.find().toArray()), /203\.0\.113|alice/);
});

test("with no secret the limiter still counts and still blocks", async () => {
  delete process.env.AUTH_SECRET;
  assert.deepEqual([await hit(EMAIL, 1), await hit(EMAIL, 1)], [true, false]);
});

test("the limit still blocks, per email and per IP address", async () => {
  const answers = [];
  for (let i = 0; i < 4; i++) answers.push(await hit(EMAIL, 3));
  assert.deepEqual(answers, [true, true, true, false]);
  assert.equal(await hit("someone-else@example.com", 3), true);

  const perIp = () =>
    allowPublicAction({ action: "ip-test", identity: crypto.randomUUID(), ip: { max: 2, windowSeconds: 3600 }, identityLimit: { max: 100, windowSeconds: 3600 } });
  assert.deepEqual([await perIp(), await perIp(), await perIp()], [true, true, false]);
  fake.ip = "203.0.113.8";
  assert.equal(await perIp(), true);
});

/* ---- The reset form. ---- */

test("a known and an unknown email get the same answer in about the same time", async (t) => {
  await confirmed(EMAIL);
  const times = { [EMAIL]: [], "nobody@example.com": [] };
  for (let i = 0; i < 41; i++) {
    await limits.deleteMany({});
    // The order turns each round, so warm-up favours neither.
    const order = Object.keys(times);
    if (i % 2) order.reverse();
    for (const email of order) {
      const start = performance.now();
      const state = await requestResetCode({}, form({ email }));
      times[email].push(performance.now() - start);
      assert.deepEqual(state, { sent: true, email });
      await settle();
    }
  }
  const [known, unknown] = Object.values(times).map((list) => list.toSorted((a, b) => a - b)[list.length >> 1]);
  t.diagnostic(`reset median ms: known ${known.toFixed(2)}, unknown ${unknown.toFixed(2)} (a mail takes ${MAIL_MS})`);
  assert.equal(fake.mails.length, 41);
  assert.ok(Math.abs(known - unknown) < 5, `medians differ: ${known} and ${unknown}`);
  assert.ok(Math.max(known, unknown) < MAIL_MS, "the answer must not wait for the mail");
});

test("the reset limit is counted before the answer, for an unknown email too", async () => {
  for (const email of [EMAIL, "nobody@example.com"]) {
    for (let i = 0; i < 3; i++) assert.equal((await requestResetCode({}, form({ email }))).sent, true);
    assert.match((await requestResetCode({}, form({ email }))).error, /Too many reset requests/);
  }
});

test("a reset mail that fails is logged without the address, and the answer is the same", async () => {
  await confirmed(EMAIL);
  fake.mailFails = true;
  assert.deepEqual(await requestResetCode({}, form({ email: EMAIL })), { sent: true, email: EMAIL });
  await settle();
  assert.match(logged.join("\n"), /NOT sent/);
  assert.doesNotMatch(logged.join("\n"), /alice@example\.com/);
});

/* ---- The sign-up and reset mails. ---- */

test("a name typed by a stranger never reaches a mail, not even once the account carries it", async () => {
  const full_name = "Prize evil.example <b>now</b>";
  await confirmed(EMAIL);
  await users.updateOne({ email: EMAIL }, { $set: { name: full_name } });
  for (const email of ["new@example.com", "new@example.com", EMAIL]) {
    assert.equal((await signup({}, form({ full_name, email }))).checkEmail, true);
    await settle();
  }
  await requestResetCode({}, form({ email: EMAIL }));
  await settle();
  assert.equal(fake.mails.length, 4);
  for (const { text, html } of fake.mails) {
    assert.match(text, /^Hi there,/);
    assert.match(html, />Hi there,</);
    assert.doesNotMatch(text + html, /Prize|evil\.example/);
  }
});
