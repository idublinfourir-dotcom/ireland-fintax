## Irish Fintax: Agent Instructions

Persistent rules for repo. Apply **every Agent session** automatically.
Git push/merge workflow: see `CLAUDE.md`.


## Project

**Irish Fintax** is a learning platform for Irish tax and personal
finance (Oct 2026 direction): calculators, guides and an "Ask a question"
form, not a firm with services. The copy never calls the site free. UK copy + tone: professional, plain
English, no jargon. Public pages are in English and Irish: see "Languages" below. See "Direction: LEARNING PLATFORM" in `CLAUDE.md`.



## Stack

- **Next.js 16** (App Router)
- **React 19**, **TypeScript**
- **Tailwind CSS v4** (`app/globals.css` with `@theme` tokens)
- **Framer Motion** (`motion` package, import from `motion/react`): scroll reveals (its `inView`), count-up, home cards
- **MongoDB** (official `mongodb` driver) + **Auth.js v5** (`next-auth@beta`, `@auth/mongodb-adapter`, JWT sessions)
- **Fonts:** Fraunces (display), Geist (body): loaded in `app/layout.tsx`

Commands: `npm run dev` · `npm run build` · `npm run lint`

---

## Structure

```
app/
  page.tsx, about/, contact/   # marketing routes
  _services/, _pricing/  # parked: unrouted, every /services URL redirects home
  tools/             # Accountants Hub: the 8 Ireland tax calculators
  personal/          # Personal Hub: mortgage/, stamp-duty/, investment/
  blog/              # public blog: /blog index + /blog/[slug] posts
  _pricing/          # hidden route: see "Hidden for now" below
  login/, signup/, portal/, admin/, auth/{confirm,callback}/  # auth routes
  components/      # UI, layout, sections + motion primitives
  api/auth/[...nextauth]/  # Auth.js handler (sign-in, OAuth callback, sign-out)
  lib/content.ts   # site config, services, pricing, copy data
  lib/i18n.ts      # languages, URL prefix rules, number/plural/date helpers (pure)
  lib/messages/    # translated copy, one module per area, all languages side by side
  lib/images.ts    # curated Unsplash URLs (used as CSS background-image)
  lib/roving-keys.ts # arrow keys for custom radio groups and tabs
  lib/search-data.ts # the pure parts of the structured data (JSON-LD)
  lib/mongodb.ts   # lazy MongoClient singleton + getDb()
  lib/db-config.ts # connection-string env reads, driver-free (edge-safe)
  lib/collections.ts # every collection: document types + typed accessors
  lib/posts.ts     # blog posts: publishedFilter, public + admin reads/writes
  lib/post-blocks.ts # the blocks a post is built from: parse, pages, contents
  lib/media.ts     # uploaded blog pictures (MongoDB `media`), served at /media
  lib/auth/        # config (roles, feature flags), guards, password, tokens
  lib/mail-config.ts # SMTP env reads, nodemailer-free (edge-safe)
  lib/mailer.ts    # SMTP transport + sendMail (server only)
  lib/*-email.ts   # the message layouts: enquiry ack, admin reply, signup
  globals.css      # brand tokens, easing/animation tokens, base styles
auth.ts            # Auth.js: adapter + Credentials + Google (Node runtime only)
auth.config.ts     # edge-safe half: session strategy, callbacks, Google
proxy.ts           # (Next 16 middleware) gates /portal, /admin; language prefix; CSP
db/schema.md       # collections, indexes, and why each shape is what it is
scripts/db-*.mjs   # check connectivity · create indexes · seed
scripts/news-agent.ts  # the news agent (GitHub Actions); app/lib/news-*.ts
.github/workflows/news-agent.yml  # its twice-weekly schedule
```

- **Motion primitives** (client components, all reduced-motion safe):
  `reveal.tsx` (scroll fade-up), `count-up.tsx` (stats), `clip-reveal.tsx`
  (image clip), `accordion.tsx` (FAQ), `back-to-top.tsx`. For `reveal.tsx` and
  `clip-reveal.tsx` the HTML is visible: the effect sets `data-reveal` to
  `wait`, then `in`, and globals.css does the motion. `accordion.tsx` keeps the
  answers in the HTML, `hidden` when closed, with no motion.
- **Home hero.** `HeroMotion` (`hero-video.tsx`) wraps `Hero` in `app/page.tsx`
  and shares the clips' state with the carousel. Using a card stops only the
  cards; the pause button stops the cards and the video.

- **Pages** compose section components; keep pages thin.
- **Copy + structured data** live in `app/lib/content.ts`: edit there, don't hardcode in components.
  Copy on a translated page lives in `app/lib/messages/` instead, in every language (see "Languages").
- **Reusable UI** (`Button`, `Card`, etc.) → `app/components/ui.tsx`.
- **Page sections** (Hero, Faq, etc.) → `app/components/sections.tsx`.
- **Server actions** → colocate with route (e.g. `app/contact/actions.ts`).


## Hidden for now (since 2026-08-20)

Pricing is hidden site-wide until the fee model is decided. Nothing was
deleted: every item is a comment-out or a reversible rename, so unhiding
means undoing exactly this list. Don't re-add pricing links or fee claims
elsewhere while this stands.

| What | Where | How it was hidden |
| --- | --- | --- |
| `/pricing` route | `app/pricing/` → `app/_pricing/` | Underscore-prefixed folders are private in the App Router, so the route no longer resolves. The page, `PricingTable` and `pricingTiers`/`pricingAddons` in `app/lib/content.ts` are untouched. |
| Header nav link | `app/components/site-header.tsx` (`secondaryLinks`) | Entry removed; restore `{ href: "/pricing", label: "Pricing" }`. Covers desktop nav and mobile menu: both render the same array. |
| Footer link | `app/components/site-footer.tsx` (`firmLinks`) | Entry removed; restore `{ label: "Pricing", href: "/pricing" }`. |
| Sitemap URL | `app/sitemap.ts` | `"/pricing"` removed from `staticPages`. |
| Portal quick-link card | `app/portal/page.tsx` | "Plans & pricing" card removed. |
| Pricing FAQ | `app/components/sections.tsx` (`faqs`) | "How does your pricing work?" commented out in place. |
| Process step wording | `app/components/sections.tsx` (`steps`) | "Fixed-fee proposal" / "Clear scope, fixed monthly fee. No surprises." → "Written proposal" / "Clear scope, agreed upfront. No surprises."; original in a comment. |
| Contact next-steps bullet | `app/contact/page.tsx` (`nextSteps`) | "A fixed-fee proposal in writing" reworded to drop the fee claim; original in a comment. |

