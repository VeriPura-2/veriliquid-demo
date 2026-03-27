import { useState, useEffect, useRef } from "react";

// ── Brand tokens ──
const C = {
  navy: "#0F2444", navyMid: "#1F3864", blue: "#2E5FA3", blueLt: "#4A80C4",
  sky: "#D6E4F0", pale: "#EBF3FA", cream: "#F8F9FB", gold: "#D4A847",
  red: "#C8504A", ink: "#1A2332", muted: "#5A6878", border: "#CBD8E8",
  white: "#FFFFFF",
};

// ── Sample data ──
const RECEIVABLES = [
  { id: "VL-2026-0847", importer: "Carrefour Nederland BV", exporter: "JBS S.A.", corridor: "Brazil → Netherlands", product: "Frozen Beef Cuts", value: 52000, currency: "EUR", daysRemaining: 73, status: "funded", veriScore: 87, pd: 0.023, lgd: 0.12, compliance: 96, credit: 82, regulatory: 91, tradeFlow: 84, attestation: "0x8f3a...c2d1", sector: "Food" },
  { id: "VL-2026-0848", importer: "Boots UK Ltd", exporter: "Sun Pharma Industries", corridor: "India → United Kingdom", product: "Generic Omeprazole 20mg", value: 340000, currency: "EUR", daysRemaining: 89, status: "scoring", veriScore: 74, pd: 0.041, lgd: 0.18, compliance: 88, credit: 71, regulatory: 78, tradeFlow: 62, attestation: null, sector: "Pharma" },
  { id: "VL-2026-0849", importer: "dm-drogerie markt GmbH", exporter: "Amorepacific Corp", corridor: "South Korea → Germany", product: "Skincare Serums (12 SKUs)", value: 87000, currency: "EUR", daysRemaining: 61, status: "funded", veriScore: 91, pd: 0.015, lgd: 0.09, compliance: 98, credit: 88, regulatory: 94, tradeFlow: 86, attestation: "0x2b7e...9af4", sector: "Cosmetics" },
  { id: "VL-2026-0850", importer: "Holland & Barrett Int'l", exporter: "Nutraceutix Brasil Ltda", corridor: "Brazil → United Kingdom", product: "Vitamin D3 5000IU Capsules", value: 28000, currency: "EUR", daysRemaining: 95, status: "pending", veriScore: null, pd: null, lgd: null, compliance: null, credit: 68, regulatory: null, tradeFlow: 72, attestation: null, sector: "Supplements" },
  { id: "VL-2026-0851", importer: "Tchibo GmbH", exporter: "Cooxupé Cooperativa", corridor: "Brazil → Germany", product: "Arabica Green Coffee (FCL)", value: 485000, currency: "EUR", daysRemaining: 42, status: "funded", veriScore: 93, pd: 0.011, lgd: 0.07, compliance: 99, credit: 90, regulatory: 95, tradeFlow: 91, attestation: "0x5c1d...e8b2", sector: "Food" },
  { id: "VL-2026-0852", importer: "Walgreens Boots Alliance", exporter: "Cipla Ltd", corridor: "India → USA", product: "Metformin HCl 500mg Tablets", value: 1200000, currency: "USD", daysRemaining: 78, status: "funded", veriScore: 82, pd: 0.029, lgd: 0.14, compliance: 92, credit: 79, regulatory: 83, tradeFlow: 76, attestation: "0x9e4f...b3a7", sector: "Pharma" },
];

const CURATORS = [
  { name: "Steakhouse Financial", aum: "€2.4B", vaults: 12, veriScoreVaults: 2, status: "active" },
  { name: "RE7 Labs", aum: "€890M", vaults: 8, veriScoreVaults: 1, status: "active" },
  { name: "Gauntlet", aum: "€1.7B", vaults: 15, veriScoreVaults: 0, status: "prospecting" },
  { name: "MEV Capital", aum: "€540M", vaults: 6, veriScoreVaults: 0, status: "prospecting" },
];

const FLYWHEEL_STEPS = [
  { label: "More VeriPura\nverifications", detail: "AI-powered compliance checks across food, pharma, cosmetics, supplements" },
  { label: "Better VeriScore\naccuracy", detail: "Proprietary regulatory + compliance data improves PD/LGD predictions" },
  { label: "More curator\nadoption", detail: "Steakhouse, RE7, Gauntlet consume VeriScore for capital allocation" },
  { label: "More receivables\nfunded", detail: "Trade receivables become investable assets on Morpho markets" },
  { label: "More importers\nwant VeriPura", detail: "Compliance becomes credit — importers gain access to cheaper financing" },
  { label: "More data\ngenerated", detail: "Every attestation, rejection, and outcome compounds the dataset" },
];

