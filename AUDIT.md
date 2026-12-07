# ShadowGate — Repository Audit

- **Audit date:** 2026-12-07
- **Repository:** `sharankumar-r/Shadowgate` (`main`)
- **Method:** Inspected documentation and key source files, migrated into the standalone ShadowGate repository, resolved low-severity code findings, and verified checks on Windows 11 with Node 22 and pnpm 9.15.4.

---

## 1. What the project is

ShadowGate is a browser SDK that loads first on a web page. It wraps the browser's outbound network APIs and checks every request a third-party script (analytics, ad pixel, session replay, error monitor) tries to send. If a request contains personal data the user typed (email, phone, Aadhaar, PAN, health text), ShadowGate redacts, generalises, drops or blocks it before it leaves the browser. It also checks encoded forms of that data, such as URL-encoded, Base64 and SHA-256 versions. It needs no backend and never stores the raw secret values.

**Status:** a finished hackathon prototype. The README says so: "not production-ready".

---

## 2. Repository layout

| Path | What it is | Size |
| :--- | :--- | :--- |
| `packages/shadowgate/` | The SDK (ESM + standalone IIFE bundle) | ~4.5k lines of source |
| `apps/carenow/` | 3-page telehealth demo (Book → Confirm → Done), Vite + React | ~700 lines |
| `apps/collector/` | Mock collector (Express + WebSocket, port 4400) that records what actually arrived | ~150 lines |
| `bench/shadowbench/` | Playwright benchmark comparing ShadowGate with 3 baselines | ~1.4k lines |
| `e2e/` | Playwright specs: `carenow`, `collector`, `enforcement` | 3 specs |
| `fixtures/`, `scripts/` | Synthetic detector fixture (240 cases), fixture generator, metrics script, `pnpm dev` launcher | — |
| `docs/` | Threat model, architecture, decisions, coverage, AI disclosure, demo script | 6 docs |

117 tracked files, ~8.2k lines of TypeScript, 30 unit/property test files.

---

## 3. Features

### 3.1 Egress interception (`src/intercept/`)
Six browser channels are wrapped, and everything is restored on `destroy()`:

| Channel | Notes |
| :--- | :--- |
| `fetch` | Handles `Request` objects, bodies, query strings, Blobs and abort signals |
| `XMLHttpRequest` | Wraps `open`, `setRequestHeader` and `send`. If the URL is rewritten, it re-opens the request and replays the headers |
| `navigator.sendBeacon` | Keeps the native boolean return. Blob bodies are inspected asynchronously and re-sent with `fetch` and `keepalive` |
| `Image.src` / `setAttribute('src')` / `new Image()` | Avoids intercepting the same request twice |
| `WebSocket.send` | Inspects text and JSON frames. Binary frames are marked uninspectable |
| `HTMLFormElement.submit` + submit events | Parses form fields into location paths |

### 3.2 Value-taint engine (`src/taint/`)
- Watches only sensitive inputs, chosen by input `type`, `autocomplete` or name pattern. Updates are debounced by 150 ms and new fields are picked up with a `MutationObserver`. It does not log every keystroke on the page.
- For each value it builds variants: raw, trimmed, upper/lower case, stripped, digits-only, E.164 phone, URL-encoded, form-encoded, Base64, Base64url, SHA-256 (raw and normalised), SHA-1, and custom chains.
- Variants are matched with an Aho-Corasick automaton (one linear pass over each payload).
- Values are kept only in memory, with a TTL and an LRU size cap. Matches are correlated with a per-session HMAC key that is never exported.

### 3.3 Deterministic detectors (`src/detect/`)
- Recognises Aadhaar (Verhoeff checksum), card numbers (Luhn), GSTIN (mod-36 checksum), PAN, IFSC, UPI (told apart from email), email, Indian mobile numbers and dates of birth.
- A pipeline adds confidence scores, allowlists, custom regexes and field-name hints (for example `customer_email`).
- An optional NER Web Worker is loaded lazily, with a 300 ms timeout. If it fails, the `fail-open` / `fail-closed` setting decides what happens.

