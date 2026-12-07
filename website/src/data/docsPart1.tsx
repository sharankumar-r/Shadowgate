import type { DocPage } from './types.js';
import { CodeBlock } from '../components/CodeBlock.js';
import { PipelineDiagram, PolicyFlowDiagram } from '../components/Diagrams.js';
import { Icon } from '../components/Icons.js';

export const DOC_PAGES_PART1: DocPage[] = [
  {
    slug: 'introduction',
    group: 'Getting Started',
    title: 'Introduction & Core Concepts',
    lead: 'Why client-side egress containment matters and how ShadowGate enforces data minimisation before bytes leave the browser.',
    keywords: ['overview', 'privacy', 'third-party scripts', 'taint', 'data minimisation'],
    sections: [
      { id: 'problem', label: 'The client-side leakage problem' },
      { id: 'approach', label: 'How ShadowGate approaches it' },
      { id: 'concepts', label: 'Core concepts' },
    ],
    render: () => (
      <>
        <h2 id="problem">The client-side leakage problem</h2>
        <p>
          Modern web applications load third-party scripts for analytics, conversion pixels, session replay, and error reporting.
          Because those scripts share the page DOM and network APIs, they frequently harvest personal inputs—emails, mobile numbers,
          national IDs, payment cards, credentials, and health descriptions—without explicit developer intent.
        </p>
        <p>
          Ad conversion pixels also compute unsalted SHA-256 hashes of normalised emails and phone numbers inside the browser before
          dispatching pixel requests (<code>GET /tr?ev=Lead&amp;em=&lt;sha256&gt;</code>). Simple regex filters miss hashed or encoded
          variants entirely, while domain-level blocklists break legitimate product analytics.
        </p>

        <h2 id="approach">How ShadowGate approaches it</h2>
        <p>
          ShadowGate (<code>@shadowgate/sdk</code>) loads first on the page and intercepts outbound browser network APIs inside the
          page runtime. It pairs ahead-of-time value tainting with deterministic checksum recognisers and declarative per-destination
          policies so sensitive values are redacted, generalised, dropped, or blocked before transmission.
        </p>

        <div className="callout callout-info">
          <Icon name="info" size={18} />
          <div>
            <strong>Zero backend &amp; zero raw-secret persistence:</strong> Inspection executes locally in volatile JavaScript memory.
            ShadowGate never writes raw inputs or reusable unkeyed hashes to <code>localStorage</code>, <code>sessionStorage</code>,{' '}
            <code>IndexedDB</code>, cookies, or audit logs.
          </div>
        </div>

        <h2 id="concepts">Core concepts</h2>
        <ul>
          <li>
            <strong>Egress Interception:</strong> Proxies six browser channels (<code>fetch</code>, <code>XMLHttpRequest</code>,{' '}
            <code>navigator.sendBeacon</code>, <code>Image.src</code>, <code>WebSocket.send</code>, and DOM forms) while saving native
            references for clean teardown via <code>ShadowGate.destroy()</code>.
          </li>
          <li>
            <strong>Value-Taint Engine:</strong> Watches sensitive inputs (by <code>type</code>, <code>autocomplete</code>, name pattern,
            or custom selector) and pre-computes normalised, encoded, and unsalted SHA-256/SHA-1 variants inside an in-memory{' '}
            <code>AhoCorasick</code> automaton.
          </li>
          <li>
            <strong>Deterministic Recognisers:</strong> Detects structured identifiers even if never typed into an observed field using
            Verhoeff (Aadhaar), Luhn (cards), Mod-36 (GSTIN), PAN, IFSC, UPI vs. Email, Indian mobile numbers, and dates of birth.
          </li>
          <li>
            <strong>Declarative Policy Engine:</strong> Evaluates destination URLs top-to-bottom against a mandatory catch-all{' '}
            <code>*</code> rule and enforces <code>allow</code>, <code>redact</code>, <code>generalise</code>, <code>drop</code>,{' '}
            <code>block</code>, or <code>log_only</code>.
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'installation',
    group: 'Getting Started',
    title: 'Installation & Prerequisites',
    lead: 'Local environment requirements, workspace setup, and building the @shadowgate/sdk ESM and IIFE bundles.',
    keywords: ['install', 'node', 'pnpm', 'build', 'iife', 'esm'],
    sections: [
      { id: 'prereqs', label: 'Prerequisites' },
      { id: 'workspace', label: 'Clone and install' },
      { id: 'bundles', label: 'Build outputs' },
    ],
    render: () => (
      <>
        <h2 id="prereqs">Prerequisites</h2>
        <ul>
          <li><strong>Node.js 20+</strong> (verified on Node <code>v22.14.0</code>)</li>
          <li><strong>pnpm 9+</strong> (pinned package manager: <code>pnpm@9.15.4</code>)</li>
          <li>Playwright Chromium / Firefox binaries (used for E2E verification and ShadowBench)</li>
        </ul>

        <h2 id="workspace">Clone and install</h2>
        <CodeBlock
          lang="bash"
          title="shell"
          code={`git clone https://github.com/sharankumar-r/Shadowgate.git
cd Shadowgate
pnpm install`}
        />

        <h2 id="bundles">Build outputs</h2>
        <p>Build the SDK ESM library, TypeScript declarations, minified IIFE script bundle, CareNow demo, Console, and docs site:</p>
        <CodeBlock
          lang="bash"
          title="shell"
          code={`# Build only @shadowgate/sdk
pnpm --filter @shadowgate/sdk build

# Build all workspace packages and apps
pnpm build`}
        />
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Artifact</th>
                <th>Format</th>
                <th>Usage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>packages/shadowgate/dist/index.js</code></td>
                <td>ESM + <code>index.d.ts</code></td>
                <td>Bundled web apps importing <code>@shadowgate/sdk</code></td>
              </tr>
              <tr>
                <td><code>packages/shadowgate/dist/shadowgate.iife.js</code></td>
                <td>Minified IIFE (~126.8 KB raw, ~35 KB gzipped)</td>
                <td>Drop-in <code>&lt;script&gt;</code> tag exposing <code>window.ShadowGate</code></td>
              </tr>
              <tr>
                <td><code>apps/carenow/dist</code> &amp; <code>apps/console/dist</code></td>
                <td>Static Vite builds</td>
                <td>Telehealth demo and Security Operations Console</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    slug: 'quickstart',
    group: 'Getting Started',
    title: 'Quick Start & SDK Initialization',
    lead: 'Load ShadowGate before third-party tags via a single script tag or ES module import.',
    keywords: ['quickstart', 'init', 'script', 'iife', 'esm', 'destroy'],
    sections: [
      { id: 'script-tag', label: '3-line script tag integration' },
      { id: 'esm', label: 'ES module integration' },
      { id: 'lifecycle', label: 'Lifecycle & emergency controls' },
    ],
    render: () => (
      <>
        <h2 id="script-tag">3-line script tag integration</h2>
        <p>
          ShadowGate must execute <strong>before</strong> any third-party analytics, replay, or pixel script so its wrappers capture the
          native browser prototypes first.
        </p>
        <CodeBlock
          lang="html"
          title="index.html (load first in <head>)"
          code={`<script src="/shadowgate.iife.js"></script>
<script>
  ShadowGate.init({
    mode: 'enforce',
    firstPartyOrigins: [location.origin],
    policies: [{ match: '*', defaultAction: 'redact' }],
    onError: 'fail-closed',
  });
</script>`}
        />

        <h2 id="esm">ES module integration</h2>
        <CodeBlock
          lang="ts"
          title="src/bootstrap-privacy.ts"
          code={`import { ShadowGate, type ShadowGateConfig } from '@shadowgate/sdk';

const config: ShadowGateConfig = {
  mode: 'enforce',
  firstPartyOrigins: [window.location.origin],
  sensitiveFieldSelectors: ['#patient-notes'],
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

ShadowGate.init(config);`}
        />

        <h2 id="lifecycle">Lifecycle &amp; emergency controls</h2>
        <p>
          ShadowGate validates configuration synchronously at <code>init()</code> with <code>ShadowGateConfigSchema</code> and throws if
          required fields (such as a catch-all <code>*</code> policy rule) are missing. Calling <code>init()</code> twice will not
          double-wrap browser prototypes.
        </p>
        <CodeBlock
          lang="ts"
          title="runtime-controls.ts"
          code={`ShadowGate.getStatus(); // { initialized, enabled, disabled, policyState, mode, panelMounted, ... }
ShadowGate.disable();   // Emergency pass-through: wrappers remain, requests pass unmodified
ShadowGate.enable();    // Re-enable inspection and enforcement
ShadowGate.destroy();   // Restore all native browser APIs, clear memory, unmount panel`}
        />
      </>
    ),
  },
  {
    slug: 'configuration',
    group: 'Architecture & Security',
    title: 'Configuration & Policy Engine',
    lead: 'Schema-validated configuration, safe subdomain glob matching, action precedence, and resilience controls.',
    keywords: ['policy', 'config', 'matchUrlPattern', 'redact', 'generalise', 'block', 'fail-closed'],
    sections: [
      { id: 'schema', label: 'Configuration schema' },
      { id: 'decision-order', label: 'Deterministic evaluation order' },
      { id: 'actions', label: 'Enforcement actions' },
      { id: 'matching', label: 'URL & subdomain matching' },
    ],
    render: () => (
      <>
        <h2 id="schema">Configuration schema</h2>
        <p>
          Every configuration object is parsed by <code>ShadowGateConfigSchema</code> (<code>packages/shadowgate/src/schema.ts</code>).
          A fallback rule matching <code>*</code>, <code>default</code>, <code>https://*/*</code>, or <code>http*://*/*</code> is
          mandatory so unclassified third-party destinations can never silently bypass policy evaluation.
        </p>

        <h2 id="decision-order">Deterministic evaluation order</h2>
        <PolicyFlowDiagram />
        <p>
          When multiple findings appear in the same outbound request, <code>PolicyEngine.evaluateRequest()</code> computes each
          finding&apos;s action and picks the highest-severity overall action according to:
          <code>allow &lt; log_only &lt; generalise &lt; redact &lt; drop &lt; block</code>.
        </p>

        <h2 id="actions">Enforcement actions</h2>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Behavior</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>allow</code></td>
                <td>Permits the request unchanged.</td>
              </tr>
              <tr>
                <td><code>log_only</code></td>
                <td>Delivers bytes unchanged while recording a metadata-only finding in the audit ledger.</td>
              </tr>
              <tr>
                <td><code>generalise</code></td>
                <td>
                  Coarsens precision: <code>DOB</code> → age band (e.g. <code>25-34</code>), <code>ADDRESS</code> → city,{' '}
                  <code>PHONE_IN</code> → <code>********10</code>, <code>EMAIL</code> → <code>***@domain</code>.
                </td>
              </tr>
              <tr>
                <td><code>redact</code></td>
                <td>
                  Replaces matched substrings structurally with <code>[REDACTED:&lt;TYPE&gt;]</code> (or empty string{' '}
                  <code>&quot;&quot;</code> for redacted hash positions in query strings/JSON).
                </td>
              </tr>
              <tr>
                <td><code>drop</code></td>
                <td>Removes the sensitive key or query parameter entirely while keeping non-sensitive fields intact.</td>
              </tr>
              <tr>
                <td><code>block</code></td>
                <td>
                  Stops egress before transmission: <code>fetch</code> returns <code>204 No Content</code> (or rejects if{' '}
                  <code>blockResponse: &apos;reject&apos;</code>), <code>XHR</code> dispatches <code>error</code>/<code>loadend</code>,{' '}
                  <code>Image</code> dispatches async <code>error</code>, and <code>WebSocket</code>/<code>Form</code> cancel dispatch.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="matching">URL &amp; subdomain matching</h2>
        <p>
          <code>matchUrlPattern</code> parses destination URLs with the WHATWG <code>URL</code> constructor, normalises host case and
          trailing dots, and verifies ports. Subdomain wildcards such as <code>*.ads.example.net</code> match only true subdomains and
          explicitly reject apex or lookalike hosts such as <code>evil-ads.example.net</code> or <code>ads.example.net.evil.org</code>.
        </p>
      </>
    ),
  },
  {
    slug: 'architecture',
    group: 'Architecture & Security',
    title: 'Architecture & Internal Working',
    lead: 'How ShadowGate bridges asynchronous WebCrypto hashing with synchronous browser egress APIs.',
    keywords: ['architecture', 'ahocorasick', 'synchronous', 'normaliser', 'pipeline'],
    sections: [
      { id: 'overview', label: 'System pipeline' },
      { id: 'synchrony', label: 'Why ahead-of-time hashing is required' },
      { id: 'normaliser', label: 'Payload normaliser & structural rewrite' },
    ],
    render: () => (
      <>
        <h2 id="overview">System pipeline</h2>
        <PipelineDiagram />

        <h2 id="synchrony">Why ahead-of-time hashing is required</h2>
        <p>
          Several browser egress APIs have strictly synchronous contracts: <code>navigator.sendBeacon</code> must return a{' '}
          <code>boolean</code> immediately, <code>img.src = &apos;...&apos;</code> executes synchronously on property assignment, and{' '}
          <code>WebSocket.send()</code> returns <code>void</code>. However, WebCrypto&apos;s <code>crypto.subtle.digest</code> is
          asynchronous.
        </p>
        <p>
          ShadowGate resolves this by computing SHA-256 and SHA-1 variants asynchronously during DOM input observation (debounced
          150 ms on <code>input</code> and flushed immediately on <code>change</code>/<code>blur</code>) and compiling them into an
          in-memory <code>AhoCorasickAutomaton</code>. Outbound network intercepts then execute in a single synchronous{' '}
          <code>O(n)</code> pass.
        </p>

        <h2 id="normaliser">Payload normaliser &amp; structural rewrite</h2>
        <p>
          <code>parseOutgoingPayload</code> (<code>packages/shadowgate/src/payload/parse.ts</code>) walks URL query strings, nested
          JSON objects and arrays, <code>application/x-www-form-urlencoded</code> strings, <code>URLSearchParams</code>,{' '}
          <code>FormData</code>, and plain text (including malformed JSON fallback) to produce labelled{' '}
          <code>ScannableSegment</code> entries (for example <code>query.em</code> or <code>body.patient.email</code>). When
          modifications are required, <code>transformPayload</code> preserves the host payload container format so third-party SDKs do
          not crash on malformed responses.
        </p>
      </>
    ),
  },
  {
    slug: 'detection',
    group: 'Architecture & Security',
    title: 'Data Detection & Encoding',
    lead: 'Combining value-taint variant matching with deterministic checksum recognisers and bounded field heuristics.',
    keywords: ['verhoeff', 'luhn', 'gstin', 'aadhaar', 'sha256', 'base64', 'ner'],
    sections: [
      { id: 'taint-variants', label: 'Taint variant generator' },
      { id: 'recognisers', label: 'Deterministic recognisers' },
      { id: 'ner', label: 'Optional Web Worker NER' },
    ],
    render: () => (
      <>
        <h2 id="taint-variants">Taint variant generator</h2>
        <p>
          When a sensitive input value (length &ge; 4, bounded by <code>maxPerValueBytes = 1024</code>) is captured,{' '}
          <code>generateVariants</code> derives bounded representations for Aho-Corasick scanning:
        </p>
        <ul>
          <li><strong>Normalised:</strong> <code>raw</code>, <code>trimmed</code>, <code>lowercase</code>, <code>uppercase</code>, <code>stripped</code>, <code>digits</code>, <code>e164</code> (<code>+91...</code> / <code>91...</code>)</li>
          <li><strong>Transport-encoded:</strong> <code>urlenc</code>, <code>form</code>, <code>base64</code>, <code>base64url</code></li>
          <li><strong>Unsalted digests (when <code>transforms.hashes</code> is enabled):</strong> <code>sha256_raw</code>, <code>sha256_normalized</code> (case-insensitive hex), and <code>sha1</code></li>
          <li><strong>Custom chains:</strong> Configurable via <code>transforms.custom</code></li>
        </ul>

        <h2 id="recognisers">Deterministic recognisers</h2>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Validation / Rule</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>AADHAAR</code></td>
                <td>12 digits, first digit 2–9, Dihedral D5 <strong>Verhoeff</strong> checksum</td>
                <td><code>1.00</code></td>
              </tr>
              <tr>
                <td><code>GSTIN</code></td>
                <td>15-character structure + <strong>Mod-36</strong> check digit</td>
                <td><code>1.00</code></td>
              </tr>
              <tr>
                <td><code>CARD</code></td>
                <td>13–19 digits + ISO/IEC 7812 <strong>Luhn</strong> checksum</td>
                <td><code>0.95</code></td>
              </tr>
              <tr>
                <td><code>PAN</code> / <code>IFSC</code></td>
                <td><code>[A-Z]&#123;5&#125;[0-9]&#123;4&#125;[A-Z]</code> and <code>[A-Z]&#123;4&#125;0[A-Z0-9]&#123;6&#125;</code></td>
                <td><code>0.95</code></td>
              </tr>
              <tr>
                <td><code>UPI</code> vs. <code>EMAIL</code></td>
                <td>Disambiguates provider handles (<code>user@okaxis</code>, no dot) from domain emails (<code>user@example.com</code>)</td>
                <td><code>0.95</code></td>
              </tr>
              <tr>
                <td><code>PHONE_IN</code> / <code>DOB</code></td>
                <td>Indian mobile prefixes (6–9, optional +91/0) and calendar-plausible dates</td>
                <td><code>0.90</code> / <code>0.85</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="ner">Optional Web Worker NER</h2>
        <p>
          <code>NerClient</code> (<code>packages/shadowgate/src/detect/ner-client.ts</code>) provides a standalone, lazy-initialized
          Web Worker client with a <code>300 ms</code> timeout and <code>fail-open</code> / <code>fail-closed</code> error handling. It
          runs lightweight regex/dictionary heuristics in <code>ner.worker.ts</code> and is intentionally separate from the
          synchronous network interception path (no ML weights ship in the repository).
        </p>
      </>
    ),
  },
  {
    slug: 'channels',
    group: 'Architecture & Security',
    title: 'Supported Egress Channels',
    lead: 'How ShadowGate wraps and restores all six browser egress APIs while preserving host semantics.',
    keywords: ['fetch', 'xhr', 'sendBeacon', 'image', 'websocket', 'form'],
    sections: [
      { id: 'channel-matrix', label: 'Channel matrix' },
      { id: 'beacon-blob', label: 'Async sendBeacon Blob handling' },
      { id: 'restoration', label: 'Prototype restoration' },
    ],
    render: () => (
      <>
        <h2 id="channel-matrix">Channel matrix</h2>
        <div className="doc-table-wrap" tabIndex={0}>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Wrapped Surface</th>
                <th>Special Guarantees</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>fetch</code></td>
                <td><code>window.fetch</code></td>
                <td>Clones <code>Request</code> bodies without consuming caller streams; preserves <code>AbortSignal</code> and thrown errors</td>
              </tr>
              <tr>
                <td><code>xhr</code></td>
                <td><code>XMLHttpRequest.prototype.open</code>, <code>setRequestHeader</code>, <code>send</code></td>
                <td>Re-opens rewritten URLs preserving <code>async</code>, optional <code>username</code>/<code>password</code>, and headers</td>
              </tr>
              <tr>
                <td><code>beacon</code></td>
                <td><code>navigator.sendBeacon</code></td>
                <td>Always returns synchronous boolean; handles supported <code>Blob</code> MIME types in enforce mode</td>
              </tr>
              <tr>
                <td><code>image</code></td>
                <td><code>HTMLImageElement.prototype.src</code>, <code>setAttribute</code>, <code>window.Image</code></td>
                <td>Reentrancy guard prevents double-interception between <code>src</code> setter and <code>setAttribute</code></td>
              </tr>
              <tr>
                <td><code>websocket</code></td>
                <td><code>WebSocket.prototype.send</code></td>
                <td>Inspects text/JSON frames; flags binary frames (<code>ArrayBuffer</code>/<code>Blob</code>) as <code>inspectable: &apos;no&apos;</code></td>
              </tr>
              <tr>
                <td><code>form</code></td>
                <td><code>HTMLFormElement.prototype.submit</code> &amp; capture-phase <code>submit</code></td>
                <td>Parses form elements into <code>URLSearchParams</code>; updates or disables dropped inputs</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 id="beacon-blob">Async sendBeacon Blob handling</h2>
        <p>
          Because <code>Blob.prototype.text()</code> is asynchronous while <code>navigator.sendBeacon</code> must return immediately,
          in <code>enforce</code> mode ShadowGate inspects supported text/JSON Blobs asynchronously, applies policy transformations, and
          re-dispatches cleaned payloads using the preserved native <code>fetch(url, &#123; method: &apos;POST&apos;, keepalive: true, body &#125;)</code>.
        </p>

        <h2 id="restoration">Prototype restoration</h2>
        <p>
          <code>ChannelRegistry</code> installs wrappers with rollback protection if initialization throws mid-way. Calling{' '}
          <code>ShadowGate.destroy()</code> restores every function and property descriptor to strict reference equality with the
          pre-init browser originals.
        </p>
      </>
    ),
  },
];