// ── Components ──

function ScoreRing({ score, size = 120, label, color }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const [animatedScore, setAnimatedScore] = useState(0);
  
  useEffect(() => {
    if (score == null) return;
    let start = 0;
    const step = () => {
      start += 1.5;
      if (start >= score) { setAnimatedScore(score); return; }
      setAnimatedScore(Math.round(start));
      requestAnimationFrame(step);
    };
    const t = setTimeout(step, 300);
    return () => clearTimeout(t);
  }, [score]);

  const offset = circumference - (animatedScore / 100) * circumference;
  const c = color || (score >= 85 ? "#22c55e" : score >= 70 ? C.gold : C.red);

  return (
    <div style={{ textAlign: "center" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={C.navy} strokeWidth="6" opacity="0.3" />
        {score != null && <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={c} strokeWidth="6"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.05s linear" }} />}
      </svg>
      <div style={{ marginTop: -size/2 - 18, fontSize: score != null ? 28 : 16, fontWeight: 700, color: score != null ? C.white : C.muted, fontFamily: "Georgia, serif" }}>
        {score != null ? animatedScore : "—"}
      </div>
      <div style={{ marginTop: size/2 - 22, fontSize: 11, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

function DataLayer({ n, title, value, tag, delay }) {
  const fills = { 1: C.navy, 2: C.navyMid, 3: C.blue, 4: C.blueLt };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", opacity: 0, animation: `fadeSlideIn 0.5s ease ${delay}s forwards` }}>
      <div style={{ width: 36, height: 36, borderRadius: 6, background: fills[n], display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontFamily: "Georgia", fontWeight: 700, fontSize: 16, flexShrink: 0 }}>{n}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.white }}>{title}</div>
        <div style={{ fontSize: 11, color: C.muted }}>{value != null ? `Score: ${value}/100` : "Awaiting data..."}</div>
      </div>
      <div style={{ fontSize: 9, letterSpacing: 1.5, padding: "3px 8px", borderRadius: 3, fontWeight: 600,
        background: tag === "PROPRIETARY" ? C.gold : C.sky,
        color: tag === "PROPRIETARY" ? C.navy : C.blue }}>{tag}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = { funded: { bg: "#22c55e20", color: "#22c55e", label: "FUNDED" }, scoring: { bg: `${C.gold}30`, color: C.gold, label: "SCORING" }, pending: { bg: `${C.muted}30`, color: C.muted, label: "PENDING" } };
  const s = map[status] || map.pending;
  return <span style={{ fontSize: 10, letterSpacing: 1.5, padding: "3px 10px", borderRadius: 3, fontWeight: 700, background: s.bg, color: s.color }}>{s.label}</span>;
}

function SectorBadge({ sector }) {
  const colors = { Food: C.gold, Pharma: "#8b5cf6", Cosmetics: "#ec4899", Supplements: "#06b6d4" };
  return <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 3, border: `1px solid ${colors[sector] || C.muted}`, color: colors[sector] || C.muted }}>{sector}</span>;
}

// ── Nav ──
function Nav({ active, setActive }) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "pipeline", label: "Receivable Pipeline" },
    { id: "score", label: "VeriScore Explorer" },
    { id: "curators", label: "Curator Dashboard" },
    { id: "flywheel", label: "Flywheel" },
  ];
  return (
    <nav style={{ background: C.navy, borderBottom: `2px solid ${C.gold}`, padding: "0 32px", display: "flex", alignItems: "center", gap: 0, position: "sticky", top: 0, zIndex: 100 }}>
      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, color: C.white, marginRight: 40, padding: "14px 0" }}>
        Veri<span style={{ color: C.gold }}>Liquid</span>
      </div>
      {tabs.map(t => (
        <button key={t.id} onClick={() => setActive(t.id)}
          style={{ background: "none", border: "none", borderBottom: active === t.id ? `2px solid ${C.gold}` : "2px solid transparent",
            color: active === t.id ? C.white : C.muted, fontSize: 13, padding: "16px 18px", cursor: "pointer",
            fontFamily: "inherit", fontWeight: active === t.id ? 600 : 400, transition: "all 0.2s", marginBottom: -2 }}>
          {t.label}
        </button>
      ))}
    </nav>
  );
}

