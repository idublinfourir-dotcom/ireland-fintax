import test from "node:test";
import assert from "node:assert/strict";
import { safeRedirectOr, safeRedirectPath } from "./safe-redirect.ts";

test("keeps ordinary same-origin paths", () => {
  for (const p of ["/portal", "/admin", "/portal/settings", "/a/b?c=d", "/x#y"]) {
    assert.equal(safeRedirectPath(p), p, p);
  }
});

test("rejects a protocol-relative URL", () => {
  assert.equal(safeRedirectPath("//evil.ie"), null);
  assert.equal(safeRedirectPath("//evil.ie/phish"), null);
});

test("rejects the backslash form the naive check lets through", () => {
  /* The bug this module exists for. A browser treats "\" as "/" in the
     authority position, so every one of these leaves the site even though
     each starts with a single "/". */
  for (const p of ["/\\evil.ie", "/\\/evil.ie", "/\\\\evil.ie", "/\\evil.ie/phish"]) {
    assert.equal(safeRedirectPath(p), null, p);
  }
});

test("rejects every spelling that collapses to a double slash", () => {
  /* These stay on our origin while parsing, and only the PATH that comes out
     starts with "//", which a redirect then reads as another site. */
  const hidden = [
    "/.//evil.ie", "/./\\evil.ie", "/.\\/evil.ie", "/.\\\\evil.ie", "/..//evil.ie", "/a/..//evil.ie",
    "/%2e//evil.ie", "/%2E%2e//evil.ie", "/a/%2e%2e/\\evil.ie", "/portal/../..//evil.ie/x?y=1#z",
    "/\t/evil.ie", "/\n/evil.ie", "/\r/evil.ie", "/\t\\evil.ie", "/.\n//evil.ie", " //evil.ie", "\t//evil.ie",
    "///evil.ie", "////evil.ie", "/\\\t/evil.ie", "//user@evil.ie", "//evil.ie:443/x",
    // Behind a language prefix, which the site may strip.
    "/ga//evil.ie", "/ar/\\evil.ie", "/es/.//evil.ie", "/en/%2e//evil.ie", "/hi/\t/evil.ie",
  ];
  for (const p of hidden) assert.equal(safeRedirectPath(p), null, JSON.stringify(p));
});

test("whatever comes back stays on the site when it is followed", () => {
  // Still encoded, a slash or backslash is an ordinary character in a path.
  for (const p of ["/%2F/evil.ie", "/%2Fevil.ie", "/%5Cevil.ie", "/%5C%5Cevil.ie", "/%09/evil.ie", "/ga/%5Cevil.ie", "/x?next=//evil.ie", "/x#//evil.ie"]) {
    const out = safeRedirectPath(p);
    if (out !== null) assert.equal(new URL(out, "https://www.irishfintax.ie").host, "www.irishfintax.ie", p);
  }
  assert.equal(safeRedirectPath("/x?next=//evil.ie"), "/x?next=//evil.ie");
});

test("rejects an absolute URL, whatever the scheme", () => {
  for (const p of ["https://evil.ie", "http://evil.ie", "javascript:alert(1)", "data:text/html,x"]) {
    assert.equal(safeRedirectPath(p), null, p);
  }
});

test("rejects anything not anchored at the root", () => {
  for (const p of ["portal", "../admin", "", "   ", null, undefined]) {
    assert.equal(safeRedirectPath(p), null, JSON.stringify(p));
  }
});

test("returns what survived parsing, not the raw input", () => {
  // Traversal is resolved away rather than passed through.
  assert.equal(safeRedirectPath("/portal/../admin"), "/admin");
});

test("falls back when the value is not usable", () => {
  assert.equal(safeRedirectOr("/\\evil.ie", "/portal"), "/portal");
  assert.equal(safeRedirectOr("/admin", "/portal"), "/admin");
  assert.equal(safeRedirectOr(null, "/portal"), "/portal");
});
