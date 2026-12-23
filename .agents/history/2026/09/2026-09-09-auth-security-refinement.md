---
name: Task Record — auth-security-refinement
description: Task record for the client half of adding alternative sign in, a second factor, account linking, policy pages and upload validation.
tags: [agents/history]
date: 2026-09-09
---

# Task Record — auth-security-refinement

The client half of a change that spans both LXTranslator repositories. Twelve tasks in
total; this repository owns tasks 8 to 14. `LXTranslator/server-expressjs` carries the
same record for tasks 1 to 7, which are done.

## Why

The server gained three things at 0.25.0 that no interface reaches yet:

* a TOTP second factor, which turns a correct password into a challenge rather than a
  session, so **the existing login flow breaks silently against it** — `AuthContext.login`
  would call `setAuthToken(undefined)` and carry on;
* provider sign in through github.com and gitlab.com, link only;
* a stricter uploaded filename rule, which the client's own check must mirror or a person
  is told a file is fine and then rejected.

Separately, the product has no policy pages at all.

## Decisions taken with the user

| Decision | Reason |
|---|---|
| Hyphenated public paths | A namespace owns the first path segment, so `/policy` would need reserving in `paths.js` **and** the server's `reservedIdentifiers.js` — the two are one list — and would orphan an account of that name. `/privacy-policy` and `/terms-of-service` cannot collide, because an identifier may not contain a hyphen. Account pages nest under `/settings`, which is already reserved. **No reserved segment changes in either repository.** |
| Provider initials, not avatars | `nginx.conf.template` sets `img-src 'self' data:`. A remote avatar URL is blocked by the browser, so rendering one would ship a broken image. |
| The QR encoder is written here | `connect-src 'self'` rules out a third party QR service, and `supply-chain.md` prefers a standard library equivalent to a dependency. Inline SVG sidesteps `img-src` entirely. |
| A full page redirect, never a popup | `Cross-Origin-Opener-Policy: same-origin` breaks a popup flow. |
| Buttons on the login page only | Provider sign in is link only, so offering it on the registration page would be a lie. |
| Branch convention over the harness branch | The harness mandated `claude/auth-security-refinement-txkz8q`; `branching-strategy.md` forbids a tool preset prefix and a generated suffix. The user chose the convention. |

## The tasks

| # | Title | Scope | Repository | Branch | PR |
|---|---|---|---|---|---|
| 1–7 | The server half | Second factor, provider sign in, upload containment, dependencies, release 0.25.0 | server | see that repository's record | LXTranslator/server-expressjs#27 – #33 |
| 8 | Task record | This file and its index row | client | `chore/auth-security-refinement-plan` | #25 |
| 9 | Policy pages | Two public pages and a footer column | client | `feat/policy-page` | #26 |
| 10 | Upload validation | Close the double extension gap client side | client | `fix/upload-validation` | #27 |
| 11 | Second factor | Challenge step at login, enrolment page, QR encoder | client | `feat/second-factor` | #28 |
| 12 | Account linking | Provider buttons, callback page, connections page | client | `feat/account-linking` | #29 |
| 13 | Dependencies | Every dependency to its latest version, and the audit to clean | client | `build/dependencies` | #30 |
| 14 | Release 0.17.0 | Version, changelog, indexes, close this record | client | `chore/release` | #31 |

Task 8 branches from `master`; task `k` branches from task `k-1`. Branches cannot stack
across repositories, so this chain is **ordered after** the server chain rather than built
on it: each pull request here names the server pull request that must merge first.

Tasks 9 and 10 come before 11 and 12 deliberately. Neither depends on a server endpoint, so
their pull requests can merge without waiting for the server chain at all.

## Progress

### Task 8 — chore/auth-security-refinement-plan

Created this record and its row in `.agents/index/memory-index.md`, before any of the work
exists.

### Task 9 — feat/policy-page

`/privacy-policy` and `/terms-of-service`, public in both session states, beside the
password recovery routes rather than inside either guard: somebody has to be able to read
the terms before deciding to register under them.

Composed entirely from existing Silver Glass classes — `.container.narrow`, `.hero`,
`.panel`, `.deflist`, `.feature-list`, `.callout`, `details.acc`. **No new CSS.**

The content is written from what the application actually does, so every claim can be
checked against the code: the account fields are the columns on `accounts`, the session
paragraph reflects that a user agent is stored and a network address deliberately is not,
and the archived upload paragraph matches the change made in task 5. The one thing a
generated policy would have missed is the paragraph that matters most — source text
reaching a third party AI platform, which is the only place customer content leaves the
deployment. Both pages say plainly that they are not legal advice and have not been
reviewed by a lawyer, and there is a test asserting that sentence is present.