// ── Overview ──
function Overview({ setActive, setSelected }) {
  const stats = [
    { val: "€2.2M", label: "Receivables Scored\nThis Month", sub: "38 receivables" },
    { val: "€18.4M", label: "Total Funded\nVolume (YTD)", sub: "across 4 sectors" },
    { val: "87.3", label: "Avg VeriScore", sub: "weighted by value" },
    { val: "2.1%", label: "Predicted Default\nRate (PD)", sub: "vs 4.8% unscored" },
  ];
  return (
    <div style={{ padding: "40px 32px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, fontWeight: 600, marginBottom: 6 }}>PLATFORM OVERVIEW</div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 36, color: C.white, margin: 0, fontWeight: 700 }}>The Compliance Oracle</h1>
        <p style={{ color: C.muted, fontSize: 15, marginTop: 8, maxWidth: 700, lineHeight: 1.6 }}>
          VeriLiquid converts compliance validation into machine-readable credit risk, making trade receivables acceptable for capital allocation.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 40 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: C.navyMid, borderRadius: 8, padding: "24px 20px", border: `1px solid ${C.blue}22` }}>
            <div style={{ fontFamily: "Georgia, serif", fontSize: 32, fontWeight: 700, color: C.gold }}>{s.val}</div>
            <div style={{ fontSize: 13, color: C.white, marginTop: 6, whiteSpace: "pre-line", lineHeight: 1.4 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22` }}>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 12 }}>RECENT RECEIVABLES</div>
          {RECEIVABLES.slice(0, 4).map(r => (
            <div key={r.id} onClick={() => { setSelected(r); setActive("score"); }}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.navy}`, cursor: "pointer" }}>
              <div>
                <div style={{ fontSize: 13, color: C.white, fontWeight: 600 }}>{r.id} <SectorBadge sector={r.sector} /></div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{r.corridor} — {r.product}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, color: C.gold, fontWeight: 700 }}>€{(r.value/1000).toFixed(0)}K</div>
                <StatusBadge status={r.status} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22` }}>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 12 }}>CURATOR NETWORK</div>
          {CURATORS.map(c => (
            <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.navy}` }}>
              <div>
                <div style={{ fontSize: 13, color: C.white, fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: C.muted }}>AUM: {c.aum} · {c.vaults} vaults</div>
              </div>
              <div style={{ fontSize: 10, letterSpacing: 1.5, padding: "3px 10px", borderRadius: 3, fontWeight: 700,
                background: c.status === "active" ? "#22c55e20" : `${C.gold}30`,
                color: c.status === "active" ? "#22c55e" : C.gold }}>
                {c.status === "active" ? "ACTIVE" : "PROSPECT"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Pipeline ──
function Pipeline({ setActive, setSelected }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? RECEIVABLES : RECEIVABLES.filter(r => r.status === filter);
  return (
    <div style={{ padding: "40px 32px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, fontWeight: 600, marginBottom: 6 }}>RECEIVABLE PIPELINE</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.white, margin: "0 0 20px" }}>Active Receivables</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["all", "funded", "scoring", "pending"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ background: filter === f ? C.gold : C.navyMid, color: filter === f ? C.navy : C.muted,
              border: "none", borderRadius: 4, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer",
              textTransform: "uppercase", letterSpacing: 1 }}>
            {f}
          </button>
        ))}
      </div>

      <div style={{ background: C.navyMid, borderRadius: 8, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "140px 1fr 1fr 100px 90px 80px 80px", padding: "12px 20px", borderBottom: `1px solid ${C.navy}`, fontSize: 10, color: C.muted, letterSpacing: 1.5, textTransform: "uppercase" }}>
          <div>ID</div><div>Corridor</div><div>Product</div><div>Value</div><div>Sector</div><div>VeriScore</div><div>Status</div>
        </div>
        {filtered.map(r => (
          <div key={r.id} onClick={() => { setSelected(r); setActive("score"); }}
            style={{ display: "grid", gridTemplateColumns: "140px 1fr 1fr 100px 90px 80px 80px", padding: "14px 20px",
              borderBottom: `1px solid ${C.navy}88`, cursor: "pointer", transition: "background 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.background = C.navy}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <div style={{ fontSize: 13, color: C.blueLt, fontWeight: 600, fontFamily: "monospace" }}>{r.id}</div>
            <div style={{ fontSize: 12, color: C.white }}>{r.corridor}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{r.product}</div>
            <div style={{ fontSize: 13, color: C.gold, fontWeight: 700 }}>{r.currency === "USD" ? "$" : "€"}{(r.value/1000).toFixed(0)}K</div>
            <div><SectorBadge sector={r.sector} /></div>
            <div style={{ fontSize: 16, fontWeight: 700, color: r.veriScore ? (r.veriScore >= 85 ? "#22c55e" : r.veriScore >= 70 ? C.gold : C.red) : C.muted }}>
              {r.veriScore || "—"}
            </div>
            <div><StatusBadge status={r.status} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── VeriScore Explorer ──
function ScoreExplorer({ receivable }) {
  const r = receivable || RECEIVABLES[0];
  return (
    <div style={{ padding: "40px 32px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, fontWeight: 600, marginBottom: 6 }}>VERISCORE EXPLORER</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.white, margin: "0 0 24px" }}>
        {r.id} <SectorBadge sector={r.sector} /> <StatusBadge status={r.status} />
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24 }}>
        {/* Left: Score Ring + PD/LGD */}
        <div style={{ background: C.navyMid, borderRadius: 8, padding: 32, textAlign: "center", border: `1px solid ${C.blue}22` }}>
          <ScoreRing score={r.veriScore} size={160} label="VeriScore" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 28 }}>
            <div>
              <div style={{ fontSize: 24, fontFamily: "Georgia", fontWeight: 700, color: r.pd != null ? C.white : C.muted }}>{r.pd != null ? `${(r.pd*100).toFixed(1)}%` : "—"}</div>
              <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.5, marginTop: 4 }}>PROB. DEFAULT</div>
            </div>
            <div>
              <div style={{ fontSize: 24, fontFamily: "Georgia", fontWeight: 700, color: r.lgd != null ? C.white : C.muted }}>{r.lgd != null ? `${(r.lgd*100).toFixed(0)}%` : "—"}</div>
              <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.5, marginTop: 4 }}>LOSS GIVEN DEF.</div>
            </div>
          </div>
          <div style={{ marginTop: 24, padding: "12px 16px", background: C.navy, borderRadius: 6, textAlign: "left" }}>
            <div style={{ fontSize: 10, color: C.gold, letterSpacing: 1.5, marginBottom: 6 }}>RECEIVABLE DETAILS</div>
            {[["Importer", r.importer], ["Exporter", r.exporter], ["Corridor", r.corridor], ["Product", r.product],
              ["Value", `${r.currency === "USD" ? "$" : "€"}${r.value.toLocaleString()}`], ["Days Remaining", r.daysRemaining],
              ["Attestation", r.attestation || "Pending"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 11 }}>
                <span style={{ color: C.muted }}>{k}</span>
                <span style={{ color: C.white, fontFamily: k === "Attestation" ? "monospace" : "inherit", fontSize: k === "Attestation" ? 10 : 11 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Four data layers */}
        <div>
          <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22`, marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 16 }}>FOUR DATA LAYERS</div>
            <DataLayer n={1} title="Compliance Attestation" value={r.compliance} tag="PROPRIETARY" delay={0.1} />
            <DataLayer n={2} title="Regulatory Risk Data" value={r.regulatory} tag="PROPRIETARY" delay={0.3} />
            <DataLayer n={3} title="Commercial Credit Data" value={r.credit} tag="THIRD-PARTY" delay={0.5} />
            <DataLayer n={4} title="Trade Flow History" value={r.tradeFlow} tag="THIRD-PARTY" delay={0.7} />
          </div>

          {/* Score breakdown bars */}
          <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22` }}>
            <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 16 }}>SCORE BREAKDOWN</div>
            {[{ label: "Compliance", val: r.compliance, weight: "35%", color: C.navy },
              { label: "Regulatory Risk", val: r.regulatory, weight: "25%", color: C.navyMid },
              { label: "Commercial Credit", val: r.credit, weight: "25%", color: C.blue },
              { label: "Trade Flow", val: r.tradeFlow, weight: "15%", color: C.blueLt }].map(b => (
              <div key={b.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: C.white }}>{b.label}</span>
                  <span style={{ color: C.muted }}>Weight: {b.weight} · Score: {b.val != null ? b.val : "—"}</span>
                </div>
                <div style={{ height: 8, background: C.navy, borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: b.val != null ? `${b.val}%` : "0%", background: b.val >= 85 ? "#22c55e" : b.val >= 70 ? C.gold : b.val != null ? C.red : C.muted,
                    borderRadius: 4, transition: "width 1s ease" }} />
                </div>
              </div>
            ))}
          </div>

          {/* Curator recommendation */}
          {r.veriScore && (
            <div style={{ background: `${C.gold}15`, border: `1px solid ${C.gold}40`, borderRadius: 8, padding: 20, marginTop: 20 }}>
              <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 8 }}>CURATOR RECOMMENDATION</div>
              <div style={{ fontSize: 13, color: C.white, lineHeight: 1.6 }}>
                {r.veriScore >= 85
                  ? `This receivable qualifies for Tier 1 allocation. Recommended LTV: ${Math.round(75 + (r.veriScore - 85) * 0.5)}%. Suggested rate: ${(3 + (100 - r.veriScore) * 0.15).toFixed(1)}% fixed (105-day term).`
                  : r.veriScore >= 70
                  ? `This receivable qualifies for Tier 2 allocation. Recommended LTV: ${Math.round(65 + (r.veriScore - 70) * 0.5)}%. Elevated regulatory risk in this corridor warrants monitoring.`
                  : `Below threshold for standard allocation. Manual review recommended. Key risk factor: ${r.regulatory < 75 ? "regulatory corridor risk" : "commercial credit weakness"}.`}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Curator Dashboard ──
