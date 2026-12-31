/* The site mails addresses that visitors type (signup, reset, replies). A crafted
   one must not add a recipient. nodemailer 10.1.3 and older failed these:
   GHSA-8c8m-p3m8-cjg8, GHSA-m943-m63m-w62w, GHSA-85x2-q946-cp5h.
   jsonTransport builds the envelope and sends nothing. */
import { test } from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";

const recipients = async (to: string) => {
  const info = await nodemailer
    .createTransport({ jsonTransport: true })
    .sendMail({ from: "site@example.ie", to, subject: "s", text: "t" });
  return info.envelope.to;
};

test("a normal address is the only recipient", async () => {
  assert.deepEqual(await recipients("client@example.ie"), ["client@example.ie"]);
});

test("an address hidden in a comment is not a recipient", async () => {
  assert.deepEqual(await recipients("client@example.ie (a (b) , evil@example.com)"), ["client@example.ie"]);
  assert.deepEqual(await recipients("(a (b) c, evil@example.com) client@example.ie"), ["client@example.ie"]);
});

test("a semicolon in a group's comment does not release an address", async () => {
  assert.deepEqual(await recipients("team: (a;b evil@example.com) , client@example.ie;"), ["client@example.ie"]);
});
