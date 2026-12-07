import type { DocPage } from './types.js';
import { CodeBlock } from '../components/CodeBlock.js';
import { Icon } from '../components/Icons.js';

export const DOC_PAGES_PART2: DocPage[] = [
  {
    slug: 'privacy-audit',
    group: 'Architecture & Security',
    title: 'Audit Logging, Receipts & Zero-Secret Design',
    lead: 'Enforcing zero raw-secret retention at the schema level while giving users transparent privacy receipts.',
    keywords: ['ledger', 'receipt', 'EgressEvent', 'hmac', 'panel', 'zero-logging'],
    sections: [
      { id: 'strict-schema', label: 'Zero-secret EgressEvent schema' },
      { id: 'hmac', label: 'Volatile session HMAC fingerprints' },
      { id: 'panel-receipt', label: 'In-page Egress Panel & Privacy Receipt' },
    ],
    render: () => (
      <>
        <h2 id="strict-schema">Zero-secret EgressEvent schema</h2>
        <p>
          Audit telemetry is validated by <code>EgressEventSchema</code> (<code>packages/shadowgate/src/schema.ts</code>) using
          Zod&apos;s <code>.strict()</code> mode. It contains no property for payload snippets or matched values—only category,
          detection source (<code>taint</code> | <code>recogniser</code> | <code>ner</code>), encoding name, structural location
          path, confidence, action, reason, byte counts, and inspectability state.
        </p>
        <CodeBlock
          lang="ts"
          title="EgressEvent structure"
          code={`{
  id: 'sg-1733554210000-a1b2c3d',
  ts: 1733554210000,
  origin: 'http://127.0.0.1:3000',
  channel: 'image',
  destination: 'http://127.0.0.1:4400/tr', // query values stripped
  findings: [
    { type: 'EMAIL', via: 'taint', encoding: 'sha256_normalized', location: 'query.em', confidence: 1 }
  ],
  action: 'redact',
  reason: 'EMAIL via taint(sha256_normalized) matched defaultAction -> redact',
  bytesBefore: 162,
  bytesAfter: 44,
  overheadMs: 0.31,
  inspectable: 'yes'
}`}
        />

        <h2 id="hmac">Volatile session HMAC fingerprints</h2>
        <p>
          Plain unsalted SHA-256 digests of emails or phone numbers are vulnerable to dictionary attacks if logged or exported.
          <code>TaintStore</code> therefore generates a non-exportable WebCrypto HMAC-SHA256 key on session startup and exposes only
          truncated ephemeral HMAC prefixes in <code>ShadowGate.taintSummary()</code>.
        </p>

        <h2 id="panel-receipt">In-page Egress Panel &amp; Privacy Receipt</h2>
        <ul>
          <li>
            <strong>Egress Panel (<code>panel: true</code>):</strong> Framework-free floating panel (with XSS-escaped DOM rendering)
            displaying redacted previews, plain-language SHA-256 explanations, active policies, unsupported transport notices, and an
            emergency disable toggle.
          </li>
          <li>
            <strong>Privacy Receipt (<code>ShadowGate.receipt()</code>):</strong> Uses <code>generateReceipt()</code> to translate
            audit events into per-destination user summaries (for example, <em>&ldquo;Analytics received: page views. Your email and
            symptoms were removed before sending.&rdquo;</em>).
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'api',
    group: 'API & Operations',
    title: 'API & Integration Reference',
    lead: 'Public exports from @shadowgate/sdk for runtime control, policy evaluation, detection, and session replay.',
    keywords: ['api', 'ShadowGate', 'PolicyEngine', 'generateReceipt', 'rrweb', 'validateConfig'],
    sections: [
      { id: 'runtime-api', label: 'ShadowGate singleton methods' },
      { id: 'standalone-exports', label: 'Standalone utilities & adapters' },
      { id: 'rrweb', label: 'Session replay (rrweb) adapter' },
    ],
    render: () => (
      <>
        <h2 id="runtime-api">ShadowGate singleton methods</h2>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>ShadowGate.init(config)</code></td>
                <td>Validates config, wraps all 6 channels, starts sensitive DOM observation, and optionally mounts the Egress Panel.</td>
              </tr>
              <tr>
                <td><code>ShadowGate.taint(value, type)</code></td>
                <td>Programmatically taints a sensitive value held in application state (returns <code>Promise&lt;void&gt;</code>).</td>
              </tr>
              <tr>
                <td><code>ShadowGate.registerField(selector)</code></td>
                <td>Registers an additional CSS selector as a sensitive input field.</td>
              </tr>
              <tr>
                <td><code>ShadowGate.subscribe(listener)</code></td>
                <td>Subscribes to metadata-only <code>EgressEvent</code> notifications; returns an unsubscribe function.</td>
              </tr>
              <tr>
                <td><code>ShadowGate.ledger()</code></td>
                <td>Returns all recorded <code>EgressEvent</code> entries from volatile memory.</td>
              </tr>
              <tr>
                <td><code>ShadowGate.taintSummary()</code></td>
                <td>Returns value-free taint metadata (category, field IDs, derived encoding names, truncated HMAC prefix).</td>
              </tr>
              <tr>
                <td><code>ShadowGate.receipt()</code></td>
                <td>Generates a <code>ReceiptSummary</code> for the current session.</td>
              </tr>
              <tr>
                <td><code>ShadowGate.disable()</code> / <code>enable()</code> / <code>destroy()</code></td>
                <td>Emergency pass-through toggle and full native API restoration.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="standalone-exports">Standalone utilities &amp; adapters</h2>
        <ul>
          <li><code>PolicyEngine</code> &amp; <code>matchUrlPattern</code> — Evaluate rules outside runtime interception (used in console previews and tests).</li>
          <li><code>runDetectorPipeline</code>, <code>recogniseAadhaar</code>, <code>recognisePAN</code>, <code>recogniseGSTIN</code>, <code>recogniseCard</code>, <code>recogniseIFSC</code>, <code>recogniseUPI</code>, <code>recogniseEmail</code>, <code>recognisePhoneIN</code>, <code>recogniseDOB</code>.</li>
          <li><code>parseOutgoingPayload</code>, <code>transformPayload</code>, <code>generaliseValue</code>, <code>validateConfig</code>, <code>validateEgressEvent</code>.</li>
          <li><code>NerClient</code> — Optional Web Worker client with timeout and failure-mode controls.</li>
        </ul>

        <h2 id="rrweb">Session replay (rrweb) adapter</h2>
        <CodeBlock
          lang="ts"
          title="session-replay.ts"
          code={`import { record } from 'rrweb';
import { createRrwebOptions, wrapRrwebRecord } from '@shadowgate/sdk';

// Option A: Pass masking options directly
record({ emit: sendReplayBatch, ...createRrwebOptions() });

// Option B: Wrap rrweb's record function
const safeRecord = wrapRrwebRecord(record);
safeRecord({ emit: sendReplayBatch });`}
        />
      </>
    ),
  },
  {
    slug: 'local-demo',
    group: 'API & Operations',
    title: 'Running the Local Demo & Console',
    lead: 'Demonstrate unprotected leakage vs. ShadowGate enforcement offline using CareNow, the Mock Collector, and the Console.',
    keywords: ['carenow', 'console', 'collector', 'demo', 'pnpm dev'],
    sections: [
      { id: 'start-stack', label: 'Start the 3-service local stack' },
      { id: 'walkthrough', label: 'Step-by-step demonstration flow' },
      { id: 'static-mode', label: 'Serverless static deployment mode' },
    ],
    render: () => (
      <>
        <h2 id="start-stack">Start the 3-service local stack</h2>
        <CodeBlock
          lang="bash"
          title="shell"
          code={`pnpm dev
# CareNow Telehealth Demo : http://127.0.0.1:3000
# ShadowGate Console      : http://127.0.0.1:3001
# Local Mock Collector    : http://127.0.0.1:4400`}
        />
        <p>
          All simulated trackers in CareNow (Analytics, Ad Pixel SHA-256 stub, <code>rrweb</code> replay, and{' '}
          <code>@sentry/browser</code>) strictly target <code>http://127.0.0.1:4400</code> with zero external network traffic.
        </p>

        <h2 id="walkthrough">Step-by-step demonstration flow</h2>
        <ol>
          <li>
            Open <code>http://127.0.0.1:3000/?shadowgate=off</code> alongside <code>http://127.0.0.1:3001/#/overview</code>.
          </li>
          <li>
            Click <strong>Fill sample patient</strong> (Step 1), advance through <strong>Appointment</strong>, click{' '}
            <strong>Fill sample symptoms</strong> (Step 3), and submit on <strong>Review</strong>.
          </li>
          <li>
            On <strong>Confirmation</strong>, inspect <em>What third parties actually received</em> (read from <code>/__records</code>) to
            confirm unprotected leaks across Analytics, Ad Pixel hashes, Replay, and Error Monitoring.
          </li>
          <li>
            Click <strong>Book another consultation</strong>, switch <strong>ShadowGate: On</strong>, and repeat the booking.
          </li>
          <li>
            Inspect the floating <strong>ShadowGate Panel</strong> (click the SHA-256 finding explanation), the Console{' '}
            <strong>Live Egress</strong> and <strong>Taint Explorer</strong> views, and CareNow&apos;s{' '}
            <strong>Privacy Receipt</strong> + <strong>Run side-by-side comparison</strong>.
          </li>
        </ol>

        <h2 id="static-mode">Serverless static deployment mode</h2>
        <p>
          When CareNow is hosted outside <code>localhost</code>/<code>127.0.0.1</code> (or loaded with{' '}
          <code>?collector=broadcast</code>), it switches automatically to an in-browser <code>BroadcastChannel(&apos;shadowgate-collector&apos;)</code>{' '}
          mode so ShadowGate interception, the Egress Panel, and the Privacy Receipt continue working without a collector process.
        </p>
      </>
    ),
  },
  {
    slug: 'testing',
    group: 'API & Operations',
    title: 'Testing & ShadowBench Benchmarking',
    lead: 'Unit, property-based, cross-browser Playwright E2E, and reproducible benchmark commands.',
    keywords: ['vitest', 'playwright', 'shadowbench', 'detector', 'verify', 'firefox'],
    sections: [
      { id: 'commands', label: 'Verification commands' },
      { id: 'bench-results', label: 'ShadowBench (shadowbench.v1) results' },
      { id: 'bench-scope', label: 'What benchmarks prove and do not prove' },
    ],
    render: () => (
      <>
        <h2 id="commands">Verification commands</h2>
        <CodeBlock
          lang="bash"
          title="shell"
          code={`# Build + typecheck + eslint + vitest + Chromium E2E + smoke benchmark
pnpm verify

# Firefox protection E2E test
pnpm e2e:firefox

# Full 46-case + 120-clean + scenarios A-U ShadowBench run
pnpm bench

# 240-case synthetic detector precision/recall evaluation
pnpm detector:metrics`}
        />

        <h2 id="bench-results">ShadowBench (shadowbench.v1) results</h2>
        <p>
          Measured in Playwright Chromium (<code>133.0.6943.16</code>) against the local collector (<code>http://127.0.0.1:4400</code>)
          across 46 deterministic canary cases (8 channels &times; 6 encodings), 120 clean payloads, and 200 in-page latency samples:
        </p>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Leakage</th>
                <th>Recall</th>
                <th>Precision</th>
                <th>FPR (Clean Set)</th>
                <th>Analytics Kept</th>
                <th>Latency (p50 / p95)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>no-protection</strong></td>
                <td>100.00% (46/46)</td>
                <td>0.00% (0/46)</td>
                <td>100.00% (0/0)</td>
                <td>0.00% (0/120)</td>
                <td>100.00% (120/120)</td>
                <td>1.5 ms / 1.8 ms</td>
              </tr>
              <tr>
                <td><strong>domain-blocklist</strong></td>
                <td>89.13% (41/46)</td>
                <td>10.87% (5/46)</td>
                <td>100.00% (5/5)</td>
                <td>0.00% (0/120)</td>
                <td>100.00% (120/120)</td>
                <td>1.4 ms / 1.7 ms</td>
              </tr>
              <tr>
                <td><strong>raw-regex</strong></td>
                <td>65.22% (30/46)</td>
                <td>34.78% (16/46)</td>
                <td>41.03% (16/39)</td>
                <td>19.17% (23/120)</td>
                <td>80.83% (97/120)</td>
                <td>1.3 ms / 1.6 ms</td>
              </tr>
              <tr>
                <td><strong>shadowgate</strong></td>
                <td>0.00% (0/46)</td>
                <td>100.00% (46/46)</td>
                <td>100.00% (46/46)</td>
                <td>0.00% (0/120)</td>
                <td>100.00% (120/120)</td>
                <td>1.6 ms / 2 ms</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="bench-scope">What benchmarks prove and do not prove</h2>
        <ul>
          <li>
            <strong>Proven:</strong> On the deterministic <code>shadowbench.v1</code> matrix and 240-case <code>detector.v1</code>{' '}
            fixture (100.00% P/R, 0/120 FPR), ShadowGate eliminates all in-scope leaks without breaking clean analytics.
          </li>
          <li>
            <strong>Not proven:</strong> Arbitrary wild-web coverage, resistance to scripts loaded prior to ShadowGate, or detection of
            unknown salted/keyed cryptographic transforms.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'threat-model',
    group: 'Project',
    title: 'Limitations & Threat Model',
    lead: 'Explicit trust boundaries, out-of-scope actors, and unsupported browser transports.',
    keywords: ['threat model', 'limitations', 'unsupported', 'webrtc', 'service worker', 'salted'],
    sections: [
      { id: 'trust-model', label: 'Trust model' },
      { id: 'unsupported', label: 'Explicitly unsupported cases' },
    ],
    render: () => (
      <>
        <h2 id="trust-model">Trust model</h2>
        <p>
          ShadowGate reduces accidental data leakage by semi-trusted third-party scripts loaded <strong>after</strong> ShadowGate on a
          trusted first-party page. It is not a browser sandbox and does not defend against a hostile site owner or privileged browser
          extensions.
        </p>

        <div className="callout callout-warning">
          <Icon name="alert" size={18} />
          <div>
            <strong>Prototype disclaimer:</strong> ShadowGate is a hackathon prototype, not production security software, and does not
            certify statutory compliance (such as DPDP or GDPR).
          </div>
        </div>

        <h2 id="unsupported">Explicitly unsupported cases</h2>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Vector</th>
                <th>Why it is out of scope</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Pre-ShadowGate scripts</strong></td>
                <td>Code executing before <code>ShadowGate.init()</code> can cache direct references to native <code>fetch</code> or <code>XHR</code>.</td>
              </tr>
              <tr>
                <td><strong>Unknown salted hashes &amp; keyed HMACs</strong></td>
                <td>Cryptographically irreversible without knowledge of the random salt or secret key.</td>
              </tr>
              <tr>
                <td><strong>WebRTC DataChannels &amp; EventSource (SSE)</strong></td>
                <td>Bypass DOM HTTP/WebSocket prototype wrappers (<code>RTCDataChannel.prototype.send</code>, SSE streams).</td>
              </tr>
              <tr>
                <td><strong>Service Worker fetches &amp; cross-origin iframes</strong></td>
                <td>Execute in separate worker or cross-origin execution contexts outside the parent page DOM runtime.</td>
              </tr>
              <tr>
                <td><strong>CSS/font asset fetches &amp; <code>&lt;a ping&gt;</code></strong></td>
                <td>Issued directly by the browser rendering engine rather than JS egress APIs.</td>
              </tr>
              <tr>
                <td><strong>Server-side HTTP 301/302 redirects</strong></td>
                <td>Subsequent server-directed hops after an allowed request are opaque to client-side JS hooks.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    slug: 'troubleshooting',
    group: 'Project',
    title: 'Troubleshooting',
    lead: 'Common local setup, Playwright browser, port, and test-ordering issues.',
    keywords: ['troubleshooting', 'ports', 'playwright', 'build', 'collector'],
    sections: [
      { id: 'fresh-test', label: 'Release test fails before build' },
      { id: 'ports', label: 'Ports 3000 / 3001 / 4400 already in use' },
      { id: 'playwright', label: 'Playwright browsers missing' },
    ],
    render: () => (
      <>
        <h2 id="fresh-test">Release test fails before build</h2>
        <p>
          Running <code>pnpm test</code> on a clean checkout before building will fail <code>release.test.ts</code> because{' '}
          <code>packages/shadowgate/dist/shadowgate.iife.js</code> is gitignored. Run <code>pnpm build</code> first, or use{' '}
          <code>pnpm verify</code> (which runs <code>pnpm build</code> automatically).
        </p>

        <h2 id="ports">Ports 3000 / 3001 / 4400 already in use</h2>
        <p>
          <code>pnpm dev</code> and Playwright&apos;s <code>globalSetup.ts</code> expect ports <code>3000</code> (CareNow),{' '}
          <code>3001</code> (Console), and <code>4400</code> (Mock Collector) to be free. Stop any lingering Node/Vite processes from
          an earlier session before re-running E2E tests.
        </p>

        <h2 id="playwright">Playwright browsers missing</h2>
        <p>If Chromium or Firefox binaries are not yet installed on your machine, install them via Playwright:</p>
        <CodeBlock lang="bash" title="shell" code={`pnpm exec playwright install chromium firefox`} />
      </>
    ),
  },
  {
    slug: 'contributing',
    group: 'Project',
    title: 'Contributing',
    lead: 'Repository conventions, strict TypeScript standards, and verification expectations for contributors.',
    keywords: ['contributing', 'pull request', 'eslint', 'typescript', 'vitest'],
    sections: [
      { id: 'standards', label: 'Engineering standards' },
      { id: 'workflow', label: 'Contribution workflow' },
    ],
    render: () => (
      <>
        <h2 id="standards">Engineering standards</h2>
        <ul>
          <li>
            <strong>Strict TypeScript:</strong> All packages inherit <code>tsconfig.base.json</code> with <code>strict: true</code> and{' '}
            <code>noUncheckedIndexedAccess: true</code>.
          </li>
          <li>
            <strong>Zero-secret invariant:</strong> Audit logs, panel HTML, and receipts must never store or render raw user secrets or
            reusable unkeyed hashes. Any schema change must preserve <code>serializer.property.test.ts</code> and{' '}
            <code>zero-logging.test.ts</code>.
          </li>
          <li>
            <strong>Honest claims hygiene:</strong> Documentation must pass <code>threat-model.test.ts</code> and{' '}
            <code>release.test.ts</code> (no blanket claims like &ldquo;blocks all leaks&rdquo; or statutory compliance assertions).
          </li>
        </ul>

        <h2 id="workflow">Contribution workflow</h2>
        <CodeBlock
          lang="bash"
          title="shell"
          code={`# 1. Create a branch and install workspace dependencies
pnpm install

# 2. Make focused edits with matching unit, property, or E2E tests
pnpm test

# 3. Verify full build, typecheck, lint, Chromium E2E, and smoke bench
pnpm verify
pnpm e2e:firefox`}
        />
        <p>
          Project maintained by <strong>Sharan Kumar R</strong> at{' '}
          <a href="https://github.com/sharankumar-r/Shadowgate" target="_blank" rel="noreferrer">
            github.com/sharankumar-r/Shadowgate
          </a>
          .
        </p>
      </>
    ),
  },
];