function CuratorDash() {
  const funded = RECEIVABLES.filter(r => r.status === "funded");
  const totalVal = funded.reduce((s, r) => s + r.value, 0);
  const avgScore = funded.reduce((s, r) => s + r.veriScore, 0) / funded.length;
  const avgPd = funded.reduce((s, r) => s + r.pd, 0) / funded.length;

  return (
    <div style={{ padding: "40px 32px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, fontWeight: 600, marginBottom: 6 }}>CURATOR VIEW</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.white, margin: "0 0 8px" }}>VeriLiquid Trade Receivable Vault</h2>
      <p style={{ color: C.muted, fontSize: 13, margin: "0 0 28px" }}>Curated by Steakhouse Financial · Powered by VeriScore</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Vault AUM", val: `€${(totalVal/1000).toFixed(0)}K`, sub: `${funded.length} active receivables` },
          { label: "Avg VeriScore", val: avgScore.toFixed(1), sub: "weighted composite" },
          { label: "Portfolio PD", val: `${(avgPd*100).toFixed(2)}%`, sub: "probability of default" },
          { label: "Projected Yield", val: "7.2%", sub: "net of defaults" },
        ].map((s, i) => (
          <div key={i} style={{ background: C.navyMid, borderRadius: 8, padding: "20px 16px", border: `1px solid ${C.blue}22` }}>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.5, textTransform: "uppercase" }}>{s.label}</div>
            <div style={{ fontFamily: "Georgia", fontSize: 28, fontWeight: 700, color: C.gold, marginTop: 4 }}>{s.val}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Sector allocation */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 32 }}>
        <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22` }}>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 16 }}>SECTOR ALLOCATION</div>
          {["Food", "Pharma", "Cosmetics", "Supplements"].map(sec => {
            const secRecs = funded.filter(r => r.sector === sec);
            const secVal = secRecs.reduce((s, r) => s + r.value, 0);
            const pct = totalVal > 0 ? (secVal / totalVal * 100) : 0;
            const colors = { Food: C.gold, Pharma: "#8b5cf6", Cosmetics: "#ec4899", Supplements: "#06b6d4" };
            return (
              <div key={sec} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: C.white }}>{sec}</span>
                  <span style={{ color: C.muted }}>€{(secVal/1000).toFixed(0)}K ({pct.toFixed(0)}%)</span>
                </div>
                <div style={{ height: 6, background: C.navy, borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: colors[sec], borderRadius: 3, transition: "width 1s ease" }} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ background: C.navyMid, borderRadius: 8, padding: 24, border: `1px solid ${C.blue}22` }}>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 16 }}>RISK DISTRIBUTION</div>
          {funded.map(r => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.navy}88` }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: r.veriScore >= 85 ? "#22c55e20" : `${C.gold}30`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700,
                color: r.veriScore >= 85 ? "#22c55e" : C.gold }}>{r.veriScore}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: C.white }}>{r.corridor}</div>
                <div style={{ fontSize: 10, color: C.muted }}>{r.product}</div>
              </div>
              <div style={{ fontSize: 12, color: C.muted }}>PD: {(r.pd*100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: `${C.gold}10`, border: `1px solid ${C.gold}30`, borderRadius: 8, padding: 20 }}>
        <div style={{ fontSize: 13, color: C.white, lineHeight: 1.6 }}>
          <strong style={{ color: C.gold }}>For Curators:</strong> VeriScore provides the risk signal you need to underwrite trade receivables — an asset class previously inaccessible to DeFi capital. Each score is a composite of proprietary compliance data (which no credit bureau has) and standard commercial credit feeds, delivered as a machine-readable PD/LGD output you can plug directly into your allocation models.
        </div>
      </div>
    </div>
  );
}

