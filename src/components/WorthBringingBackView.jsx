import React, { useState } from "react";
import COLLECTION from "../data/worthBringingBack.json";

export default function WorthBringingBackView({ onOpenInLexicon }) {
  const [activeWord, setActiveWord] = useState(COLLECTION[0].word);
  const current = COLLECTION.find((c) => c.word === activeWord) || COLLECTION[0];

  return (
    <main className="folio-page">
      <div className="folio-container" style={{ maxWidth: 1040 }}>
        <div className="strata-span" style={{ marginBottom: 6 }}>
          Editorially Curated Collection · {COLLECTION.length} Living Recoveries
        </div>
        <h1 className="folio-page-title">Words Worth Bringing Back</h1>
        <p className="folio-page-lead">
          A small, rigorously verified editorial shelf of expressive, precise, and immediately
          usable words — each checked against primary historical passages, paired with contemporary
          illustrations and geographical context.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "230px minmax(0, 1fr)",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Editorial Index Rail */}
          <nav
            aria-label="Words Worth Bringing Back"
            style={{
              background: "var(--bg-rail)",
              border: "1px solid var(--rule-strong)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {COLLECTION.map((item, idx) => {
              const sel = item.word === current.word;
              return (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => setActiveWord(item.word)}
                  style={{
                    textAlign: "left",
                    background: sel ? "var(--bg-selected)" : "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--rule)",
                    borderLeft: sel ? "3px solid var(--rubric)" : "3px solid transparent",
                    padding: "11px 14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 21,
                        fontWeight: 600,
                        color: "var(--ink)",
                      }}
                    >
                      {item.word}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        color: "var(--ink-muted)",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      color: "var(--verdigris)",
                      marginTop: 2,
                    }}
                  >
                    {item.region}
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Editorial Specimen Essay */}
          <article className="specimen-plate" style={{ margin: 0, maxWidth: "100%" }}>
            <div className="specimen-top-bar">
              <span className="folio-code">
                CURATED SPECIMEN · {current.region.toUpperCase()}
              </span>
              <span className="epistemic-badge attested">Editorially Reviewed</span>
            </div>

            <div className="specimen-head">
              <h2 className="specimen-word">{current.word}</h2>
              <button
                type="button"
                className="folio-btn"
                onClick={() => onOpenInLexicon(current.word)}
              >
                Open in Full Lexicon →
              </button>
            </div>

            <div className="specimen-meta">
              <span>
                {current.pronunciation.ipa} (/{current.pronunciation.respelling}/)
              </span>
              <span className="meta-sep">·</span>
              <span>{current.partOfSpeech}</span>
              <span className="meta-sep">·</span>
              <span>{current.period}</span>
            </div>

            <section className="specimen-section" style={{ marginTop: 20 }}>
              <h3 className="section-heading">Verified Historical Meanings</h3>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 18, lineHeight: 1.65 }}>
                {current.historicalMeanings.map((m, i) => (
                  <li key={i} style={{ marginBottom: 6 }}>
                    {m}
                  </li>
                ))}
              </ul>
            </section>

            <section className="specimen-section">
              <h3 className="section-heading">
                Why Bring It Back <span className="section-tag">Editorial Note</span>
              </h3>
              <div className="editorial-box">{current.whyBringItBack}</div>
            </section>

            <section className="specimen-section">
              <h3 className="section-heading">
                Primary Source Passages <span className="section-tag">Verbatim</span>
              </h3>
              {current.sourcePassages.map((p, i) => (
                <blockquote key={i} className="attestation-item">
                  <p className="attestation-quote">“{p.text}”</p>
                  <footer className="attestation-cite">{p.source}</footer>
                </blockquote>
              ))}
            </section>

            <section className="specimen-section">
              <h3 className="section-heading">
                Contemporary Examples <span className="section-tag">Modern Editorial Illustration</span>
              </h3>
              {current.contemporaryExamples.map((ex, i) => (
                <p key={i} className="editorial-usage" style={{ marginBottom: 8 }}>
                  “{ex}”
                </p>
              ))}
            </section>

            <section className="specimen-section">
              <h3 className="section-heading">Geographical &amp; Historical Context</h3>
              <p className="etymology-text">{current.geographyNote}</p>
            </section>

            <section className="specimen-section">
              <h3 className="section-heading">
                Related Expressions &amp; Contrasts{" "}
                <span className="section-tag">Distinct Nuances, Not Synonyms</span>
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {current.relatedExpressions.map((r) => (
                  <div
                    key={r.word}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 12,
                      padding: "8px 12px",
                      background: "var(--bg)",
                      border: "1px solid var(--rule)",
                    }}
                  >
                    <button
                      type="button"
                      className="inline-link-btn rubric"
                      style={{ fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 600 }}
                      onClick={() => onOpenInLexicon(r.word)}
                    >
                      {r.word}
                    </button>
                    <span style={{ fontSize: 14, color: "var(--ink-muted)" }}>{r.relation}</span>
                  </div>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
    </main>
  );
}
