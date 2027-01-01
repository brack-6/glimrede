import React, { useMemo, useState } from "react";

const REGIONS = [
  {
    id: "Scots",
    short: "Scots",
    x: 245,
    y: 138,
    note: "A distinct sister linguistic tradition to English (Lowland Scots, Doric, Insular) with its own literary canon and dictionaries (Jamieson, DSL).",
  },
  {
    id: "Northern England",
    short: "Northumbria & North",
    x: 274,
    y: 232,
    note: "Northumberland, Durham, and northern fell country — deeply shaped by Old Norse and Old Northumbrian.",
  },
  {
    id: "Lancashire & North-West",
    short: "Lancashire & NW",
    x: 216,
    y: 288,
    note: "Cumbria, Lancashire, and Cheshire — industrial craft, moorland weather, and sharp domestic wit.",
  },
  {
    id: "Yorkshire",
    short: "Yorkshire",
    x: 312,
    y: 286,
    note: "Dales, moors, and terraced passages (ginnels and snickets) — rich in Danelaw vocabulary.",
  },
  {
    id: "Midlands",
    short: "Midlands",
    x: 276,
    y: 354,
    note: "Derbyshire, Lincolnshire, Leicestershire, Shropshire, and the Black Country — home of nesh, mardy, jitty, and bostin.",
  },
  {
    id: "East Anglia & Essex",
    short: "East Anglia & Essex",
    x: 344,
    y: 374,
    note: "Norfolk, Suffolk, and Essex — documented by Robert Forby (1830), Edward Moor (1823), and Richard Charnock (1880): loke, mawther, dodman, horkey, bor.",
  },
  {
    id: "Wales & Marches",
    short: "Wales & Marches",
    x: 204,
    y: 378,
    note: "Borderlands and Welsh English, blending English with Welsh domestic intimacy (cwtch) and valley cadence.",
  },
  {
    id: "Ireland (Hiberno-English)",
    short: "Ireland",
    x: 118,
    y: 318,
    note: "Hiberno-English — preserving Early Modern English forms alongside Irish Gaelic syntax and warmth.",
  },
  {
    id: "London & South-East",
    short: "London & South-East",
    x: 314,
    y: 432,
    note: "Georgian & Regency London wit (Francis Grose, 1811), Kentish marshes, and Sussex flint footpaths (twitten).",
  },
  {
    id: "West Country & Cornwall",
    short: "West Country & Cornwall",
    x: 196,
    y: 454,
    note: "Devon, Somerset, Exmoor, Dorset, and Cornwall — misty mizzle, evening dimpsy, and unhurried dreckly.",
  },
  {
    id: "Maritime / Coastal",
    short: "Maritime & Sea",
    x: 392,
    y: 256,
    note: "Seafaring, tidal, and coastal vocabulary shared across British ports, estuaries, and working ships.",
  },
];

