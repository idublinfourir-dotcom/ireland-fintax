/* Unit tests for the browser side of a form's server action.
   Run: node --test --experimental-strip-types app/lib/guard-action.test.ts */

import { test } from "node:test";
import assert from "node:assert/strict";
import * as nodeModule from "node:module";

/* Next's bundler finds "next/navigation"; plain Node needs the extension.
   Cast because the installed Node types are older than registerHooks. */
type Next = (spec: string, ctx: unknown) => unknown;
(nodeModule as unknown as {
  registerHooks(hooks: { resolve(spec: string, ctx: unknown, next: Next): unknown }): void;
}).registerHooks({
  resolve: (spec, ctx, next) => next(spec === "next/navigation" ? "next/navigation.js" : spec, ctx),
});
const { guardAction } = await import("./guard-action.ts");
const { redirect } = await import("next/navigation.js");

type State = { error?: string; email?: string; sent?: boolean };
const form = (email: string) => {
  const f = new FormData();
  f.set("email", email);
  return f;
};
const offline = (f: FormData): State => ({ error: "offline", email: String(f.get("email")) });

test("a lost connection becomes a message and keeps the typed email", async () => {
  const run = guardAction<State>(() => Promise.reject(new TypeError("Failed to fetch")), { offline });
  assert.deepEqual(await run({}, form("a@b.ie")), { error: "offline", email: "a@b.ie" });
});

test("a redirect passes through, so a successful sign-in still moves on", async () => {
  const run = guardAction<State>(async () => redirect("/portal"), { offline });
  await assert.rejects(run({}, form("a@b.ie")), (err: { digest?: string }) => /^NEXT_REDIRECT;.*\/portal/.test(err.digest ?? ""));
});

test("a failed check never calls the server; a passed one does", async () => {
  let calls = 0;
  const run = guardAction<State>(async () => ({ sent: Boolean(++calls) }), {
    check: (f) => (f.get("email") ? null : { error: "empty" }),
    offline,
  });
  assert.deepEqual(await run({}, form("")), { error: "empty" });
  assert.equal(calls, 0);
  assert.deepEqual(await run({}, form("a@b.ie")), { sent: true });
});