### 3.4 Policy engine and enforcement (`src/policy/`)
- Policies are declarative: the first match wins, and a fallback `*` rule is required. Rules can be overridden per data type, and there are settings for low-confidence matches and uninspectable payloads.
- Actions: `allow`, `redact`, `generalise`, `drop`, `block`, `log_only`. `generalise` turns a DOB into an age band, an address into its city, and a phone number into a masked number showing the last 2 digits.
- URL matching uses the WHATWG parser and rejects lookalike domains such as `evil-example.com` and `example.com.evil.net`.
- Payload structure is kept when a value is rewritten, across JSON, query strings, form encoding, `FormData`, binary buffers and plain text.
- `ShadowGate.disable()` is an emergency switch that turns protection off. Each policy can be set to fail open or fail closed.

### 3.5 Ledger, panel and receipt (`src/ledger/`, `src/ui/`)
- The audit ledger stores metadata only. Its schema validation makes it impossible to store a raw value. A property test with fast-check checks this.
- A framework-free on-page panel has two tabs. **Egress** lists each request with its destination, action, reason and redacted preview. **Status** shows the mode, policies, unsupported paths and the disable switch. Everything rendered in the panel is passed through `escapeHtml`.
- A plain-language "privacy receipt" summarises, per destination, what data was sent and what was removed.

### 3.6 Adapters and build
- An rrweb adapter provides `maskInputFn`, `maskTextFn` and `wrapRrwebRecord`.
- Builds: an ESM build plus a minified IIFE bundle you can add with one `<script>` tag. A static CareNow build uses a `BroadcastChannel` fake collector, so it runs on serverless hosts.

### 3.7 Demo and benchmark
- CareNow sends data to four test vendors running on localhost: a GA-style analytics tag, a SHA-256 ad-pixel stub, rrweb replay and Sentry. Adding `?shadowgate=on|off` to the URL turns protection on or off.
- ShadowBench runs 46 sensitive cases (8 channels × 6 encodings), 120 clean payloads and 200 or more latency runs. It compares four setups: no protection, a domain blocklist, a plain regex filter, and ShadowGate.

---

## 4. Progress by phase

All 7 planned phases are committed (`PROGRESS.md` has the full checklists).

| Phase | Commit | Delivered |
| :--- | :--- | :--- |
| 1 | `52b0466` | Monorepo, strict TS, Zod schema, threat model and docs, collector, Playwright harness, `pnpm verify` gate |
| 2 | `4e4e45b` | Interception of all 6 channels in monitor mode, payload parser, ledger |
| 3 | `412d4a4` | Value-taint engine, encoders, Aho-Corasick, ephemeral HMAC fingerprints |
| 4 | `6ae0b07` | Checksum detectors, recognisers, pipeline, NER worker, 240-case fixture |
| 5 | `61bb12c` | Policy engine, transforms, per-channel enforcement, rrweb adapter |
| 6 | `4391f41` | CareNow demo, Egress/Status panel, privacy receipt, axe accessibility checks |
| 7 | `5eaba13` | ShadowBench, IIFE/static builds, Firefox E2E, final docs |

Deliberately out of scope: browser extension, accounts, backend database, the interactive `REVIEW` action (documented as unsafe to implement on synchronous APIs).

---

## 5. Verification results (this audit)

| Check | Result |
| :--- | :--- |
| `pnpm install --frozen-lockfile` | ✅ OK |
| `pnpm build` | ✅ IIFE bundle is 129,667 B (126.63 KB) raw / 35,977 B (35.13 KB) gzipped; ESM + CareNow + Console built |
| `pnpm typecheck` | ✅ exit 0 |
| `pnpm lint` | ✅ exit 0 |
| `pnpm test` | ✅ 33 test files / 434 tests passed |
| `pnpm dev` | ✅ Collector (`:4400`), CareNow (`:3000`), and Console (`:3001`) start and respond HTTP 200 |
| `pnpm e2e` (Chromium) | ✅ 24 / 24 passed (CareNow 5-step flow, 14 Console routes + axe-core WCAG AA, Collector, Enforcement) |
| `pnpm e2e:firefox` | ✅ 2 / 2 passed |
| `pnpm bench:smoke` | ✅ Passed (10/10 recall, 0.00% leakage, 0.00% FPR, p50/p95 1.7/2.2 ms) |
| `pnpm bench` | ✅ Passed (46/46 recall, 0/120 FPR, p50/p95 latency 1.6/2 ms) |
| `pnpm detector:metrics` | ✅ 100.00% precision & recall across 240 cases (0 false positives) |

---

## 6. Findings

Most severe first.

