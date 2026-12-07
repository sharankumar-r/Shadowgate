# ShadowGate

Client-side data minimisation and egress containment SDK for modern web applications.

> **Status**: Hackathon prototype, not production-ready. Reduces accidental data leakage and supports data minimisation within browser script trust boundaries; does not claim universal protection or statutory compliance.

---

## Overview

Web applications routinely embed third-party scripts for analytics, ad conversion tracking, session replay, and error monitoring. Research (Princeton Web Transparency Project) has shown that replay and marketing tags frequently harvest sensitive DOM inputs—including emails, phone numbers, credentials, and health disclosures—without developer awareness. Conversion pixels also normalise and hash identifiers client-side with SHA-256 (`GET /tr?ev=Lead&em=<sha256>&ph=<sha256>`) before transmission, bypassing naive regex filters while still transmitting regulated personal data.

**ShadowGate** (`@shadowgate/sdk`) loads first on a page, intercepts outbound browser network channels in-process, detects both sensitive user inputs (including encoded and unsalted-hashed variants) and structured identifiers, and enforces declarative per-destination policies before bytes leave the browser—with zero external backend dependencies and zero raw secret storage or logging.

---

## How It Works

```mermaid
flowchart TD
    A["Sensitive DOM Inputs (type, autocomplete, custom selectors)"] -->|Debounced 150ms / Immediate Blur| B["Value-Taint Engine (Encoders + SHA-256/SHA-1 + Ephemeral HMAC)"]
    B --> C["In-Memory Aho-Corasick Automaton"]
    D["Outbound Channels: fetch, XHR, sendBeacon, Image.src, WebSocket, Form"] --> E["Payload Normaliser (JSON, Query, FormData, URLSearchParams, Text)"]
    E --> F["Multi-Pass Scanner (Taint Automaton + Checksum & Pattern Recognisers)"]
    C --> F
    F --> G["Deterministic Policy Engine (allow, redact, generalise, drop, block, log_only)"]
    G -->|Transformed / Permitted Request| H["Browser Network Stack"]
    G -->|Metadata-Only EgressEvent| I["In-Memory Audit Ledger, Egress Panel, Privacy Receipt & Console"]
```

1. **Observe & Derive Ahead-of-Time**: Sensitive form fields (detected by `type`, `autocomplete`, `name`/`placeholder`, or explicit `sensitiveFieldSelectors`) and programmatic `ShadowGate.taint()` calls generate bounded variant forms—including normalised text, URL/form encoding, Base64/Base64url, and unsalted SHA-256/SHA-1 digests—indexed in a volatile `AhoCorasick` automaton. Pre-computing digests at input time keeps outbound network checks synchronous (`< 1 ms` median scan overhead).
2. **Intercept Egress**: Proxies `window.fetch`, `XMLHttpRequest`, `navigator.sendBeacon`, `HTMLImageElement.src` / `setAttribute('src')` / `new Image()`, `WebSocket.send`, and `HTMLFormElement.submit` / `submit` events while retaining original native references for clean restoration via `ShadowGate.destroy()`.
3. **Normalise & Detect**: Parses nested JSON, query parameters, form-encoded bodies, `FormData`, `URLSearchParams`, and plain text, running both taint matching and deterministic checksum-verified recognisers.
4. **Enforce Policy & Emit Zero-Secret Telemetry**: Evaluates destination rules in order against a mandatory catch-all (`*`) fallback, rewrites or blocks payloads structurally, and records metadata-only `EgressEvent` entries to drive the in-page panel, plain-language privacy receipts, and the local ShadowGate Console.

---

## Key Features & Capabilities

### Supported Egress Channels

