# ShadowGate

> **Status**: Hackathon prototype, not production-ready.
>
> Client-side data minimisation and egress containment SDK for modern web applications. Reduces accidental data leakage and supports data minimisation.

---

## The Problem

Modern web apps embed dozens of third-party scripts: analytics tags, ad conversion pixels, session replay tools, and error monitors. Academic studies (Princeton Web Transparency Project) showed session replay and marketing tags routinely harvest passwords, personal identifiers, and health inputs directly from form fields. Ad pixels also normalise and hash emails and phone numbers client-side with SHA-256 before transmission (`GET /tr?ev=Lead&em=<hash>&ph=<hash>`), which regulators treat as regulated personal data and simple regex filters completely miss.

**ShadowGate** loads first on a web page and enforces declarative egress policies locally before bytes leave the browser—with zero backend dependencies, zero external credentials, and zero raw secret storage or logging.

---

## 3-Line Drop-In Integration

```html
<script src="/shadowgate.iife.js"></script>
<script>
  ShadowGate.init({ mode: 'enforce', firstPartyOrigins: [location.origin], policies: [{ match: '*', defaultAction: 'redact' }], onError: 'fail-closed' });
</script>
```

---

## Architecture Overview

```mermaid
flowchart TD
    A["Sensitive DOM Inputs (type, autocomplete, selector)"] -->|Debounced 150ms / Immediate Blur| B["Value-Taint Engine (Encoders + SHA-256 + Ephemeral HMAC)"]
    B --> C["In-Memory Aho-Corasick Automaton"]
    D["Outbound Channels: fetch, XHR, sendBeacon, Image.src, WebSocket, Form"] --> E["Payload Normaliser (JSON, Query, FormData, Text)"]
    E --> F["Multi-Pass Scanner (Taint Automaton + Verhoeff/Luhn/GSTIN/PAN/Email Recognisers)"]
    C --> F
    F --> G["Deterministic Policy Engine (allow, redact, generalise, drop, block, log_only)"]
    G -->|Cleaned / Blocked Egress| H["Browser Network Stack"]
    G -->|Zero-Secret Metadata| I["Audit Ledger, In-Page Egress Panel, Privacy Receipt & Console"]
```

### Key Features

- **Six Intercepted Browser Channels**: `fetch`, `XMLHttpRequest` (preserving headers and credentials on URL rewrites), `navigator.sendBeacon` (including async `Blob` keepalive re-dispatch), `HTMLImageElement.src` / `setAttribute` / `new Image()`, `WebSocket.send`, and `HTMLFormElement.submit` / `submit` events — all cleanly restored on `ShadowGate.destroy()`.
- **Value-Taint Engine & Variant Matching**: Observes sensitive fields without global keylogging; pre-computes normalised, URL/form-encoded, Base64/Base64url, and unsalted SHA-256/SHA-1 variants in memory; indexes them in a single-pass Aho-Corasick automaton with TTL/LRU eviction and volatile per-session WebCrypto HMAC fingerprints.
- **Deterministic Checksum & Pattern Recognisers**: Verhoeff (Aadhaar), Luhn (payment cards), Mod-36 (GSTIN), PAN, IFSC, UPI vs. Email disambiguation, Indian mobile numbers, DOB, field-name heuristics, and an optional lazy Web Worker NER client (`NerClient`, 300 ms timeout).
- **Declarative Policy Engine**: First-match-wins URL rules (WHATWG `URL` parser rejecting lookalike subdomains), mandatory catch-all (`*`), per-category overrides, `onUninspectable` and `fail-open`/`fail-closed` error containment, and structural transforms (`allow`, `redact`, `generalise`, `drop`, `block`, `log_only`).
- **Zero-Secret Audit & Visibility**: Strict Zod `EgressEvent` schema incapable of storing raw values, on-page Egress/Status overlay panel, plain-language Privacy Receipt (`generateReceipt`), `rrweb` masking adapter, and a local dark Security Operations Console (`apps/console`).

---

## Install & Run the Local Demo (Zero External Services)

Prerequisites: **Node 20+**, **pnpm 9+**

```bash
# 1. Install pinned workspace dependencies
pnpm install

# 2. Launch the entire local demo stack in one command
pnpm dev
```

`pnpm dev` starts all three local components with zero external network calls or API keys:

| Service | URL | Purpose |
| :--- | :--- | :--- |
| **CareNow Demo App** | `http://127.0.0.1:3000` | 5-step telehealth booking site with 4 local trackers & `?shadowgate=on\|off` toggle |
| **ShadowGate Console** | `http://127.0.0.1:3001` | Live dark security console (Command Centre, Live Egress, Taint Explorer, Ledger, Policies, ShadowBench) |
| **Mock Collector** | `http://127.0.0.1:4400` | Local HTTP + WebSocket collector recording exact delivered bytes (`/__records`) & metadata control plane |