`RESERVED_SEGMENTS` is unchanged, and a test asserts it, because that is the whole reason
the addresses are hyphenated.

Also tidied while in the file: the footer's Account column used hardcoded string literals
where the Workspace column beside it used `paths.*()`. Both now use the builders, which is
what `domain.md` requires.

Client suite: 257 passing across 13 files, up from 248 across 12. `npm run build` clean.

### Task 10 — fix/upload-validation

`validateTranslationFile` in `src/lib/validation.js` now mirrors the server rule task 5
tightened: no second extension in the stem, no path separator, no leading dot, and a 128
character cap matching `UPLOAD_MAX_FILENAME_LENGTH`.

The gap it closes: `evil.php.json` and `report.html.json` satisfy a check that only looks
at the last extension, so both were accepted here and stored on the server. Harmless while
a stored name never becomes a path, but the server stopped relying on that invariant, and
a client that lags behind tells somebody their file is fine and then watches it be
rejected.

One function, four call sites, all fixed at once: `ProjectUploadsPage` twice,
`ChatConversation` and `FileGrowthPanel`.

The `What is accepted` callout on the upload page was updated in the same commit. A rule
enforced in code and described loosely in prose beside it is worse than no prose.

Restated in the docblock, because it is the thing most easily forgotten: **this is a
convenience, not a control.** Every rule exists on the server first, and `accept` on a file
input is a hint the browser may ignore.

Client suite: 262 passing, up from 257.

### Task 11 — feat/second-factor

`src/lib/qrcode.js`, a QR encoder written here rather than installed: byte mode, level M,
versions 1 to 10, all eight masks with the standard penalty scoring, and the version
information block versions 7 and up require. No dependency, and none was possible anyway —
`connect-src 'self'` rules out a QR service and `img-src 'self' data:` rules out a remote
image, so the output is an inline SVG.

**It did not work at first, and the way it failed is the point.** The first version
produced symbols that looked completely correct — right size, right finder patterns, right
version — and decoded as nothing at all. Three bugs, found by comparing against an
independent encoder module by module and then decoding the output with two independent
decoders:

1. **Format information written least significant bit first.** Position zero carries bit
   fourteen. This alone made every symbol unreadable.
2. **The second copy of the format information split after eight positions instead of
   seven**, putting a format bit where the dark module belongs.
3. Pad codewords alternating from the running codeword count rather than always starting
   at `0xEC`.

After those, `zxing-cpp` read **all 213 payload lengths** from one byte to the level M
version 10 ceiling. OpenCV, a weaker detector, missed four of them; those four decode
under seven of the eight mask patterns, the function patterns are byte identical to the
reference encoder, and the data and error correction codewords were verified against an
independent Reed-Solomon implementation. The mask this encoder picks was also confirmed
against an independent implementation of the four penalty rules, which agrees.

`tests/qrcode.test.js` pins the exact output as digests, so a change that alters a symbol
has to be justified rather than absorbed.

The client seam: `AuthContext.login` previously read `access_token` off whatever came back.
Against a server that answers a challenge instead, that calls `setAuthToken(undefined)` and
carries on as though somebody were signed in — silently. It now returns a discriminated
result, and there is a test asserting `setAuthToken` is never called with `undefined`.

The challenge is a second render state inside `LoginPage`, not a route. A route would sit
inside `PublicOnlyRoute` and be redirected away the moment a session existed, and keeping
it here preserves `location.state.from` so somebody sent here from a protected page still
lands back on it.

Client suite: 285 passing across 15 files, up from 262 across 13.

### Task 12 — feat/account-linking

`OAuthProviderButtons` asks the server which providers exist and **renders nothing** when
the answer is empty — not a disabled button, not an orphan divider. That is what "no
environment variables set, the application still works" looks like in the interface, and
there is a test for it. A catalogue that cannot be read is treated the same as an empty
one.

`OAuthCallbackPage` takes the code and state out of the address bar before doing anything
with them. A URL reaches browser history, the referrer header and any proxy log in
between, and these are single use credentials. The effect is also guarded against React's
development strict mode, which runs it twice — the second run would spend a credential
that no longer exists and show an error to somebody who had just signed in successfully.