// ── Flywheel ──
function Flywheel() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setActiveStep(s => (s + 1) % 6), 3000);
    return () => clearInterval(iv);
  }, []);

  const positions = [
    { x: 50, y: 8 }, { x: 82, y: 28 }, { x: 82, y: 62 },
    { x: 50, y: 82 }, { x: 18, y: 62 }, { x: 18, y: 28 },
  ];

  return (
    <div style={{ padding: "40px 32px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, fontWeight: 600, marginBottom: 6 }}>COMPOUNDING ADVANTAGE</div>
      <h2 style={{ fontFamily: "Georgia, serif", fontSize: 28, color: C.white, margin: "0 0 32px" }}>The Data Flywheel</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 40, alignItems: "center" }}>
        <div style={{ position: "relative", width: "100%", paddingBottom: "100%" }}>
          {/* Center circle */}
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
            width: 100, height: 100, borderRadius: "50%", background: `${C.gold}20`, border: `2px solid ${C.gold}`,
            display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ fontSize: 11, color: C.gold, fontWeight: 700, letterSpacing: 1, textAlign: "center" }}>VERI</div>
            <div style={{ fontSize: 11, color: C.gold, fontWeight: 700, letterSpacing: 1, textAlign: "center" }}>SCORE</div>
          </div>

          {/* Steps */}
          {FLYWHEEL_STEPS.map((step, i) => {
            const p = positions[i];
            const isActive = i === activeStep;
            return (
              <div key={i} onClick={() => setActiveStep(i)}
                style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%, -50%)",
                  width: 140, padding: "14px 10px", background: isActive ? C.gold : C.navyMid, borderRadius: 8,
                  border: `1px solid ${isActive ? C.gold : C.blue}44`, cursor: "pointer",
                  transition: "all 0.4s ease", boxShadow: isActive ? `0 0 20px ${C.gold}40` : "none" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: isActive ? C.navy : C.white, textAlign: "center", whiteSpace: "pre-line", lineHeight: 1.3 }}>{step.label}</div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        <div style={{ background: C.navyMid, borderRadius: 8, padding: 32, border: `1px solid ${C.blue}22` }}>
          <div style={{ fontSize: 10, color: C.gold, letterSpacing: 2, fontWeight: 600, marginBottom: 8 }}>STEP {activeStep + 1} OF 6</div>
          <div style={{ fontFamily: "Georgia", fontSize: 22, color: C.white, marginBottom: 16, whiteSpace: "pre-line", lineHeight: 1.3 }}>
            {FLYWHEEL_STEPS[activeStep].label}
          </div>
          <div style={{ fontSize: 14, color: C.muted, lineHeight: 1.7 }}>{FLYWHEEL_STEPS[activeStep].detail}</div>

          <div style={{ marginTop: 32, padding: "16px 20px", background: C.navy, borderRadius: 6 }}>
            <div style={{ fontSize: 11, color: C.gold, fontWeight: 600, marginBottom: 6 }}>THE MOAT</div>
            <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.6 }}>
              Proprietary data layers (compliance attestations + regulatory rejection patterns) are zero marginal cost and cumulatively improving. A competitor would need to build VeriPura first — a multi-year, multi-million-euro effort with no shortcut.
            </div>
          </div>

          <div style={{ marginTop: 20, fontSize: 13, color: C.gold, fontStyle: "italic" }}>
            Neutrality is the moat. VeriLiquid scores. Curators allocate. The separation is the credibility.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── App ──
export default function App() {
  const [active, setActive] = useState("overview");
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ minHeight: "100vh", background: C.ink, fontFamily: "'DM Sans', Calibri, sans-serif", color: C.white }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 1; transform: translateX(0); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${C.ink}; }
        ::-webkit-scrollbar-thumb { background: ${C.navyMid}; border-radius: 3px; }
      `}</style>
      <Nav active={active} setActive={setActive} />
      {active === "overview" && <Overview setActive={setActive} setSelected={setSelected} />}
      {active === "pipeline" && <Pipeline setActive={setActive} setSelected={setSelected} />}
      {active === "score" && <ScoreExplorer receivable={selected} />}
      {active === "curators" && <CuratorDash />}
      {active === "flywheel" && <Flywheel />}
    </div>
  );
}