| Channel | Interception Scope | Enforcement Semantics | Reference |
| :--- | :--- | :--- | :--- |
| **`fetch`** | URL query, `Request` objects (cloned safely), string/URLSearchParams/`FormData`/`Blob` bodies, `AbortSignal` | Rewrites URL/body, returns synthetic `204`, or rejects (`blockResponse`) | [`fetch.ts`](packages/shadowgate/src/intercept/fetch.ts) |
| **`XMLHttpRequest`** | `open` (preserving optional `username`/`password`), `setRequestHeader`, `send` | Re-opens rewritten URL and replays headers; dispatches `readystatechange`/`error`/`loadend` on block | [`xhr.ts`](packages/shadowgate/src/intercept/xhr.ts) |
| **`navigator.sendBeacon`** | Synchronous string/`URLSearchParams`/`FormData`; async `Blob` re-dispatch via `fetch(..., { keepalive: true })` | Preserves synchronous boolean return contract | [`beacon.ts`](packages/shadowgate/src/intercept/beacon.ts) |
| **Image Pixel** | `HTMLImageElement.prototype.src`, `setAttribute('src')`, `new Image()` | Rewrites query parameters synchronously or dispatches async `error` on block | [`image.ts`](packages/shadowgate/src/intercept/image.ts) |
| **`WebSocket`** | `WebSocket.prototype.send` text/JSON frames; binary frames flagged `inspectable: 'no'` | Rewrites text frames or drops frame silently on block | [`websocket.ts`](packages/shadowgate/src/intercept/websocket.ts) |
| **DOM Forms** | `HTMLFormElement.prototype.submit` and capture-phase `submit` events | Rewrites action/inputs or cancels submission | [`form.ts`](packages/shadowgate/src/intercept/form.ts) |

### Detection & Taint Coverage

- **Value-Taint Variants** (`packages/shadowgate/src/taint/encoders.ts`): `raw`, `trimmed`, `lowercase`, `uppercase`, `stripped`, `digits`, `e164` (`+91...`), `urlenc`, `form`, `base64`, `base64url`, `sha256_raw`, `sha256_normalized` (Meta/TikTok advanced matching compatible), `sha1`, and configurable custom chains. Values shorter than 4 characters are never tainted.
- **Deterministic Recognisers** (`packages/shadowgate/src/detect/`):
  - **Aadhaar** (`AADHAAR`): 12 digits, leading digit `2–9`, verified with the Dihedral D5 **Verhoeff** checksum.
  - **Payment Card** (`CARD`): 13–19 digits verified with ISO/IEC 7812 **Luhn** checksum.
  - **GSTIN** (`GSTIN`): 15-character Indian tax identifier verified with **Mod-36** checksum.
  - **PAN**, **IFSC**, **UPI vs. Email** disambiguation, **Indian Mobile** (`PHONE_IN`), **DOB**, and contextual field-name hints.
  - **Optional Web Worker NER** (`NerClient`): Lazy-loaded worker (`300 ms` timeout, `fail-open`/`fail-closed` configurable) exposed as a standalone API.

### Policy Engine & Security Design

- **Deterministic Evaluation**: Rules evaluate top-to-bottom (first match wins), with a schema-enforced catch-all fallback (`*`, `default`, `https://*/*`, or `http*://*/*`).
- **Safe Origin & Subdomain Matching**: Uses WHATWG `URL` parsing, normalises host case and trailing dots, checks explicit ports, and restricts `*.example.com` to true subdomains (rejecting `evil-example.com` and `example.com.evil.net`).
- **Actions**: `allow`, `redact` (replaces values with `[REDACTED:<TYPE>]` or `""` for hashes), `generalise` (DOB to age band, address to city, phone to `********<last2>`), `drop` (removes field/parameter), `block`, and `log_only`.
- **Zero-Secret Schema by Construction**: `EgressEventSchema` (`packages/shadowgate/src/schema.ts`) uses `.strict()` and has no fields for raw payload text or raw secrets. `TaintStore` resides exclusively in volatile JS memory (never `localStorage`, `sessionStorage`, `IndexedDB`, or cookies) and uses a volatile WebCrypto HMAC-SHA256 key for session-scoped correlation.
- **Resilience**: Supports `onUninspectable` (`allow`, `block`, `log_only`), `onError` (`fail-open`, `fail-closed`, per-destination overrides), and emergency pass-through via `ShadowGate.disable()`.

---

## CareNow Demo & ShadowBench Results

### CareNow 5-Step Telehealth Demo (`apps/carenow`) & Operations Console (`apps/console`)

CareNow simulates a realistic clinical booking workflow (`Patient` → `Appointment` → `Health` → `Review` → `Confirmation`) wired to four local mock trackers targeting `http://127.0.0.1:4400`:

1. **Analytics** (`/analytics/collect`)
2. **Ad Pixel Stub** (`GET /tr?ev=Lead&em=<sha256>&ph=<sha256>`)
3. **Session Replay (`rrweb`)** (`/replay`, using `createRrwebOptions()` masking when enabled)
4. **Error Monitoring (`@sentry/browser`)** (`/sentry/envelope` via localhost transport)

The **ShadowGate Console** (`http://127.0.0.1:3001`) connects to the collector's control plane to stream live metadata-only egress events, taint lineage (`Taint Explorer`), destination explanations, a filterable/exportable `Privacy Ledger`, a live `Policy Centre` with `PolicyEngine` preview and live publishing to connected CareNow tabs, a `Detection` tester, and `ShadowBench` run controls.

### ShadowBench (`shadowbench.v1`)

All metrics are generated dynamically from [`bench/results/REPORT.md`](bench/results/REPORT.md) via `pnpm bench` against Playwright Chromium (`133.0.6943.16`), local mock collectors (`http://127.0.0.1:4400`), 46 deterministic sensitive cases (8 channels × 6 encodings), 120 non-sensitive payloads, and 200 in-page `performance.now()` latency samples:

| Configuration | Leakage Rate | Recall (Leaks Prevented) | Precision | F1 | False-Positive Rate | Analytics Preserved | Added Latency (p50 / p95) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **no-protection** | 100.00% (46 / 46) | 0.00% (0 / 46) | 100.00% (0 / 0) | 0.00% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.5 ms / 1.8 ms |
| **domain-blocklist** | 89.13% (41 / 46) | 10.87% (5 / 46) | 100.00% (5 / 5) | 19.61% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.4 ms / 1.7 ms |
| **raw-regex** | 65.22% (30 / 46) | 34.78% (16 / 46) | 41.03% (16 / 39) | 37.65% | 19.17% (23 / 120) | 80.83% (97 / 120) | 1.3 ms / 1.6 ms |
| **shadowgate** | 0.00% (0 / 46) | 100.00% (46 / 46) | 100.00% (46 / 46) | 100.00% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.6 ms / 2 ms |

- **Detector Evaluation (`detector.v1`)**: `100.00%` precision (`120/120`), `100.00%` recall (`120/120`), and `0.00%` false-positive rate (`0/120`) across 240 synthetic cases via `pnpm detector:metrics` ([`reports/detector-metrics.md`](reports/detector-metrics.md)).
- **Scope Note**: These results verify ShadowGate on the deterministic `shadowbench.v1` and `detector.v1` fixtures; they do not claim immunity to arbitrary real-world obfuscation or threats outside the browser trust boundary.

---

## Installation & Quick Start

Prerequisites: **Node 20+** and **pnpm 9+**. All demo services run locally with zero external accounts or API keys.

```bash
# Install pinned workspace dependencies
pnpm install

# Launch CareNow (:3000), ShadowGate Console (:3001), and Mock Collector (:4400)
pnpm dev

# Run the documentation website locally (optional)
pnpm docs:dev
```

### Quick 3-Minute Demo Flow
1. Open CareNow (`http://127.0.0.1:3000/?shadowgate=off`) alongside the Console (`http://127.0.0.1:3001/#/overview`).
2. Click **Fill sample patient** (Step 1), advance through **Appointment**, click **Fill sample symptoms** (Step 3), and submit on **Review**.
3. On **Confirmation**, inspect **What third parties actually received** to verify unprotected leaks to Analytics, Ad Pixel (SHA-256), Session Replay, and Error Monitoring.
4. Click **Book another consultation**, toggle **`ShadowGate: On`**, and repeat the booking.
5. Open the floating **ShadowGate Panel** (click the SHA-256 finding explanation) and the **ShadowGate Console** (`#/egress`, `#/taint`, `#/ledger`), then run **Run side-by-side comparison** on CareNow's Confirmation page.

See [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) for the full presenter guide.

---

## SDK Integration

### Script Tag (`shadowgate.iife.js`)

```html
<script src="/shadowgate.iife.js"></script>
<script>
  ShadowGate.init({
    mode: 'enforce',
    firstPartyOrigins: [location.origin],
    policies: [{ match: '*', defaultAction: 'redact' }],
    onError: 'fail-closed',
  });
</script>
```

### ES Module (`@shadowgate/sdk`)

