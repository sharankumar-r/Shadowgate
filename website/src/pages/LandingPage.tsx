import { CodeBlock } from '../components/CodeBlock.js';
import { PipelineDiagram } from '../components/Diagrams.js';
import { Icon } from '../components/Icons.js';

export function LandingPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <section className="landing-hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Icon name="shield" size={14} />
              <span>@shadowgate/sdk &middot; Browser Egress Containment</span>
            </div>
            <h1 className="hero-title">Stop third-party scripts from leaking user data before bytes leave the browser.</h1>
            <p className="hero-lead">
              ShadowGate loads first in the page runtime, tracks sensitive DOM inputs via ephemeral in-memory tainting, detects
              checksum-validated identifiers, and enforces per-destination policies across six browser egress channels—with zero backend
              dependencies and zero raw secret logging.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#/docs/quickstart" onClick={go('docs/quickstart')}>
                Get Started
                <Icon name="arrowRight" size={15} />
              </a>
              <a className="btn" href="#/docs/introduction" onClick={go('docs/introduction')}>
                Read Documentation
              </a>
              <a className="btn" href="#/docs/local-demo" onClick={go('docs/local-demo')}>
                Run CareNow Demo
              </a>
            </div>
            <div className="hero-facts">
              <div>
                <div className="fact-val">6 Channels</div>
                <div className="fact-lbl">fetch, XHR, sendBeacon, Image, WebSocket, form</div>
              </div>
              <div>
                <div className="fact-val">46 / 46 Recall</div>
                <div className="fact-lbl">shadowbench.v1 in-scope matrix (0 / 120 FPR)</div>
              </div>
              <div>
                <div className="fact-val">~35 KB gzip</div>
                <div className="fact-lbl">Standalone shadowgate.iife.js bundle</div>
              </div>
            </div>
          </div>

          <div>
            <CodeBlock
              lang="html"
              title="3-line drop-in integration (load first in <head>)"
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
            <CodeBlock
              lang="bash"
              title="Run CareNow demo (:3000), Console (:3001) & Collector (:4400)"
              code={`pnpm install
pnpm dev`}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">The Problem</div>
            <h2>Third-party scripts share your origin&apos;s DOM and network stack</h2>
            <p>
              Analytics tags, session replay recorders, error trackers, and conversion pixels routinely collect form values or hash
              personal identifiers client-side before sending requests—often without engineering visibility.
            </p>
          </div>
          <div className="cards-3">
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="code" size={15} /></span>
                Silent DOM Harvesting
              </h3>
              <p>
                Session replay and error trackers serialize form fields, symptoms, and credentials into outbound JSON envelopes unless
                explicitly masked and verified at egress.
              </p>
            </div>
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="lock" size={15} /></span>
                Client-Side SHA-256 Pixels
              </h3>
              <p>
                Ad pixels normalise and hash emails and phone numbers with SHA-256 (<code>GET /tr?em=&lt;hash&gt;</code>), bypassing
                regex filters while transmitting regulated personal data.
              </p>
            </div>
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="layers" size={15} /></span>
                Coarse Blocklists Break Analytics
              </h3>
              <p>
                Blocking entire domains drops benign product telemetry; ShadowGate redacts, generalises, or drops only sensitive fields
                while keeping clean <code>page_view</code> events intact.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">Architecture</div>
            <h2>Ahead-of-time tainting paired with synchronous egress enforcement</h2>
            <p>
              Cryptographic digests are computed asynchronously during input observation and indexed in an in-memory Aho-Corasick
              automaton so network wrappers decide in a single synchronous pass.
            </p>
          </div>
          <PipelineDiagram />
          <div className="cards-3" style={{ marginTop: 16 }}>
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="activity" size={15} /></span>
                Six Wrapped Channels
              </h3>
              <p>
                Proxies <code>fetch</code>, <code>XHR</code>, <code>sendBeacon</code> (including async Blob keepalive re-send),{' '}
                <code>Image.src</code>, <code>WebSocket.send</code>, and DOM forms, restoring native prototypes on <code>destroy()</code>.
              </p>
            </div>
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="shield" size={15} /></span>
                Checksum &amp; Pattern Detection
              </h3>
              <p>
                Validates Aadhaar (Verhoeff), Cards (Luhn), GSTIN (Mod-36), PAN, IFSC, UPI vs. Email, Indian mobile numbers, DOB, and
                contextual keys with 100% precision on <code>detector.v1</code>.
              </p>
            </div>
            <div className="panel">
              <h3>
                <span className="panel-icon"><Icon name="terminal" size={15} /></span>
                Zero-Secret Telemetry
              </h3>
              <p>
                Strict Zod schemas make raw secret storage structurally impossible across the audit ledger, in-page Egress Panel,
                plain-language Privacy Receipt, and Operations Console.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">Verification &amp; Demo</div>
            <h2>Verified locally with CareNow, Mock Collector, and ShadowBench</h2>
            <p>
              CareNow runs a 5-step telehealth booking workflow against four local trackers so every leak and redaction is proven
              directly from delivered collector bytes.
            </p>
          </div>
          <div className="doc-table-wrap" tabIndex={0}>
            <table className="doc-table">
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th>Leakage Rate</th>
                  <th>Recall (Prevented)</th>
                  <th>False-Positive Rate</th>
                  <th>Analytics Preserved</th>
                  <th>Latency (p50 / p95)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>no-protection</strong></td>
                  <td>100.00% (46 / 46)</td>
                  <td>0.00% (0 / 46)</td>
                  <td>0.00% (0 / 120)</td>
                  <td>100.00% (120 / 120)</td>
                  <td>1.5 ms / 1.8 ms</td>
                </tr>
                <tr>
                  <td><strong>domain-blocklist</strong></td>
                  <td>89.13% (41 / 46)</td>
                  <td>10.87% (5 / 46)</td>
                  <td>0.00% (0 / 120)</td>
                  <td>100.00% (120 / 120)</td>
                  <td>1.4 ms / 1.7 ms</td>
                </tr>
                <tr>
                  <td><strong>raw-regex</strong></td>
                  <td>65.22% (30 / 46)</td>
                  <td>34.78% (16 / 46)</td>
                  <td>19.17% (23 / 120)</td>
                  <td>80.83% (97 / 120)</td>
                  <td>1.3 ms / 1.6 ms</td>
                </tr>
                <tr>
                  <td><strong>shadowgate</strong></td>
                  <td>0.00% (0 / 46)</td>
                  <td>100.00% (46 / 46)</td>
                  <td>0.00% (0 / 120)</td>
                  <td>100.00% (120 / 120)</td>
                  <td>1.6 ms / 2 ms</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="callout callout-warning">
            <Icon name="alert" size={18} />
            <div>
              <strong>Honest Scope &amp; Threat Boundaries:</strong> Prototype status—not production-ready. ShadowBench measures the
              46-case <code>shadowbench.v1</code> matrix in Chromium. ShadowGate does not defeat scripts loaded before{' '}
              <code>ShadowGate.init()</code>, malicious site owners, unknown salted/keyed hashes, WebRTC, SSE, Service Worker fetches,
              cross-origin iframes, or server-side redirects.{' '}
              <a href="#/docs/threat-model" onClick={go('docs/threat-model')}>
                Read the full Threat Model &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
