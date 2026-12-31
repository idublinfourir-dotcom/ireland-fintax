import { test } from "node:test";
import assert from "node:assert/strict";
import { validateToolkitRequest } from "./toolkit-request-validation.ts";

const ok = {
  name: "Aoife O'Brien",
  phone: "",
  email: "aoife.o'brien+vat@acme.ie",
  website: "",
  purpose: "Turnover is < 85,000: do I register?",
};

test("phone and website may be left out", () => {
  assert.deepEqual(validateToolkitRequest(ok), { errors: {}, values: ok });
  assert.deepEqual(validateToolkitRequest({ ...ok, phone: "  ", website: " " }).values, ok);
});

test("phone and website are still checked when filled", () => {
  const good = validateToolkitRequest({ ...ok, phone: "+353 (0)1 234-5678", website: "acme.ie" });
  assert.deepEqual(good.errors, {});
  assert.equal(good.values.website, "https://acme.ie/");
  assert.deepEqual(validateToolkitRequest({ ...ok, phone: "12", website: "acme" }).errors, {
    phone: "phoneInvalid",
    website: "websiteInvalid",
  });
});

test("name, email and purpose are required", () => {
  assert.deepEqual(validateToolkitRequest({ ...ok, name: "", email: " ", purpose: "" }).errors, {
    name: "nameMissing",
    email: "emailMissing",
    purpose: "purposeMissing",
  });
});

test("a website that is not http(s) is refused", () => {
  for (const website of [
    "javascript:alert(1)",
    "JavaScript:alert(1)//acme.ie",
    "javascript://acme.ie/%0aalert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://acme.ie",
    "//acme",
    "https://acme.ie@javascript:1",
  ])
    assert.equal(validateToolkitRequest({ ...ok, website }).errors.website, "websiteInvalid", website);
});

test("10,000 characters are refused in every field", () => {
  const long = "1".repeat(10_000);
  assert.deepEqual(
    validateToolkitRequest({ name: long, phone: long, email: `${long}@acme.ie`, website: `${long}.ie`, purpose: long }).errors,
    { name: "nameLong", phone: "phoneLong", email: "emailLong", website: "websiteLong", purpose: "purposeLong" },
  );
});

test("markup is refused in every field", () => {
  const tag = "<img src=x onerror=alert(1)>";
  assert.deepEqual(
    validateToolkitRequest({ name: tag, phone: tag, email: "<b>a@acme.ie</b>", website: tag, purpose: `Hi </p>${tag}` }).errors,
    { name: "plainText", phone: "phoneInvalid", email: "emailInvalid", website: "websiteInvalid", purpose: "plainText" },
  );
});

test("an email cannot add headers to the admin's mailto link", () => {
  for (const email of ["a?bcc=evil@acme.ie", "boss%40evil.ie,aoife@acme.ie", "a;b@acme.ie", "a@acme.ie,b"])
    assert.equal(validateToolkitRequest({ ...ok, email }).errors.email, "emailInvalid", email);
});