Whenever anything else gets hidden rather than deleted, add a row here.


## Conventions

- Functional React components; default exports for pages/layouts.
- Tailwind utility classes only: use brand tokens (`canvas`, `surface`, `ink`, `ink-body`, `muted`, `primary-*`, `secondary-*`, `navy-*`), not arbitrary hex in components.
  `--color-field` is the border of inputs, selects and textareas, set through
  `--color-line` in globals.css.
- Display headings: `font-display`; body: default `font-sans`.
- Preserve accessibility: skip link, semantic HTML, focus states.
- SEO: use `metadata` exports on pages; site URL + defaults in `app/layout.tsx`.
- Minimize scope: match existing patterns; no refactor of unrelated files.
- No new dependencies unless task clearly needs them.

### Hubs & navigation

- **Display names (Oct 2026):** the hubs are shown to visitors as **Tax
  Calculation Hub** (`/tools/*`), **Accounts and Finance** (`/toolkits`) and
  **Personal Finance Tools** (`/personal/*`). Code, comments and the notes
  below still use the older internal names (Accountants Hub, Founders Hub,
  Personal Hub); the URLs did not change. The longer names fill the desktop
  nav row, so the signed-in account pill shows only the avatar at `xl`.

- The nav has **two tool hubs, and they are audience splits, not topic splits**:
  **Accountants Hub** (`/tools/*`, business/practice tax calculators) and
  **Personal Hub** (`/personal/*`, personal finance). Mortgage moved from the
  first to the second on 2026-08-31; `/tools/ireland` is a permanent redirect in
  `next.config.ts`, so don't delete it and don't re-add mortgage to
  `CALCULATOR_TOOLS`.
- Each hub's entries live in **one array** that drives both its header dropdown
  and its on-page switcher: `CALCULATOR_TOOLS` in `calculator-tabs.tsx`,
  `PERSONAL_TOOLS` in `personal-tabs.tsx`. Adding a tool = adding an entry
  there, plus a `sitemap.ts` line. Both switchers render through the shared
  `ToolTabs`; keep them visually identical.
- The desktop nav row is **full at 6 top-level links** in the `max-w-7xl`
  container. A seventh needs the row re-designed (or a link demoted into a
  dropdown), not another entry appended.

### Motion & imagery

- Animate with **Framer Motion** (`motion/react`): never hand-rolled
  IntersectionObserver. Reuse primitives in `app/components/` before adding new.
- Animate `transform` / `opacity` only; custom ease-out is `ease-snappy`
  token (`cubic-bezier(0.23,1,0.32,1)`); UI ≤300ms, reveals ~600 to 900ms.
- Every motion respects `prefers-reduced-motion` (drop movement, keep content);
  SSR renders final/visible state for SEO + JS-off.
- **`transform` on ancestor breaks `position: sticky` on descendants**: never
  wrap sticky-aside grid in `Reveal` (or any transformed element).