export default function DialectMapView({ corpus, onPickWord, onOpenRegion }) {
  const [activeRegion, setActiveRegion] = useState("East Anglia & Essex");

  const byRegion = useMemo(() => {
    const map = new Map();
    for (const w of corpus) {
      const r = w.region || "General English";
      if (!map.has(r)) map.set(r, []);
      map.get(r).push(w);
    }
    return map;
  }, [corpus]);

  const regionalTotal = useMemo(
    () => corpus.filter((w) => w.region && w.region !== "General English").length,
    [corpus]
  );

  const selectedMeta = REGIONS.find((r) => r.id === activeRegion) || REGIONS[0];
  const selectedWords = byRegion.get(activeRegion) || [];
  const featured = useMemo(() => {
    const living = selectedWords.filter((w) => w.usageStatus === "still-living" || w.etymology);
    const pool = living.length >= 12 ? living : selectedWords;
    return pool.slice(0, 18);
  }, [selectedWords]);

  return (
    <main className="folio-page">
      <div className="folio-container" style={{ maxWidth: 1080 }}>
        <h1 className="folio-page-title">Dialect Atlas of the British Isles</h1>
        <p className="folio-page-lead">
          Explore <strong>{regionalTotal.toLocaleString()}</strong> regionally attested specimens
          across the British Isles and Ireland — treating geography and historical period as
          independent dimensions, and honouring Scots as a distinct sister linguistic tradition.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(320px, 460px) minmax(0, 1fr)",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Engraved Antiquarian SVG Dialect Plate */}
          <div className="specimen-plate" style={{ padding: 20, margin: 0 }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10.5,
                letterSpacing: "0.14em",
                color: "var(--ink-muted)",
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              Plate I · Regional Distribution (Click a Region)
            </div>
            <svg
              viewBox="0 0 460 530"
              style={{ width: "100%", height: "auto", display: "block" }}
              role="img"
              aria-label="Dialect Atlas of Great Britain and Ireland"
            >
              {/* Fine engraved graticule */}
              <rect x="6" y="6" width="448" height="518" fill="var(--bg)" stroke="var(--rule-strong)" strokeWidth="1" />
              {[110, 210, 310, 410].map((y) => (
                <line key={y} x1="6" y1={y} x2="454" y2={y} stroke="var(--rule)" strokeDasharray="3 4" />
              ))}
              {[115, 230, 345].map((x) => (
                <line key={x} x1={x} y1="6" x2={x} y2="524" stroke="var(--rule)" strokeDasharray="3 4" />
              ))}

              {/* Simplified engraved silhouette of Ireland */}
              <path
                d="M96,262 L134,254 L152,286 L146,342 L118,378 L84,368 L74,324 L82,284 Z"
                fill="var(--bg-rail)"
                stroke="var(--ink-muted)"
                strokeWidth="1.2"
              />

              {/* Simplified engraved silhouette of Great Britain */}
              <path
                d="M214,68 L266,62 L292,108 L280,158 L302,196 L310,248 L334,296 L342,334 L376,356 L372,402 L344,442 L286,456 L228,468 L174,484 L158,464 L204,432 L182,396 L186,352 L212,330 L216,282 L206,238 L226,196 L202,158 L194,108 Z"
                fill="var(--bg-rail)"
                stroke="var(--ink-muted)"
                strokeWidth="1.2"
              />

              {/* Compass rose mark */}
              <g transform="translate(404, 72)" stroke="var(--ink-muted)" strokeWidth="0.9" fill="none">
                <circle r="18" />
                <line x1="0" y1="-22" x2="0" y2="22" />
                <line x1="-22" y1="0" x2="22" y2="0" />
                <text
                  x="0"
                  y="-26"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fill="var(--rubric)"
                  stroke="none"
                >
                  N
                </text>
              </g>

              {/* Clickable region markers */}
              {REGIONS.map((r) => {
                const count = (byRegion.get(r.id) || []).length;
                const isSel = activeRegion === r.id;
                const radius = Math.min(20, Math.max(9, 7 + Math.sqrt(count) * 0.65));
                return (
                  <g
                    key={r.id}
                    transform={`translate(${r.x}, ${r.y})`}
                    onClick={() => setActiveRegion(r.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      r={radius}
                      fill={isSel ? "var(--rubric)" : "var(--verdigris)"}
                      fillOpacity={isSel ? 0.92 : 0.72}
                      stroke="var(--bg-plate)"
                      strokeWidth={isSel ? 2.5 : 1.5}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                      fill="#faf7f0"
                      style={{ pointerEvents: "none" }}
                    >
                      {count}
                    </text>
                    <text
                      y={radius + 12}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill={isSel ? "var(--rubric)" : "var(--ink)"}
                      fontWeight={isSel ? "600" : "400"}
                      style={{ pointerEvents: "none" }}
                    >
                      {r.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Regional Detail & Curated Specimens */}
          <div className="specimen-plate" style={{ margin: 0, maxWidth: "100%" }}>
            <div className="strata-span" style={{ marginBottom: 6 }}>
              Regional Stratum · {selectedWords.length} Specimens
            </div>
            <h2
              style={{
                margin: "0 0 10px",
                fontFamily: "var(--font-display)",
                fontSize: 34,
                fontWeight: 600,
              }}
            >
              {selectedMeta.id}
            </h2>
            <p
              style={{
                margin: "0 0 18px",
                fontSize: 16,
                lineHeight: 1.6,
                color: "var(--ink-secondary)",
              }}
            >
              {selectedMeta.note}
            </p>

            <div style={{ marginBottom: 20 }}>
              <button
                type="button"
                className="folio-btn primary"
                onClick={() => onOpenRegion(selectedMeta.id)}
              >
                Open All {selectedWords.length} {selectedMeta.short} Specimens in Lexicon →
              </button>
            </div>

            <h3 className="section-heading">Featured Specimens</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
              {featured.map((w) => (
                <button
                  key={w.slug}
                  type="button"
                  className="neighbour-card"
                  onClick={() => onPickWord(w)}
                >
                  <div>
                    <span className="neighbour-word">{w.word}</span>
                    <span className="neighbour-why">{w.usageStatus}</span>
                  </div>
                  <div className="neighbour-def">
                    {w.definition.length > 84
                      ? w.definition.slice(0, 84).replace(/\s+\S*$/, "") + "…"
                      : w.definition}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
