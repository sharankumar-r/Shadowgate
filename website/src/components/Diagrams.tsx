export function PipelineDiagram() {
  return (
    <div className="diagram-card" tabIndex={0}>
      <svg
        viewBox="0 0 860 290"
        width="100%"
        role="img"
        aria-label="ShadowGate in-browser egress containment pipeline"
        style={{ minWidth: 680, display: 'block' }}
      >
        <defs>
          <marker id="sg-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#48C8E8" />
          </marker>
          <marker id="sg-arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#8B7CFF" />
          </marker>
        </defs>

        {/* Browser Boundary */}
        <rect x="8" y="8" width="664" height="274" rx="10" fill="#101522" stroke="#252D40" strokeWidth="1.5" />
        <text x="24" y="30" fill="#7D88A1" fontSize="11" fontFamily="ui-monospace, monospace" fontWeight="600">
          BROWSER TAB RUNTIME (IN-MEMORY ONLY · ZERO PERSISTENT SECRET STORAGE)
        </text>

        {/* Top row: Input -> Taint -> Automaton */}
        <rect x="24" y="48" width="172" height="68" rx="7" fill="#161D2C" stroke="#34405A" />
        <text x="36" y="72" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Sensitive DOM Inputs</text>
        <text x="36" y="90" fill="#929DB2" fontSize="11">type, autocomplete, selectors</text>
        <text x="36" y="105" fill="#48C8E8" fontSize="10.5" fontFamily="ui-monospace, monospace">150ms debounce / blur flush</text>

        <line x1="196" y1="82" x2="230" y2="82" stroke="#8B7CFF" strokeWidth="1.6" markerEnd="url(#sg-arrow-violet)" />

        <rect x="234" y="48" width="194" height="68" rx="7" fill="#161D2C" stroke="#8B7CFF" strokeOpacity="0.6" />
        <text x="246" y="72" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Value-Taint &amp; Encoders</text>
        <text x="246" y="90" fill="#929DB2" fontSize="11">raw, urlenc, base64, e164</text>
        <text x="246" y="105" fill="#B3AAFF" fontSize="10.5" fontFamily="ui-monospace, monospace">SHA-256 + volatile HMAC key</text>

        <line x1="428" y1="82" x2="462" y2="82" stroke="#8B7CFF" strokeWidth="1.6" markerEnd="url(#sg-arrow-violet)" />

        <rect x="466" y="48" width="188" height="68" rx="7" fill="#161D2C" stroke="#8B7CFF" strokeOpacity="0.6" />
        <text x="478" y="72" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Aho-Corasick Automaton</text>
        <text x="478" y="90" fill="#929DB2" fontSize="11">Single-pass O(n) pattern trie</text>
        <text x="478" y="105" fill="#B3AAFF" fontSize="10.5" fontFamily="ui-monospace, monospace">TTL + LRU maxFingerprints</text>

        {/* Bottom row: Channels -> Normaliser -> Scanner -> Policy */}
        <rect x="24" y="156" width="172" height="74" rx="7" fill="#161D2C" stroke="#34405A" />
        <text x="36" y="180" fill="#EDF1FA" fontSize="12.5" fontWeight="600">6 Egress Channels</text>
        <text x="36" y="198" fill="#929DB2" fontSize="11">fetch, XHR, sendBeacon,</text>
        <text x="36" y="213" fill="#929DB2" fontSize="11">Image.src, WebSocket, form</text>

        <line x1="196" y1="193" x2="230" y2="193" stroke="#48C8E8" strokeWidth="1.6" markerEnd="url(#sg-arrow)" />

        <rect x="234" y="156" width="194" height="74" rx="7" fill="#161D2C" stroke="#48C8E8" strokeOpacity="0.55" />
        <text x="246" y="180" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Normaliser &amp; Recognisers</text>
        <text x="246" y="198" fill="#929DB2" fontSize="11">JSON, Query, FormData, Text</text>
        <text x="246" y="213" fill="#48C8E8" fontSize="10.5" fontFamily="ui-monospace, monospace">Verhoeff · Luhn · Mod-36 · PAN</text>

        {/* Link from Automaton down to Scanner */}
        <path d="M 560 116 L 560 136 L 331 136 L 331 152" fill="none" stroke="#8B7CFF" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#sg-arrow-violet)" />

        <line x1="428" y1="193" x2="462" y2="193" stroke="#48C8E8" strokeWidth="1.6" markerEnd="url(#sg-arrow)" />

        <rect x="466" y="156" width="188" height="74" rx="7" fill="#161D2C" stroke="#35C98B" strokeOpacity="0.6" />
        <text x="478" y="180" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Deterministic Policy</text>
        <text x="478" y="198" fill="#929DB2" fontSize="11">allow, redact, generalise,</text>
        <text x="478" y="213" fill="#35C98B" fontSize="10.5" fontFamily="ui-monospace, monospace">drop, block, log_only</text>

        <text x="24" y="264" fill="#7D88A1" fontSize="11" fontFamily="ui-monospace, monospace">
          EgressEventSchema (.strict()) excludes all raw secrets by construction
        </text>

        {/* External side */}
        <line x1="654" y1="176" x2="704" y2="108" stroke="#35C98B" strokeWidth="1.6" markerEnd="url(#sg-arrow)" />
        <line x1="654" y1="208" x2="704" y2="218" stroke="#8B7CFF" strokeWidth="1.6" markerEnd="url(#sg-arrow-violet)" />

        <rect x="708" y="64" width="142" height="76" rx="7" fill="#101522" stroke="#35C98B" strokeOpacity="0.55" />
        <text x="720" y="90" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Network Stack</text>
        <text x="720" y="108" fill="#929DB2" fontSize="11">Cleaned payload or</text>
        <text x="720" y="123" fill="#35C98B" fontSize="11">blocked (204 / abort)</text>

        <rect x="708" y="176" width="142" height="84" rx="7" fill="#101522" stroke="#8B7CFF" strokeOpacity="0.55" />
        <text x="720" y="200" fill="#EDF1FA" fontSize="12.5" fontWeight="600">Zero-Secret UI</text>
        <text x="720" y="218" fill="#929DB2" fontSize="11">Audit Ledger, Panel,</text>
        <text x="720" y="233" fill="#929DB2" fontSize="11">Privacy Receipt &amp;</text>
        <text x="720" y="248" fill="#B3AAFF" fontSize="11">Ops Console</text>
      </svg>
      <div className="diagram-caption">
        ShadowGate pre-computes SHA-256 and encoded variants during DOM input observation so network interception executes synchronously in a single pass.
      </div>
    </div>
  );
}