- Header is **`sticky top-0` on `<header>` element itself** (not inner
  div: inner sticky child fills short parent, can't stick).
- Photos = CSS `background-image` from `lib/images.ts` over gradient scrim
  (no `next/image` remote config); verify any new Unsplash URL returns 200.

### Auth & data

- **Auth = Auth.js v5 (`next-auth@beta`) with the MongoDB adapter.** Config is
  **split in two on purpose**: `auth.config.ts` is edge-safe (session strategy,
  callbacks, Google) and is all `proxy.ts` imports; `auth.ts` adds the adapter,
  the Credentials providers and the events, and must only ever load in the Node
  runtime. Importing `auth.ts` from the middleware pulls the MongoDB driver onto
  the edge and breaks the build: don't.
- **Sessions are JWTs, not database rows.** Not optional: the Credentials
  provider only works with the JWT strategy. `getSessionUser()` therefore reads
  the session with no network call, which is what lets the root layout call it
  on every route. Guards live in `lib/auth/guards.ts` (`requireUser`,
  `requireAdmin`, `requireClient`, `getSessionUser`).
- **Roles.** `ADMIN_EMAILS` (comma-separated, case-insensitive) is the
  allow-list. Applied **once, at account creation**, on every sign-in path (password or Google) by
  `roleForEmail` in `lib/auth/config.ts`. Nothing else writes `role`, so a
  client cannot self-promote. The role rides in the JWT and the jwt callback in
  `auth.ts` re-reads it at most once a minute, so a role edited directly in the
  database takes effect within about a minute. Change an
  existing account with a `db.users.updateOne` (see `db/schema.md`).
- **Signup requires verified email ownership.** `app/signup/actions.ts` creates
  the account with `emailVerified: null` and emails a single-use token
  (`lib/auth/tokens.ts`: only its SHA-256 is stored). `/auth/confirm` shows a
  form that asks for the password, and only its POST (`app/auth/confirm/actions.ts`)
  redeems the token, so mail scanners that open links in advance cannot spend
  it. The sign-up form never takes a password: whoever posts it has not proved
  the address. The `verify-email` Credentials provider checks the length before
  the token is spent, then writes `emailVerified` and `passwordHash` together,
  only where `emailVerified` is still null, and signs the user in. Never split
  that write or drop that filter. `authorize` refuses to sign in an account whose
  `emailVerified` is still null. Never relax that: confirmation is the boundary
  that lets guest enquiries be claimed by address. The action refuses up front
  when no SMTP backend is configured (`isSignupEmailConfigured`, which is now
  just `isMailerConfigured`): mail is best-effort everywhere else in this app,
  but here the link is the second half of the transaction, and creating an
  account nobody can ever confirm is worse than declining.
- **Signup answers identically for every address.** A new account, an
  existing unconfirmed one whose link is reissued, and an existing CONFIRMED
  one all end on the same screen. Each used to be distinguishable, and each
  answered "is this address registered with this firm?": the confirmed case
  said "an account with this email already exists", the unconfirmed case said
  so on the check-your-email screen via a `resent` flag, and a duplicate-key
  race said it a third way. A confirmed address is instead told by email
  (`lib/signup-existing-email.ts`) that no second account was made, with
  sign-in and reset links, so someone who genuinely forgot is not left waiting
  for a confirmation that will never arrive. Everything that
  depends on the address runs in `after()`, once the response is sent. Never
  await it: the wait for the mail or the insert would tell the cases apart.
  Don't reintroduce a branch that reports which case happened.
- **An address that already has an account cannot sign up again.** A confirmed
  account gets no second account. An UNCONFIRMED one does not create a second
  account and, importantly, does not have its name or password hash rewritten:
  the action only reissues the confirmation link, because whoever posts the
  form has not proved they own the address. The form takes no password now; an
  old pending account may still hold a hash a stranger chose, and confirming
  overwrites it. Never write `passwordHash` in the sign-up action.
  A real owner who has forgotten their password uses `/forgot-password`, not
  this form.
- **Accounts never confirmed are deleted 7 days after creation**
  (`lib/retention.ts`, run daily by `retention.yml`): never an admin, a linked
  account, one with a question or a confirmation link that is still good, or
  one without `createdAt`. Integration tests:
  `node --test scripts/tests/signup-security.test.mjs` (needs a local MongoDB).
- **Password reset is a code, not a link.** `/forgot-password` has two server
  actions on two separate throttle keys, because asking for a code is an
  email-volume problem and submitting one is a brute-force problem. Step 1
  emails an 8-digit single-use code (`lib/auth/reset-tokens.ts`, SHA-256 at
  rest, 15-minute window, burnt after 5 wrong guesses); step 2 redeems it,
  sets the password and signs the user in. Things that are load-bearing:
  - **Step 1 answers identically for every address.** Unknown, unconfirmed, a
    refused SMTP send and a database error all render the same screen and are
    logged instead. A reset form that answers differently is an
    account-enumeration oracle, and what it leaks here is "this person is a
    client of this firm". The **signup and sign-in forms were both closed the
    same way** (Sep 2026): see below; all three now answer identically.
  - The send is **best-effort**, unlike signup's. There is no half-made
    account to roll back, and surfacing a send failure would confirm the
    address exists.
  - The password is validated **before** the code is redeemed. The code is
    single-use, so the other order burns it on a password the form could have
    rejected for free. It uses `validatePassword` from `account-validation.ts`,
    the same one the settings page uses.
  - **No digit count appears in any user-visible copy**, and `looksLikeCode`
    accepts a range rather than the generator's current length. Pinning either
    would reject codes already in an inbox the moment that constant moved.
    `reset-email.test.ts` enforces the copy rule; assert on the word `digit`,
    never on a spelled-out number, since `/eight/` matches `font-weight`.
  - An **unconfirmed** address gets no code. A password would not help, since
    `authorize` refuses unconfirmed accounts, and treating the code as proof of
    the address would make reset a second route to `emailVerified`. That field
    is what lets guest enquiries be claimed, and reset deliberately does **not**
    call `claimVerifiedGuestEnquiries`.
  - A **Google-only account can set a password here** (approved decision), so
    it ends up with both sign-in methods. Gate step 1 on `passwordHash` if that
    is ever reversed.
- **A JWT session is checked against the database once a minute, and that is
  the only database read in the session path.** `auth.config.ts` reads it
  never, on purpose, because `proxy.ts` imports that file and a query there
  pulls the MongoDB driver onto the edge. So the check is layered on in
  `auth.ts` and covers two things, both of which end the session by returning
  null from the `jwt` callback:
  - **The account no longer exists.** Without this a deleted account keeps
    working until its token expires, 30 days by default, so deleting a user
    would not actually revoke their access. It also catches a token minted
    against a different `MONGODB_DB` on the same cluster, which is easy to do
    locally and otherwise presents as a phantom signed-in user with no account
    row. Note the role then reads as `client`, because the `session` callback
    does `token.role === "admin" ? "admin" : "client"` and anything that is not
    exactly `"admin"` falls through to client. That default is silent.
  - **The password was reset after the token was minted** (see below).

  Revocation is therefore **not instant**: up to a minute, the cost of JWT
  sessions with no row to delete. A database error fails open and keeps the
  session, which is the only branch that keeps one it could not verify.
- **A reset revokes older sessions via `passwordChangedAt`.** Sessions are
  JWTs with no row to delete, so the stamp on the account is the mechanism:
  the `jwt` callback in `auth.ts` compares it against the `pwdAt` the token
  carries from its own sign-in and returns null when the token is older. It
  compares against `pwdAt` and **not** the token's `iat`, which moves forward
  on every re-stamp and would leave a race. The check is layered on in
  `auth.ts`, never in `auth.config.ts`, which `proxy.ts` imports and which must
  never reach for the database. It is rate-limited to one query per session per
  minute, so revocation is not instant: a session can survive up to a minute.
  The settings page's own password change stamps this too (since `f9eb056`),
  so it revokes every other session. The one place that doesn't is the fresh
  sign-in `updatePasswordAction` does right after, which re-mints THIS
  browser's token so the author is not signed out by their own change.
- **The emailed confirmation link's host comes from `AUTH_URL`, not from the
  request.** `resolveEmailOrigin` (`app/lib/site-origin.ts`, pure and tested)
  puts AUTH_URL first and the `Origin` header second. The reverse, which is
  what this did originally, means a link built on a dev server reads
  `http://localhost:3000` and is dead on every device except that one, which
  most mail clients will not even hyperlink. It is also the wrong shape on
  principle: the host of a link this app puts in someone's inbox should not
  come from a request header. Keep the header as the local fallback, since
  there is no AUTH_URL locally and the header is then exactly right.
- **Google OAuth** is Auth.js' own provider. Google's authorized redirect URI is
  **this app's** `<origin>/api/auth/callback/google`, one entry per host.
  `allowDangerousEmailAccountLinking` is on deliberately: Google verifies
  addresses, so signing in with Google reaches the account you already
  registered instead of dead-ending on a duplicate. Auth.js itself creates and links OAuth
  accounts with `emailVerified: null`: it only stamps that field for its own
  Email provider: so the `signIn` event in `auth.ts` sets it for the `google`
  provider. Don't remove that: without it a password set later on the settings
  page can never sign in. **That same one-time stamp also clears
  `passwordHash` and the account's pending confirmation links** (Oct 2026). An
  old unconfirmed account can hold a password whoever posted the signup form
  chose, which proves nothing about the address, so linking it to Google must
  not make that password work. Never drop the `passwordHash: null` from that
  write. The `signIn` callback in `auth.config.ts` also refuses a Google
  profile with `email_verified` not true, since the linking rests on it, and it
  runs before Auth.js links anything. `/auth/callback` is now only a
  role-router (admins → /admin, else /portal); it does no code exchange.
  The button hides itself when `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` are unset:
  the flag is read server-side and threaded down as a prop, because the browser
  cannot see server-only env.
- **Enquiry ownership uses `enquiries.userId` exclusively in the portal.**
  Matching guest enquiries by email is allowed only in
  `claimVerifiedGuestEnquiries`, called from the `signIn` **event** in `auth.ts`
  and only for the `verify-email` and `google` providers: the two paths that
  just proved the address. Never add an email fallback to portal reads/actions:
  an unproved address is not an ownership boundary.
- **`enquiries.ref`, not `_id`, is the public enquiry id.** The portal and admin
  inbox render it as `Ref #0042`, so it stays a short incrementing number from
  the `counters` collection (`nextSequence`, atomic `$inc`). Server actions
  still validate it with the `/^\d+$/` shape via `toEnquiryRef`.
- **Unread state is denormalised.** `lastClientMessageAt` / `lastAdminMessageAt`
  live on the enquiry and are written by `addThreadMessage`: always insert
  replies through it, never straight into `enquiry_messages`, or the unread
  badge drifts from the thread. `ADMIN_UNREAD_FILTER` and `isUnreadForAdmin` are
  the query and in-memory forms of the same test; keep them in step.
- **Header auth read SERVER-SIDE**: root layout calls `getSessionUser()` and
  passes `user` (email/name/avatar/role) to `<SiteHeader>`; logout is the
  **server action** in `app/auth/actions.ts`. Do **not** read the session in the
  browser for the header. `/admin` and `/portal` render own shells (sidebar +
  topbar); `ChromeGate` hides public header/footer there.
- **One data path.** Every read and write goes through `lib/collections.ts`
  (typed accessors over `lib/mongodb.ts`). There is no client-side database
  access and no public database API, so every read and write is already behind
  server code and a session check.
- **Case-insensitive email lookups need the collation on the QUERY, not just
  the index** (`CASE_INSENSITIVE` in `lib/collections.ts`). Omitting it silently
  matches case-sensitively instead of erroring. Two places rely on it: claiming
  guest enquiries, and the Founders Hub per-address throttle.
- **Schema** lives in **`db/schema.md`** (narrative) and `lib/collections.ts`
  (authoritative types). MongoDB needs no DDL, so `scripts/db-indexes.mjs` is
  the migration equivalent: run it, then `scripts/db-seed.mjs`, on a new
  cluster.
- **Secrets** live in `.env.local` locally: the full key list is in the
  committed **`.env.example`** template (values never committed):
  `MONGODB_URI` **or** `DB_USER`/`DB_PASSWORD`/`DB_CLUSTER`, `MONGODB_DB`,
  **`AUTH_SECRET`**, `AUTH_URL` (prod), `ADMIN_EMAILS`, `AUTH_GOOGLE_ID`/
  `AUTH_GOOGLE_SECRET`, and the `SMTP_*` / `MAIL_*` keys. Same keys
  set in the hosting provider's project env for prod. Never echo or commit them.
  The news agent's model keys (`GROQ_API_KEY`, `OPENROUTER_API_KEY`) live in
  the **GitHub repository's Actions secrets** with the DB keys, since that is
  where it runs; only `GITHUB_DISPATCH_TOKEN` goes in the hosting env.
- **Security headers.** The request-independent ones (HSTS, X-Frame-Options
  DENY, nosniff, Referrer-Policy, Permissions-Policy) are set in
  `next.config.ts` (`headers()`, all routes). **CSP is NOT there**: it carries
  a per-request nonce, so it is built and set in `proxy.ts` instead, on both
  the request and the response. `script-src` is `'self' 'nonce-<random>'
  'strict-dynamic'` (plus dev-only `'unsafe-eval'`), with no blanket
  `'unsafe-inline'` on scripts since `9e499c7`. `style-src` keeps
  `'unsafe-inline'` deliberately (React/Tailwind set inline styles at
  runtime; nonces don't apply there). `connect-src` is `'self'` alone: the
  database is server-side only and Google sign-in is a top-level redirect,
  not a cross-origin fetch.

### Crypto tax calculator (`/tools/ireland-crypto-tax`)

- Maths in `app/lib/ireland-crypto-cgt.ts` (pure, unit-tested): each sale is
  matched with buys of the last four weeks, latest first, then first in, first
  out; a loss followed by a buy-back within four weeks only counts against
  those coins; losses and the exemption go against higher-rate gains first.
  The rate and exemption come from the CGT calculator's settings
  (`getCgtData`), so there is nothing separate to edit.
- Prices: `POST /api/crypto-prices` takes `{ items: [{ coin, date }] }` and
  answers from `app/lib/crypto-prices.ts`: Coinbase Exchange first, Bitstamp
  as the fallback, both public and keyless. Past days are cached for good in
  `crypto_prices`; today's price is not cached. The route is rate limited per
  visitor and site-wide. The coin list on the page is the live union of both
  exchanges' euro pairs, cached for a day.
- Only a ticker and a date ever reach the server, never amounts: the privacy
  notice says so, and it must stay true.
- Tests never call the exchanges: unit tests inject a fake `fetch`, and the
  e2e server is started with `CRYPTO_PRICE_TEST_ORIGIN` pointing at the fake
  in `e2e/fake-exchange.ts`. Leave that variable unset everywhere else.

### Editable calculator rates (CGT, VAT, Corp Tax, R&D, Capital Allowances, CAT)

- Six calculators (`ireland-cgt`, `ireland-vat`, `ireland-corporation-tax`,
  `ireland-rd-tax-credit`, `ireland-capital-allowances`, `ireland-cat`) share one
  **DB-first-with-code-fallback** pattern so an admin updates rates after a
  Budget with no redeploy:
  - Each calculator's maths + rates live in a pure `app/lib/ireland-<x>.ts`
    (`*_CONFIG_DEFAULT` is the code fallback, `parse<X>Config` validates a
    stored blob): no React/IO, unit-tested.
  - `app/lib/<x>-data.ts` wraps the shared `getCalculatorConfig` (from
    `app/lib/calculator-settings.ts`) to read one document per calculator from
    `calculator_settings` (`_id` = calculator slug); falls back to the code
    default on a missing document, invalid value, or DB error: never throws,
    never renders broken numbers.
  - `app/admin/<x>-rates/{page,actions,‑manager}.tsx` is a **two-phase**
    preview→confirm editor: phase 1 validates (`app/lib/<x>-guardrails.ts`) and
    returns a diff (`app/lib/rate-diff.ts`); phase 2 re-parses the previewed
    payload and writes via `saveCalculatorConfig`, then logs to `rate_audit`
    (`app/lib/rate-audit.ts`, area `<x>-settings`). `requireAdmin` re-checked on
    both phases.
  - `app/lib/editable-calculators.ts` registers each calculator (label, admin
    href, reviewed-at loader) so the admin dashboard's review-reminder + nav
    badge cover all six.
  - CGT is the one exception with extra state: it also keeps a
    `cgt_multipliers` collection (indexation multipliers) alongside
    `cgt_settings`, and its own two-collection loader.
  - Its CSV import has **no row or size cap, deliberately** (owner's call,
    Sep 2026). The route is admin-only and the rows are re-validated after the
    round-trip, so the cap would only ever limit a trusted user pasting a large
    legitimate file. A security pass will flag this as unbounded input: it is
    not an oversight, leave it.
  - Adding a **new** editable calculator = clone this file set (cheapest
    reference: `ireland-cat.ts` + `cat-data.ts` + `admin/cat-rates/*`, added
    2026-07): do not invent a new storage shape.

### Outbound email (SMTP)

- **EmailJS is gone.** Everything this site sends goes over plain SMTP through
  `app/lib/mailer.ts` (nodemailer). `sendMail` is best-effort: it returns
  `false` and logs on a missing config or a refused send, and never throws, so
  a mail problem can never take down the database write that preceded it. It is
  server-only.
- Config is `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS`, plus optional
  `MAIL_FROM` and `MAIL_REPLY_TO` (both default to `SMTP_USER`). With none set,
  sending is a logged no-op and the app still works. The env reads live in
  `app/lib/mail-config.ts`, **free of the nodemailer import on purpose**:
  `lib/auth/config.ts` reads `isMailerConfigured` for the signup gate and is
  pulled into the edge middleware bundle, exactly like `db-config.ts` is kept
  free of the MongoDB driver. Do not collapse the two mail modules into one.
- Currently pointed at a **Zoho mailbox** (`smtp.zoho.com:465`), with
  `MAIL_FROM` carrying the Irish Fintax display name in front of its address.
  Zoho wants a 12-character **app password**, not the login password, and
  `smtppro.zoho.com` answers `554 5.7.8 Access Restricted` for this account on
  both 465 and 587: do not "fix" the host to it. `node scripts/mail-check.mjs
  [recipient]` authenticates, and optionally sends, without touching the app.
- All three message bodies are composed in this repo, so their layout is
  reviewable and changes in a commit: `app/lib/reply-email.ts` (admin reply to
  a client), `app/lib/enquiry-email.ts` (acknowledgement to whoever submitted
  the contact form) and `app/lib/signup-email.ts` (the confirmation link). They
  share one shell, `app/lib/email-layout.ts`, because three hand-maintained
  copies of the same table drift. Email clients are hostile: tables for
  structure, inline styles only, no `<style>` blocks, 600px width. Every
  interpolated value goes through `escapeHtml`, and every message ships a
  plain-text alternative (its absence is a spam signal). All four modules are
  pure and unit-tested.
- **Enquiries**: `app/contact/actions.ts` writes the document, then
  acknowledges to the **customer** under `after()` so the send never blocks the
  form response. There is deliberately **no notification email to the firm**:
  new enquiries surface in `/admin/enquiries` with an unread badge, which is
  how the team sees them. `ENQUIRY_TO_EMAIL` is gone with the EmailJS keys.
- **Admin replies**: `app/admin/enquiries/actions.ts` posts the reply into the
  thread, then emails the client under `after()`. The composer carries an "Also
  email the client" checkbox (`EmailCopyToggle` in `chat-panel.tsx`, ticked by
  default). Unticked, the reply is portal-only and no send is attempted. It
  reads as `formData.get("email_copy") !== null`, because an unchecked checkbox
  is absent from FormData rather than false. The toggle lives in the chat-panel
  module, not the admin page, because it needs `useFormStatus` and that only
  works inside the form.
- Recipient is the **account's** email when the enquiry has been claimed,
  falling back to the address typed on the form for guest enquiries, so a
  client who changed their address still gets the reply.
- There is deliberately **no "Reply by email" mailto button** any more. It was
  removed when the composer started emailing: two routes to the same action
  meant replies sent from a mail client never appeared in the thread.
- The reply email is **greeting + the admin's text + firm name, and nothing
  else**: no quoted enquiry, no portal link, no timestamp. That is a product
  decision, not an oversight. Do not "helpfully" append context to it.
- The reply email is a copy, not a channel: nothing parses inbound mail, so a
  client replying from their mail app reaches the mailbox but not the thread.
  Two-way would need an inbound provider writing a `sender: "client"` message.

### Contact form

- Public signup and contact submissions use DB-backed fixed-window throttling
  from `app/lib/rate-limit.ts` (per IP + per normalised email). Only identifiers
  hashed with `AUTH_SECRET` (HMAC-SHA-256) are stored in `request_rate_limits`;
  never store raw IP/email throttle keys or replace this with per-process
  memory on serverless.
- Public forms call their server action through `useFormAction`
  (`app/components/use-form-action.ts`) or `guardAction`: browser checks first,
  typed text kept, a message when the server cannot be reached.
  `/contact?topic=site-problem` picks the site-problem topic; any other value
  is ignored.
- `app/components/contact-form.tsx` is a 3-step wizard (topic → enquiry →
  details) but posts as **one native form**: every step's `<fieldset>` stays
  mounted and toggles via the `hidden` attribute, never conditional render:
  FormData only serialises mounted inputs, so unmounting a step would silently
  drop its fields from the submit. If you add a step, keep this mount-all/
  hide-inactive shape.

### Founders Hub (`/toolkits`)

- **The Founders Hub never hosts a file.** No upload form, no storage bucket, no public
  download link: for memos, templates, tax/VAT forms, setup guides or anything
  else. This is a product decision, not a missing feature: do not add an upload
  path, an object store or a direct download link back.
  (Blog pictures are the one exception, approved Oct 2026: they are uploaded
  in the post editor and stored in MongoDB. See "Blog" below. That does not
  open the door to documents.)
- Phone and website are optional on the request form (stored as empty strings,
  hidden in the admin list). The field checks are in
  `app/lib/toolkit-request-validation.ts`.
- The catalogue **is** `app/lib/toolkit-content.ts` (a pure module, no DB).
  Adding a resource = adding an entry there. `toolkit-types.ts` holds the
  categories and the title→slug helper both the browser and the request route
  use.
- Fulfilment is manual: visitor requests on `/toolkits/request/[slug]` →
  row in `toolkit_requests` → a team member emails the file from their own
  mailbox via `/admin/toolkits` → **Mark sent**
  (`app/admin/toolkits/request-status-button.tsx`, which shows a pending
  spinner and a confirmation so the click is never silent).
- `toolkit_resources` and `toolkit_requests.resource_id` are **gone**: they were
  already read and written by nothing, and were not recreated in MongoDB.

### Budget page (`/budget/2027`, Oct 2026)

- Visitors tick what applies to them and see only the measures that touch
  them. Every measure is data in `app/lib/budget-2027.ts` (pure, tested); the
  page and `components/budget-2027-planner.tsx` only render it. Tax lines come
  from the income tax engine (`compareYears` 2027 v 2026), so admin rate edits
  flow through. Everything is computed in the browser; nothing is sent,
  stored or put in the URL.
- **Three tiers, never mixed**: *exact* (from the rules and the visitor's own
  numbers, the only lines that are totalled), *perUnit* (official change per
  litre / pack / hour; a personal estimate only when usage is given, never
  totalled), *info* (nothing changes until the visitor acts).
- **Figures come from official sources only** (Department of Finance, DPER,
  Revenue, the Acts, a department's own release). Secondary sites were wrong
  more than once (USC "2.5%", fuel "27c / 32c"). A date or rule no official
  source has published is shown as "Not announced yet", never guessed. The
  verification log lives in the gitignored `docs/budget-2027-plan.md`.
- Each measure carries a status (`Status` in `budget-2027.ts`: which Act or
  order it is in, `awaiting-order`, `announced`, `already-law`, or `in-effect`
  for a change no Act sets). When one changes, re-check and move it, and move
  `checked` in `budgets.ts`.
- Next October: copy the module and page for the new year and add it to the
  top of `BUDGETS` in `app/lib/budgets.ts`; the nav dropdown, the footer, the
  sitemap, the home banner, the `/budget` redirect and every calculator
  page's `<BudgetNote>` (components/ui.tsx) follow that list. Inside the
  module, `YEARS` is the one place the compared tax years live.
- A sticky action bar at the foot of the screen carries
  `data-sticky-actions`; globals.css lifts the back-to-top button above it
  (from 768px; on a phone that button is a bar at the end of the page).
- Page design (Oct 2026 redesign): a compact navy hero carrying the Budget's
  key dates instead of a photo; the planner in three numbered steps, each
  area a row (name left, square-tick tiles right); the result set like a
  statement (dotted leaders to right-aligned amounts, ruled totals, each line
  a `<details>` that opens to why / starts / status / source); the full list
  below in the same row structure; sources folded away. Keep it that quiet:
  no per-line meta strings, no second always-open calculator.
- Per-unit lines (fuel, heating, tobacco, vapes, new cars, childcare) always
  show their change on the right in words ("27c a litre more", "€43 less per
  1,000 litres"), never with a + or - sign, because + means "better off" in
  the money statement. `cheaper` decides the colour. A personal estimate is
  always "a year" and only appears when the visitor gives their usage.
  Petrol and diesel are separate measures, so a two-car home can tick both.
- The income tax engine now models the **Rent Tax Credit** and the **Home
  Carer Tax Credit** (the latter against the second-income band increase,
  keeping whichever leaves less tax). Their rates are in `YearRates` and the
  admin editor; stored rows that predate them fall back to the code value.
  `IrelandIncomeTaxCalculator` takes `currentYear` / `priorYear` and
  `embedded`, which hides the two buttons that clear the form. Take-home takes
  off the whole pension contribution, the part above the relief limit too
  (Deloitte takes off only the part with relief). The tool
  page picks them with `comparisonYears`: the newest year with rates against
  the year before, so it leads with a Budget's year from the day its rates
  are added (2027 v 2026 since 18 Nov 2026, as Deloitte's does) and holds
  there until the next year's rates exist.
- `budget-2027` is in the news agent's `AFFECTED_CALCULATORS`, so a story
  about a Budget measure (the Finance Bill, a start date still "Not announced
  yet") raises a check in `/admin/news`. There is no rate editor behind it:
  a real change is an edit to `budget-2027.ts`.

### Languages (`/ga`, `/es`, `/pt`, Oct 2026)

- English lives at the bare URLs and Irish, Spanish and Portuguese under `/ga`, `/es` and `/pt`. There is **no
  `app/[lang]/` folder**: `proxy.ts` strips the prefix, rewrites to the same route and passes the locale in the
  `x-locale` header (and the unprefixed path in `x-locale-path`). Server code
  reads it with `getLocale()` / `getT()` from `app/lib/messages`; client
  components with `useLocale()` / `useT()` from `components/locale-link.tsx`.
- **The live languages** are `PRODUCTION_LOCALES` in `app/lib/i18n.ts`
  (`["en", "ga", "es", "pt"]`). Use `LIVE_LOCALES`, never `LOCALES`, for anything a
  visitor sees: the switcher, hreflang and the sitemap all read it.
- **Which pages have a language prefix** is decided in `app/lib/i18n.ts`:
  `TRANSLATED_PATHS` are fully translated; `CHROME_ONLY_PATHS` (the blog)
  keep an English body under the reader's header, footer and call to action.
  Anything else under a prefix redirects to English: `/admin`, the API and
  auth routes. Emails are English only.
- **Chrome-only pages** wrap their English body in `lang="en"`, set their
  canonical to the English URL and get no hreflang, so only the English page
  is indexed. Google warns against a translated nav over an untranslated
  body; the canonical is what makes it safe.
- **Copy** lives in `app/lib/messages/<area>.ts`, both languages side by side,
  with English as the shape the rest follow. `i18n.test.ts` fails if a
  language misses a key English has. A new string on a translated page goes
  in there in every language, not hardcoded in the component.
- **Links**: every non-admin link is `LocaleLink`, which prefixes targets that
  have a route in the reader's language and uses a plain `<a>` when a link
  changes language (a client navigation never re-renders the root layout, so
  `<html lang>` and the header would stay in the old language). Server
  redirects go through `localePath()`.
- **Numbers, plurals, dates**: `useFormat()` (calculator-fields) or
  `numberFormat()`, `plural()` (Irish has five forms), `localDate()`. The
  calculator modules keep their English sentences for their own tests and also
  return the facts as data, which the pages phrase per language.
- **The Irish, Spanish and Portuguese were machine-drafted.** Have fluent speakers read the
  disclaimers, the tax terms and the rest of it before relying on it.

### Blog (`/blog`)

- Posts are rows in `posts`, written in `/admin/posts` with a **block editor**
  (`app/admin/posts/block-editor.tsx`): paragraph, heading, picture, gallery,
  quote, key point, list, table, section break and page break. Draft,
  publish, unpublish and delete re-check `requireAdmin` and are logged with
  `recordAudit` (area `posts`; uploads under `media`). Public pages are
  `/blog` and `/blog/[slug]` (`?page=N` when a post has page breaks).
- **`publishedFilter` in `lib/posts.ts` is the one definition of public.**
  Never query `posts` for a public page without it. Same lesson as
  `RETIRED_SERVICES`: a filter repeated per call site is the one that gets
  missed, and here the miss leaks a draft.
- **The body is typed blocks, never HTML.** `lib/post-blocks.ts` defines the
  blocks and `parseBlocks` rebuilds every one on save. Text inside blocks may
  use `**bold**`, `*italic*` and `[links](…)`, parsed by
  `lib/inline-format.ts`; `components/post-body.tsx` renders everything as
  React elements, so React escapes every character. Links are limited to
  http(s), mailto, site paths and anchors. Do not add a rich-text library that
  stores or emits HTML: it would need `dangerouslySetInnerHTML` and a
  sanitiser, and nothing in this app writes raw HTML. The editor's preview
  uses the same renderer, so the preview is the public page.
- **The editor's formatting cues are cosmetic.** Formatted text fields draw a
  faded copy of the text under a transparent textarea. Colour, underline and
  background only, never weight or slant, or the caret drifts off the
  glyphs.
- **Pictures**: a curated key from `lib/images.ts`, an `images.unsplash.com`
  address, or an upload. Uploads are shrunk in the browser (2,000px and 900px
  copies), POSTed to `app/admin/posts/images/route.ts` (a route handler, so
  the big body limit does not apply to every public server action; it does
  its own admin and same-origin checks), checked from their bytes in
  `lib/media.ts` and stored in `media`. `/media/[id]` serves them with an
  immutable cache header. All three sources are inside the CSP's `img-src`
  (`'self'` and Unsplash); keep it that way rather than widening the policy.
- **The reading layout is `.post-grid` in `globals.css`**: a ~42rem column
  with up to 7rem either side that `.post-wide` pictures and galleries step
  into. The side "On this page" list lives in the left margin only at `xl`
  and up; below that it is a collapsible box above the text.
- **A slug locks once the post has been live** (`publishedAt` set and in the
  past), because someone may have linked to it. `publishedAt` is stamped on
  first publish and kept through an unpublish, so republishing does not
  re-date a post.
- The disclaimer under every post is `POST_DISCLAIMER`, not per-post copy, and
  the byline is the site, not a person. Do not add invented authors. Share
  buttons are plain links to each service's share page: no third-party
  script loads.
- **Saving a post does not call `revalidatePath`, on purpose.** Every page
  here renders per request, so there is nothing cached to clear, and the
  editor updates itself from the action's result. With revalidation, Next
  folded a re-render of the editor page into the save's reply and about one
  save in twenty left the editor stuck on "Saving…" although the save had
  gone through (reproduced on Next 16.2.9, before the 16.4 upgrade; 0 hangs in
  120 saves without it). Don't add it back. Delete still revalidates, since
  it redirects anyway.
- **Drag-and-drop arms the row, not the handle.** A block row becomes
  `draggable` only while its handle is held down: a draggable `<button>`
  never starts a drag in Firefox, and an always-draggable row would turn text
  selection in its fields into a drag. The ▲▼ buttons are the keyboard way.
  `onDragOver` also sets `dropEffect = "move"`: Safari cancels the drop
  unless it matches the `effectAllowed` set on dragstart (Chrome and Firefox
  are lenient). Tested in Chromium, Firefox and WebKit (Oct 2026).
- Posts are written in English. Under `/ga` the blog keeps the Irish header
  and footer around them (chrome-only; see "Languages").
- Public reads never throw: no database means an empty blog, logged. The
  sitemap is `force-dynamic` so it lists posts published after a deploy and
  the build does not need the database.
- "Blog" took the nav slot the Services mega-menu freed. The row is full at
  six top-level links again. "Budget" took Contact's slot (Oct 2026) as a
  dropdown of years from `BUDGETS` in `app/lib/budgets.ts` (the label stays
  "Budget", so the row never grows); the "Ask a question" button beside the
  links already goes to /contact. Don't re-add a Contact link.

### News agent (AI drafts for the blog, Oct 2026)

- `scripts/news-agent.ts` runs in GitHub Actions
  (`.github/workflows/news-agent.yml`, Tuesday and Friday 06:17 UTC, plus
  "Run now" in `/admin/news`). It reads the official sources in
  `app/lib/news-sources.ts`, has a free model score each new item, and drafts
  a `news` post for each important one: **at most 3 a run**; past that, the
  last slot becomes one round-up. Drafts land in `posts` as `status: "draft"`
  with an `origin` block. **Nothing it writes is ever published by it**: only
  an admin's Publish does that.
- **Publishing an AI draft needs "I checked this against the sources"**,
  enforced in `savePostAction`, which then stamps `origin.reviewedBy/At`. That
  substantive human review is what exempts the post from the EU AI Act's Art.
  50(4) labelling duty (in force Aug 2026). Do not make the box pre-ticked,
  optional, or a client-only check.
- **Sources are official publishers whose licence was read**: Revenue
  (CC BY 4.0, its own attribution line), the Central Bank (Irish PSI licence,
  CC BY 4.0), the ECB (reuse with the source cited). Each source carries its
  attribution, which is copied into the post and rendered under it with an
  AI disclosure (`PostSources` in `app/blog/[slug]/page.tsx`). Adding a source
  means reading its licence first. **Not used as sources, on purpose**: press
  feeds (RTÉ, Irish Times; the press publishers' right), Google News RSS (its terms
  forbid this use) and gov.ie (its article pages answer bots with a WAF
  challenge; the agent takes no for an answer and never routes around one).
- **The model never writes stored blocks.** It fills a fixed outline under a
  strict JSON schema (`DRAFT_SCHEMA`), and `draftToPost` in
  `app/lib/news-draft.ts` builds the blocks, then runs the same `parseBlocks`
  the editor uses. Checks there: links only to a source or a site calculator
  (`scrubLinks`, both markdown and bare URLs, since inline-format renders
  both); quotes only if word for word in the source; figures not found in
  the source are flagged for the reviewer; advice, firm language ("our
  clients") and AI talk reject the draft (one retry with the errors). The
  model never picks pictures: it may ask for a slot, which is an empty
  Picture block, and the existing validator refuses to publish until it is
  filled or removed.
- **Press feeds are a triage signal only** (`PRESS_SIGNALS`: Irish Times
  Business and Your Money; RTÉ and the Independent forbid even this, see the
  comment there, and no paper may be a writing source). Their
  headlines go into the triage prompt as "IN THE PRESS" so an official item
  the papers are covering can score 1 higher. Never fetch their article
  pages, send their text to the drafting model, cite them or store them:
  that is the line that keeps them outside the press publishers' right. A
  new feed must answer the agent's user agent, allow it in robots.txt, and
  have terms read first, same as a source.
- `BLOCKED_TITLES` keeps enforcement and court items (Central Bank warnings
  on unauthorised firms, Revenue seizures and defaulters lists) away from the
  model entirely: they name real firms and people, where a model error is a
  defamation problem.
- **Models are free tiers only**: Groq (`gpt-oss-120b`, then `qwen3.8-27b`,
  then `gpt-oss-20b`, each with its own quota), then OpenRouter `:free`
  models picked at run time from its model list (`app/lib/news-llm.ts`).
  Groq's free tier allows 8K tokens a minute **including the reply and
  reasoning**, so source text is capped at `NEWS_LIMITS.maxSourceChars`
  and gpt-oss runs with `reasoning_effort: "low"`. GitHub Models was retired
  on 2026-07-30; Gemini's free quotas change without notice; Cerebras and
  Brave dropped their no-card tiers. Do not add any of them back.
- **The repository is public, so Actions logs are too.** The agent logs
  counts and public source titles only, never draft text. Never add a
  `pull_request` trigger to that workflow (secrets plus fork code).
- **Calculator rate checks.** A story's `origin.affects` lists calculators it
  may change; `/admin/news` and the dashboard show a check until that
  calculator is saved or reviewed, or "Checked, no change" is pressed (a
  `rate_audit` row, area `news-rate-check:<key>`).
- Rejecting a draft (editor, with a reason) deletes it and marks its
  `news_items` row `rejected`, so it is never drafted again. Drafts nobody
  opened are removed after 21 days; one an admin edited is kept.
- "Run now" needs `GITHUB_DISPATCH_TOKEN` (fine-grained, this repo, Actions
  read/write) in the hosting env. It re-enables the workflow before
  dispatching, because GitHub silently disables scheduled workflows in a
  public repo after 60 days without a commit.
- Local: `node scripts/news-agent.ts --dry-run` prints drafts and writes
  nothing. To test writes, point it at a scratch database
  (`MONGODB_DB=irelandfintax_newsdev`; env beats `.env.local` in
  `scripts/load-env.mjs`) and unset `ADMIN_EMAILS`, or a real "drafts are
  waiting" email goes out.

### Testing

- E2E via **Playwright** lives in `/e2e` (gitignored, installed `--no-save`: not a
  project dependency). Run: `npx playwright test --config e2e/playwright.config.ts`
  (spins up prod server on `:3100`). Specs: `site.spec.ts` (marketing pages,
  auth gating, login/signup/logout, role routing), `calculators.spec.ts` +
  `cgt.spec.ts` (public calculators + admin rate editors), `contact-wizard.spec.ts`
  (wizard steps, FAQ hints, validation). Creates `pw-*@example.com`
  users/enquiries: clean these up in the MongoDB database after a run.

---

## Collaboration & merge conflicts

Two contributors work in parallel on personal branches (`niaz`, `nidan`) that
both merge into `main`. Two rules keep them from colliding:

**Area ownership**, route work to the owner instead of both editing one file:

| Area | Owner (branch) |
|------|----------------|
| `/admin/**` (dashboard, enquiries inbox, rate editors) | Niaz (`niaz`) |
| `/portal/**` (client dashboard, settings) | Nidan (`nidan`) |
| Shared components (`app/components/dashboard-*.tsx`), `app/lib/collections.ts`, `db/schema.md`, marketing pages | Either: pull `main` immediately before touching, keep the change additive |

If a task needs a change in the other person's area, prefer a small PR against
their branch (or a chat ping) over editing it on your own branch.

**Resolving conflicts: compose, don't pick a side.** Past incident (PRs #13/#14):
a portal conflict was resolved by taking one branch's whole file, which silently
reverted the other side's redesign to `main` and a second, duplicate fix-PR
followed. The rule since:

- A conflict between a data-layer change and a presentation change is almost
  never either/or: produce the file both authors would have written together
  (e.g. new query **under** new UI).
- Never resolve with `--ours`/`--theirs` on a file the other side rewrote for a
  different reason; diff both sides against the merge-base first and list what
  each adds.
- Appended-list conflicts (icon maps, nav arrays) are always resolved as the
  union of both sides.
- After resolving: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`
  must pass before pushing, and say in the merge-commit body which side won where
  and why.

---

## When to update this file

**You do NOT need to update `AGENTS.md` before every prompt.**

| Situation | Update AGENTS.md? | What to do instead |
|-----------|-------------------|-------------------|
| Starting a new feature | **No** | Describe feature in chat prompt |
| One feature done, starting another | **No** | New prompt with next task; Agent reads codebase |
| One-off task ("fix this button") | **No** | Just ask in chat |
| Agent keeps making same mistake | **Yes** | Add rule so it stops |
| New permanent convention (e.g. all forms use X) | **Yes** | Document here |
| Architecture or stack change | **Yes** | Update relevant sections |

**Rule of thumb:** `AGENTS.md` = things true for *all* future work. Chat prompt = what you want *right now*.

---

## Skills (optional)

Repo has design skills under `.claude/skills/` (UI, banners, design system). Use when task involves visual design or new marketing assets: not required for routine code changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes: APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev`: verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