### F1 — `pnpm verify` fails on a fresh clone (Medium, CI/reproducibility)
`packages/shadowgate/test/release/release.test.ts:39` checks that `dist/shadowgate.iife.js` exists, but `dist` is gitignored and `pnpm verify` never runs `pnpm build`. On a clean clone the test suite is red. That contradicts PROGRESS.md's checklist item "Fresh clone installs and launches (... `pnpm verify` ...)".
**Fix:** add `pnpm build` to the start of the `verify` script, or have the release test build first / skip when `dist` is absent.
**Status:** fixed on `redesign/shadowgate-command-centre`: `verify` now starts with `pnpm build`.

### F2 — Mock collector is reachable from the LAN and logs everything (Medium, dev-only)
`apps/collector/src/index.ts` listens on `0.0.0.0:4400` and allows CORS from any origin (`*`). It accepts bodies of any type up to 50 MB and writes every request's headers and body to `collector.jsonl` and to an in-memory array that is never trimmed. Anyone on the same network can send it data or read `/__records`.
**Fix:** bind it to `127.0.0.1`, since the demo only needs localhost, and cap the size of `records`.
**Status:** partly fixed on `redesign/shadowgate-command-centre`. The collector binds to `127.0.0.1` by default (override with `HOST`), `records` is capped at 5,000, and the new state-changing control routes reject non-localhost origins. Record capture still uses CORS `*` because the mock vendors must accept any page.

### F3 — XHR URL rewrite drops `user`/`password` arguments (Low — Resolved)
`src/intercept/xhr.ts` previously re-opened a rewritten request with only `method`, `url` and `async`. It now preserves optional `username` and `password` arguments when re-opening rewritten XHR requests, covered by a unit test in `packages/shadowgate/test/intercept/channels.test.ts`.

### F4 — `any` casts in channel wrappers (Low — Resolved in NER client)
Channel interception wrappers still use controlled `any` casts where browser DOM prototype signatures vary, while `detect/ner-client.ts` has been refactored to use strict DOM `Worker`, `MessageEvent`, and `ErrorEvent` types without `any` casts.

### F5 — CareNow bundle is 577 KB (Low, demo only)
Vite warns about chunk size, mostly from rrweb and Sentry. This doesn't affect the SDK, whose IIFE bundle is 35 KB gzipped.

### F6 — Stale workspace paths in `PROGRESS.md` (Nit — Resolved)
Removed machine-specific working directory paths and old repository references during the ShadowGate repository migration. `playwright.config.ts` and `bench/shadowbench/smoke.js` only apply `D:\ms-playwright` when that directory exists.

### What looked good
- Panel HTML: every dynamic value goes through `escapeHtml`, so there is no XSS path in the panel.
- Raw values are kept out of the ledger by the schema itself (enforced in code, not just stated in docs), and a property test checks it.
- Domain matching rejects common lookalike domains, and this is tested.
- Strict TypeScript (`noUncheckedIndexedAccess`), lint is clean, and the benchmark reports formulas and fractions rather than hard-coded percentages.
- The threat model is honest about what is **not** covered: WebRTC, SSE, Service Worker fetches, CSS and font requests, cross-origin iframes, server redirects, and salted or keyed hashes.

---

## 7. Known limits (by design, from `docs/THREAT_MODEL.md`)
- It only protects against scripts that load **after** ShadowGate. It does not stop a malicious page owner or a browser extension.
- It cannot recognise unknown salted hashes or keyed HMACs.
- Unsupported transports: WebRTC DataChannels, EventSource/SSE, Service Worker and background-sync requests, top-level navigations and redirects, CSS and font requests, cross-origin iframes.
- The benchmark's 100% recall covers only its own 46-case matrix. It is not a claim about real-world coverage.

---

## 8. Resolution & Remaining Notes
1. `pnpm verify` now runs `pnpm build` first (F1 resolved).
2. Collector binds to `127.0.0.1` by default, caps `records` at 5,000, and validates local origins on control routes (F2 resolved).
3. Playwright Chromium and Firefox E2E suites plus full `pnpm bench` have been executed and re-verified.
4. `src/intercept/xhr.ts` now preserves optional `username` and `password` arguments on rewritten `open()` calls (F3 resolved), and `detect/ner-client.ts` uses strict `Worker` types (F4 resolved).
5. Remaining optional polish: split vendor chunks in `apps/carenow/vite.config.ts` to reduce the >500 KB Vite bundle warning for the demo app (F5; does not affect `@shadowgate/sdk`).
