import test from "node:test";
import assert from "node:assert/strict";
import {
  existingAccountHtml,
  existingAccountSubject,
  existingAccountText,
} from "./signup-existing-email.ts";

const base = {
  loginUrl: "https://www.irishfintax.ie/login",
  resetUrl: "https://www.irishfintax.ie/forgot-password",
  firmName: "Irish Fintax",
};

test("both parts point at signing in and at resetting", () => {
  for (const part of [existingAccountText(base), existingAccountHtml(base)]) {
    assert.match(part, /irishfintax\.ie\/login/);
    assert.match(part, /irishfintax\.ie\/forgot-password/);
  }
});

test("the subject says what happened", () => {
  assert.equal(existingAccountSubject(), "You already have an account");
});

test("it never carries a password, a code or a token", () => {
  /* This goes to an address that already has an account. It is a pointer back
     to the sign-in page, not a credential, and must never become one. */
  for (const part of [existingAccountText(base), existingAccountHtml(base)]) {
    assert.doesNotMatch(part, /token=/i);
    assert.doesNotMatch(part, /\bcode\b/i);
    assert.doesNotMatch(part, /password is\b|your password:/i);
  }
});

test("someone who did not sign up is told nothing changed", () => {
  for (const part of [existingAccountText(base), existingAccountHtml(base)]) {
    assert.match(part, /No new account was created/);
    assert.match(part, /password has not changed/);
  }
});

test("there is a plain-text alternative and it is not the HTML", () => {
  const text = existingAccountText(base);
  assert.doesNotMatch(text, /<[a-z]/i);
  assert.match(text, /^Hi there,/);
  assert.match(text, /Irish Fintax$/);
});

test("nothing the account holder typed can reach the mail: it greets nobody by name", () => {
  // A caller that still passes a name must not bring it back.
  const input = { ...base, name: "CallNow+353-1-5550100_to_claim_your_refund" };
  assert.match(existingAccountText(input), /^Hi there,\n/);
  assert.match(existingAccountHtml(input), />Hi there,</);
  for (const part of [existingAccountText(input), existingAccountHtml(input)]) assert.doesNotMatch(part, /CallNow/);
});