export function PolicyFlowDiagram() {
  return (
    <div className="diagram-card" tabIndex={0}>
      <svg
        viewBox="0 0 820 190"
        width="100%"
        role="img"
        aria-label="ShadowGate deterministic policy decision order"
        style={{ minWidth: 640, display: 'block' }}
      >
        <defs>
          <marker id="pf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#7D88A1" />
          </marker>
        </defs>
        {[
          { x: 10, title: '1. Mode Check', sub: 'monitor -> log_only', sub2: '(unchanged bytes)', color: '#E8B65C' },
          { x: 172, title: '2. First-Party', sub: 'firstPartyOrigins +', sub2: 'fallback -> allow', color: '#48C8E8' },
          { x: 334, title: '3. Inspectability', sub: 'binary / opaque ->', sub2: 'onUninspectable', color: '#F06C78' },
          { x: 496, title: '4. Confidence', sub: 'score < minConfidence', sub2: '-> lowConfidenceAction', color: '#8B7CFF' },
          { x: 658, title: '5. Rule Action', sub: 'perType[type] ??', sub2: 'rule.defaultAction', color: '#35C98B' },
        ].map((box, idx) => (
          <g key={box.title}>
            <rect x={box.x} y="34" width="146" height="106" rx="7" fill="#161D2C" stroke={box.color} strokeOpacity="0.65" />
            <text x={box.x + 12} y="62" fill="#EDF1FA" fontSize="12.5" fontWeight="600">{box.title}</text>
            <text x={box.x + 12} y="88" fill="#929DB2" fontSize="11">{box.sub}</text>
            <text x={box.x + 12} y="106" fill={box.color} fontSize="11" fontFamily="ui-monospace, monospace">{box.sub2}</text>
            {idx < 4 && (
              <line x1={box.x + 146} y1="87" x2={box.x + 168} y2="87" stroke="#7D88A1" strokeWidth="1.5" markerEnd="url(#pf-arrow)" />
            )}
          </g>
        ))}
        <text x="10" y="168" fill="#7D88A1" fontSize="11" fontFamily="ui-monospace, monospace">
          On unexpected inspection exception: governed by rule.onError ?? config.onError (&apos;fail-closed&apos; | &apos;fail-open&apos;).
        </text>
      </svg>
      <div className="diagram-caption">
        Policy rules evaluate top-to-bottom (first match wins), backed by a required catch-all rule (*).
      </div>
    </div>
  );
}