### 6-Step Live Demo Flow
1. Open CareNow (`http://127.0.0.1:3000/?shadowgate=off`) alongside the Console (`http://127.0.0.1:3001/#/overview`).
2. Click **Fill sample patient** (Step 1), advance through **Appointment**, click **Fill sample symptoms** (Step 3), and confirm on **Review**.
3. Observe **What third parties actually received** on the Confirmation page: Analytics, Ad Pixel (SHA-256), `rrweb`, and Sentry all received sensitive data.
4. Click **Book another consultation**, switch **`ShadowGate: On`** (`?shadowgate=on`), and repeat the same booking.
5. Inspect the floating **ShadowGate Panel** (click the SHA-256 finding explanation) and the **ShadowGate Console** (`#/egress`, `#/taint`, `#/ledger`) showing redacted payloads and zero raw secret retention.
6. On CareNow's Confirmation page, view the **Privacy Receipt** and click **Run side-by-side comparison** to prove **OFF vs. ON** behavior directly against the collector.

See [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) for the timed 3-minute walkthrough.

---

## Production Build & Verification Commands

```bash
# Build ESM/IIFE SDK bundle + CareNow & Console apps
pnpm build
# Output: packages/shadowgate/dist/shadowgate.iife.js (~126.8 KB raw, ~35 KB gzipped)

# Full verification gate (build, typecheck, lint, unit/property/fixture tests, Chromium E2E, smoke bench)
pnpm verify

# Firefox Playwright E2E protection check
pnpm e2e:firefox

# Full ShadowBench matrix (generates bench/results/REPORT.md and docs/COVERAGE.md)
pnpm bench

# Detector precision/recall evaluation (240 synthetic cases in fixtures/detector.v1.json)
pnpm detector:metrics
```

---

## Benchmark Summary (`shadowbench.v1`) & Honest Scope

All metrics below are generated from [`bench/results/REPORT.md`](bench/results/REPORT.md) by running `pnpm bench` against Playwright Chromium (`133.0.6943.16`), live local mock collectors (`http://127.0.0.1:4400`), 46 deterministic channel × encoding sensitive cases, 120 clean payloads, and 200 in-page `performance.now()` latency samples:

| Configuration | Leakage Rate (Canaries Leaked) | Recall (Leaks Prevented) | Precision | F1 | False-Positive Rate (Clean Set) | Analytics Preserved | Added Latency (p50 / p95) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **no-protection** | 100.00% (46 / 46) | 0.00% (0 / 46) | 100.00% (0 / 0) | 0.00% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.5 ms / 1.8 ms |
| **domain-blocklist** | 89.13% (41 / 46) | 10.87% (5 / 46) | 100.00% (5 / 5) | 19.61% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.4 ms / 1.7 ms |
| **raw-regex** | 65.22% (30 / 46) | 34.78% (16 / 46) | 41.03% (16 / 39) | 37.65% | 19.17% (23 / 120) | 80.83% (97 / 120) | 1.3 ms / 1.6 ms |
| **shadowgate** | 0.00% (0 / 46) | 100.00% (46 / 46) | 100.00% (46 / 46) | 100.00% | 0.00% (0 / 120) | 100.00% (120 / 120) | 1.6 ms / 2 ms |

- **What this benchmark proves**: Within the `shadowbench.v1` matrix (8 channels × 6 encodings across email, phone, Aadhaar, PAN, and health free text), ShadowGate prevents all 46 in-scope leaks with 0/120 false positives on clean analytics, whereas domain blocklists miss non-pixel channels (`10.87%` recall) and raw regexes miss encoded/hashed values (`34.78%` recall) while breaking `19.17%` of clean payloads. On [`fixtures/detector.v1.json`](fixtures/detector.v1.json), deterministic recognisers achieve `100.00%` precision and recall across 240 cases (`pnpm detector:metrics`).
- **What this benchmark does NOT prove**: It does not claim universal protection across arbitrary websites or unknown obfuscation, nor does it evaluate threats outside ShadowGate's DOM script trust boundary.

---

## Unsupported Cases & Threat Model Boundaries

ShadowGate reduces accidental data leakage by semi-trusted third-party scripts loaded **after** ShadowGate. By design ([`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md), [`docs/COVERAGE.md`](docs/COVERAGE.md)), it does **not** cover:

| Category | Status | Reason / Boundary |
| :--- | :--- | :--- |
| **Scripts loaded before ShadowGate / malicious page owners** | **Unsupported** | Code running earlier can cache native `fetch`/`XHR` references; page owners control the entire JS runtime. |
| **Unknown random-salted hashes & keyed HMACs** | **Unsupported** | Cryptographically irreversible without knowing the salt or secret key. |
| **WebRTC DataChannels, EventSource/SSE, Service Worker fetches** | **Unsupported** | Operate outside page-level synchronous HTTP/WebSocket interception boundaries. |
| **Cross-origin iframes, CSS/font asset fetches, `<a ping>`** | **Unsupported** | Governed by browser rendering engine / cross-origin isolation boundaries. |
| **Server-side HTTP 301/302 redirects & browser extensions** | **Unsupported** | Subsequent server hops and privileged extension contexts occur outside page JS hooks. |

### Static Deployment Mode
When hosted outside `localhost`/`127.0.0.1` (or with `?collector=broadcast`), CareNow automatically switches to an in-browser `BroadcastChannel('shadowgate-collector')` mock mode so ShadowGate still intercepts traffic and populates the Egress Panel and Privacy Receipt without a backend server.