```ts
import { ShadowGate, createRrwebOptions, type ShadowGateConfig } from '@shadowgate/sdk';

const config: ShadowGateConfig = {
  mode: 'enforce',
  firstPartyOrigins: [window.location.origin],
  sensitiveFieldSelectors: ['#medical-notes'],
  policies: [
    { match: 'https://analytics.example.com/*', defaultAction: 'redact' },
    {
      match: 'https://*.ads.example.net/*',
      defaultAction: 'block',
      perType: { EMAIL: 'drop', DOB: 'generalise' },
    },
    { match: '*', defaultAction: 'block', onUninspectable: 'block', onError: 'fail-closed' },
  ],
  transforms: { hashes: true },
  minConfidence: 0.7,
  lowConfidenceAction: 'log_only',
  onError: 'fail-closed',
  panel: true,
};

ShadowGate.init(config);

// Subscribe to metadata-only audit events or generate a privacy receipt
const unsubscribe = ShadowGate.subscribe((event) => console.log(event.action, event.destination));
const receipt = ShadowGate.receipt();
```

---

## Testing & Verification

```bash
# Build ESM/IIFE SDK bundle + CareNow, Console, and Website apps
pnpm build

# Full verification gate (build, typecheck, lint, unit/property/fixture tests, Chromium E2E, smoke bench)
pnpm verify

# Firefox Playwright E2E protection check
pnpm e2e:firefox

# Full ShadowBench benchmark (updates bench/results/REPORT.md and docs/COVERAGE.md)
pnpm bench

# Synthetic detector precision/recall evaluation
pnpm detector:metrics
```

---

## Limitations & Threat Model

ShadowGate targets accidental data leakage by semi-trusted third-party scripts loaded **after** ShadowGate. Full boundaries are documented in [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) and [`docs/COVERAGE.md`](docs/COVERAGE.md):

| Out-of-Scope / Unsupported Vector | Reason |
| :--- | :--- |
| **Scripts loaded before ShadowGate** | Earlier scripts can cache untouched references to native `fetch`, `XHR`, or `sendBeacon`. |
| **Malicious page owners & browser extensions** | Site owners and privileged extensions execute outside or above the page SDK trust boundary. |
| **Unknown salted hashes & keyed HMACs** | Cryptographically irreversible without access to the random salt or secret key. |
| **WebRTC DataChannels, EventSource (SSE), Service Workers** | Bypass DOM-level synchronous HTTP/WebSocket prototype wrappers. |
| **Cross-origin iframes, CSS/font fetches, `<a ping>`** | Enforced by browser cross-origin isolation or native rendering pipelines. |
| **Server-side HTTP 301/302 redirects** | Subsequent server-initiated hops occur outside client-side JS interception. |

---

## Repository Layout & Documentation

| Path | Description |
| :--- | :--- |
| [`packages/shadowgate`](packages/shadowgate) | `@shadowgate/sdk` core runtime (ESM + `shadowgate.iife.js`) |
| [`apps/carenow`](apps/carenow) | 5-step telehealth demo site (`:3000`) with `BroadcastChannel` static fallback |
| [`apps/console`](apps/console) | Dark Security Operations Console (`:3001`) |
| [`apps/collector`](apps/collector) | Local HTTP + WebSocket mock collector & SSE control plane (`:4400`) |
| [`website`](website) | Project landing page and full developer documentation website |
| [`bench/shadowbench`](bench/shadowbench) | Playwright benchmark harness & `shadowbench.v1` reports |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Subsystem architecture & security decision table |
| [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) | Trust boundaries, threat actors, and unsupported transports |
| [`docs/COVERAGE.md`](docs/COVERAGE.md) | Generated channel × encoding matrix & cross-browser notes |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Architecture Decision Records (ADRs) |
| [`AUDIT.md`](AUDIT.md) | Code audit notes and verification summary |

---

## Contributing

Maintained by **Sharan Kumar R**. Contributions focused on detector precision, channel edge cases, documentation, and test coverage are welcome:

1. Fork the repository and install dependencies with `pnpm install`.
2. Add or update unit/property tests (`vitest`) or Playwright specs (`e2e/`) alongside code changes.
3. Ensure `pnpm verify` and `pnpm e2e:firefox` pass before opening a pull request.
