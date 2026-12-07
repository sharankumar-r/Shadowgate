# ShadowGate Hackathon Demo Script (3 Minutes)

Everything in this walkthrough runs **100% locally with zero external services or credentials** via a single command:

```bash
pnpm dev
```

This starts:
- **CareNow Demo App**: `http://127.0.0.1:3000`
- **ShadowGate Console**: `http://127.0.0.1:3001`
- **Local Mock Collector**: `http://127.0.0.1:4400`

All benchmark numbers below come directly from [`bench/results/REPORT.md`](../bench/results/REPORT.md) (`shadowbench.v1`, `pnpm bench`).

---

### 0:00–0:25 — The Problem & CareNow Booking Form (`http://127.0.0.1:3000/?shadowgate=off`)
1. Open `http://127.0.0.1:3000/?shadowgate=off` (with **ShadowGate Console** open beside it at `http://127.0.0.1:3001/#/overview`).
2. Point out the **Privacy card** in the sidebar: CareNow embeds four simulated third-party scripts (Google Analytics-style telemetry, a Meta/TikTok-style SHA-256 ad pixel stub, `rrweb` session replay, and `@sentry/browser`).
3. Click **Fill sample patient** on Step 1 (*Patient details*) to load synthetic test data (`Ananya Rao`, `+91 9876543210`, `ananya.rao.demo@example.com`, `15/08/1994`, `Bengaluru`, `234567890124`). Advance through **Appointment**, click **Fill sample symptoms** on **Health**, and continue to **Review**.

---

### 0:25–1:00 — Without Protection (`ShadowGate: Off`)
1. Click **Confirm booking**.
2. Point to **What third parties actually received** on the Confirmation page (read straight back from the local mock collector at `:4400/__records`, masked in the UI):
   - **Analytics** received the patient's raw email, mobile number, and symptoms inside `/analytics/collect`.
   - **Ad pixel** received SHA-256 hashes of the email and phone (`GET /tr?ev=Lead&em=<sha256>&ph=<sha256>`).
   - **Session replay (`rrweb`)** captured symptoms in `/replay` snapshots.
   - **Error monitoring (`Sentry`)** captured full form state in `/sentry/envelope`.

---

### 1:00–1:55 — Enable ShadowGate & Watch Containment (`ShadowGate: On`)
1. Click **Book another consultation**, toggle **`ShadowGate: On`** in the top demo bar (which sets `?shadowgate=on`), and click **Fill sample patient** → **Appointment** → **Fill sample symptoms** → **Review** → **Confirm booking**.
2. Show the **Egress Panel** (bottom-right floating widget on CareNow) and **ShadowGate Console (`http://127.0.0.1:3001`)**:
   - In the **Egress Panel**, click the `EMAIL (sha256_normalized)` finding to reveal the plain-language explanation: *"this hex string is the SHA-256 of the email you typed"*.
   - In the **Console → Command Centre** (`#/overview`) and **Live Egress** (`#/egress`), show the live protection banner, redacted/modified events, and the **Request inspector** confirming the collector only received redacted placeholders (`[REDACTED:EMAIL]`, `""` for pixel hashes) while clean `page_view` analytics arrived intact.
   - Open **Taint Explorer** (`#/taint`) to show that raw values and unkeyed hashes never leave the browser tab — only category, field ID, derived variant names, and a truncated per-session HMAC fingerprint are shown.

---

### 1:55–2:30 — Collector Proof, Privacy Receipt & Side-by-Side Comparison
1. Back on CareNow's **Confirmation** page:
   - Point to **Your privacy receipt**: plain-language per-destination summary (*what analytics received vs. what personal/health data was removed*).
   - Point to **What third parties actually received**: collector records show **0 personal-data leaks** while clean analytics requests still succeeded.
2. Click **Run side-by-side comparison** (`ComparisonView`) to replay the identical vendor calls first with ShadowGate **OFF** and then **ON** against the collector, showing the direct **OFF vs. ON leak count drop to 0** while analytics delivery stays intact.

---

### 2:30–3:00 — ShadowBench Evidence & Honest Scope Limits (`#/bench`)
1. Open **ShadowBench** (`http://127.0.0.1:3001/#/bench`) or [`bench/results/REPORT.md`](../bench/results/REPORT.md):
   - Compare **no-protection** (`0/46` recall), **domain-blocklist** (`5/46` recall), and **raw-regex** (`16/46` recall, `19.17%` false positives on clean payloads) against **ShadowGate** (`46/46` recall, `0/120` false positives, `120/120` clean analytics preserved, `1.6 ms / 2 ms` p50/p95 latency).
2. State clearly what the benchmark **does and does not prove**:
   - **Proves**: Deterministic prevention across the 46 in-scope channel × encoding cases with zero false positives on 120 clean payloads.
   - **Does not prove**: Immunity to scripts loaded before ShadowGate, malicious page owners, unknown random-salted/keyed hashes, or out-of-boundary paths (WebRTC, SSE, Service Workers, cross-origin iframes, server-side HTTP 301/302 redirects).
3. Close with the 3-line `<script src="/shadowgate.iife.js">` (`35.13 KB` gzipped) drop-in snippet from `README.md`.