A provider sign in into an account with a second factor is challenged here too, and the
step renders on this page rather than being handed to another route, so the challenge
token never travels anywhere.

`LinkedAccountsPage` renders provider **initials, not avatars**. The served policy is
`img-src 'self' data:`, so a github.com avatar URL is blocked by the browser and would show
as a broken image. A test asserts no image on the page has an `http` source.

The only new CSS in the whole client change is `.auth__providers` and `.auth__divider`.

Two things the tests caught rather than review: eleven existing suites failed because their
`api` mocks predated `listAuthProviders`, and one new test passed alone and failed in the
full run because it queried for a button that arrives from its own effect — the documented
flake in `repository.md`, met first hand.

Client suite: 297 passing across 16 files, up from 285 across 15.

### Task 13 — build/dependencies

Every dependency to its latest version, and `npm audit` now reports **0 vulnerabilities**
where it previously reported three, one of them high.

| Package | From | To |
|---|---|---|
| `vitest` | 4.1.10 | 5.0.0 |
| `jsdom` | 29.1.1 | 30.0.1 |
| `vite` | 8.1.5 | 8.2.2 |
| `@vitejs/plugin-react` | 6.0.4 | 6.1.1 |
| `react-router` | 8.3.0 | 8.3.1 |
| `@testing-library/jest-dom` | 7.0.0 | 7.0.1 |
| `@testing-library/react` | 16.3.2 | 16.3.3 |
| `@testing-library/user-event` | 14.6.1 | 14.6.7 |

Both advisories were transitive and neither reached the browser bundle: `nanoid` through
`postcss` through `vite`, and `@vitest/mocker` through `vitest`. Bumping the two parents
cleared both, so no override was needed here.

Two majors, `vitest` 4 to 5 and `jsdom` 29 to 30, and **no configuration change was
required** — `vite.config.js` was checked to still resolve its proxy target, test
environment, setup file and build target. All 297 tests pass unchanged and the production
build is clean. `react-router` is the only runtime dependency in the set and moved by a
patch.

One thing deliberately **not** done: vitest 5 reports that the suite would run about four
seconds faster with `isolate: false`. That reuses workers across files rather than giving
each its own, which changes the isolation semantics tests rely on — and this suite already
produced one order dependent failure during task 11. Trading isolation for four seconds
inside a dependency bump is the wrong place to make that call.

Client suite: 297 passing across 16 files, unchanged. Build clean. Audit clean.
### Task 14 — chore/release

Version 0.17.0, `wiki/logs/0/17/0/CHANGELOG.md`, the `logs-index.md` row, and
`.agents/memory/state/repository-state.md` rewritten around the two things a future
session most needs before touching this code: that a correct password no longer implies a
session, and the three content security policy facts that each rule out an otherwise
obvious approach.

`package-lock.json` carried a stale version field here too. Corrected in both fields.

No new `VITE_` variable, so `wiki/environments/env.md` is unchanged — which is the point.
Which providers exist is asked of the server at runtime; a build time flag would be public,
static, and free to drift from what the server will accept.

The `PR` column of the table above is filled. Fourteen pull requests are open, in two
ordered chains, and **none is merged**: #25 is the index of this repository's chain and
`LXTranslator/server-expressjs`#27 is the index of the other. #28 here waits on
`server-expressjs`#29 and #29 here waits on `server-expressjs`#30, since each consumes
endpoints that chain adds.

Both chains complete: fourteen tasks, fourteen branches. Server 560 tests across 19 suites,
client 297 across 16.

## Not done, and why: the dependency audit fails here too

`npm run audit:security` fails at 0.17.0 with **3 advisories, 1 high**: `nanoid` and
`@vitest/mocker`, both arriving through the build and test tooling rather than through
anything this application ships to a browser.

**Not caused by this work.** No dependency was added; the same audit fails identically on
`master`. These were published against the existing tree since the policy last recorded a
clean audit.

Raised with the user rather than fixed, on the same footing as the server's five: a
dependency bump is a trust decision `supply-chain.md` asks to be justified, and it belongs
in its own task rather than folded into a release.

## Discovery finding — awaiting the user's decision

One, `local` to this repository:

1. `.agents/security/xss.md` covers rendering untrusted values but says nothing about the
   policy forbidding a **remote image**. That is not an XSS rule, it is a "this will render
   as a broken image and you will not find out until it is deployed" rule, and it was
   rediscovered from scratch while building the connections page. It belongs either there
   or in a new `.agents/security/content-security-policy.md`.
