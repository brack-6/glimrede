import React, { useMemo } from "react";

const PERIOD_INFO = [
  {
    name: "Early Modern English",
    span: "c. 1500 – 1700",
    desc: "The exuberant humanist era of Shakespeare, Spenser, Sir Thomas Browne, and Robert Burton — extraordinarily rich in recoverable distinctions.",
  },
  {
    name: "Late Modern English",
    span: "c. 1700 – 1837",
    desc: "Samuel Johnson, Francis Grose, Robert Forby, Edward Moor, and the Romantic poets — Georgian wit, East Anglian rural life, and Enlightenment precision.",
  },
  {
    name: "Victorian & Edwardian",
    span: "c. 1837 – 1914",
    desc: "Dickens, Hardy, Charnock's Essex glossary, and regional dialect surveys — domestic life, social comedy, melancholy, and countryside craft.",
  },
  {
    name: "Twentieth Century",
    span: "c. 1914 – 2000",
    desc: "Neglected modern coinages and living British, Welsh, and Hiberno-English vernacular that sharpen everyday speech.",
  },
  {
    name: "Middle English",
    span: "c. 1150 – 1500",
    desc: "Chaucer, the Pearl Poet, and medieval guilds — merging Germanic roots with Norman French and Latin.",
  },
  {
    name: "Old English",
    span: "c. 450 – 1150",
    desc: "Anglo-Saxon vernacular of the Exeter Book and Beowulf — compound sensibility, winter weather, sea-ways, and interior vigil.",
  },
];

export default function StrataView({ corpus, onPickWord, onFilterPeriod, onFilterField }) {
  const byPeriod = useMemo(() => {
    const map = new Map();
    for (const w of corpus) {
      if (!map.has(w.period)) map.set(w.period, []);
      map.get(w.period).push(w);
    }
    return map;
  }, [corpus]);

  const byField = useMemo(() => {
    const map = new Map();
    for (const w of corpus) {
      map.set(w.semanticField, (map.get(w.semanticField) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [corpus]);

  return (
    <main className="folio-page">
      <div className="folio-container">
        <h1 className="folio-page-title">Historical Strata &amp; Semantic Atlas</h1>
        <p className="folio-page-lead">
          English is a stratified excavation. Browse the {corpus.length.toLocaleString()} entries of
          Glimrede by historical period or conceptual domain, inspired by the onomasiological
          architecture of the Historical Thesaurus of English.
        </p>

        <h2 className="section-heading" style={{ marginBottom: 16 }}>
          Chronological Strata
        </h2>
        <div className="strata-grid">
          {PERIOD_INFO.map((p) => {
            const list = byPeriod.get(p.name) || [];
            const attestedCount = list.filter((w) => w.attestationStatus === "Attested").length;
            const samples = list
              .filter((w) => w.attestations?.length > 0 || w.etymology)
              .slice(0, 10);
            const fallbackSamples = samples.length >= 6 ? samples : list.slice(0, 10);
            return (
              <section key={p.name} className="strata-card">
                <div className="strata-span">
                  {p.span} · {list.length} entries ({attestedCount} attested)
                </div>
                <h3>{p.name}</h3>
                <p style={{ margin: 0, fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                  {p.desc}
                </p>
                <div className="strata-words">
                  {fallbackSamples.map((w) => (
                    <button
                      key={w.slug}
                      type="button"
                      className="strata-word-pill"
                      onClick={() => onPickWord(w)}
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: "auto", paddingTop: 6 }}>
                  <button
                    type="button"
                    className="folio-btn"
                    onClick={() => onFilterPeriod(p.name)}
                  >
                    Open {p.name} in Lexicon →
                  </button>
                </div>
              </section>
            );
          })}
        </div>

        <h2 className="section-heading" style={{ marginTop: 36, marginBottom: 16 }}>
          Semantic Fields (Conceptual Domains)
        </h2>
        <div className="strata-grid">
          {byField.map(([field, count]) => (
            <button
              key={field}
              type="button"
              className="strata-card"
              onClick={() => onFilterField(field)}
              style={{ textAlign: "left", cursor: "pointer" }}
            >
              <div className="strata-span">{count} entries</div>
              <h3 style={{ fontSize: 20 }}>{field}</h3>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
