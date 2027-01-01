import React from "react";

export default function AlmanacColophonView({ stats }) {
  return (
    <main className="folio-page">
      <div className="folio-container">
        <h1 className="folio-page-title">The Glimrede Almanac &amp; Colophon</h1>
        <p className="folio-page-lead">
          Glimrede is both a digital lexicographical instrument and the seed of an independent
          publishing practice under <strong>Strange Instruments</strong> — dedicated to forgotten
          distinctions in English, archival print craft, and deterministic miniature cinema.
        </p>

        <section className="specimen-plate" style={{ maxWidth: "100%", marginBottom: 26 }}>
          <h2 className="section-heading">The Glimrede Almanac · Publishing Practice</h2>
          <p className="etymology-text" style={{ marginBottom: 14 }}>
            Published seasonally as four slim folios — <em>Winter (Yule &amp; Apricity)</em>,{" "}
            <em>Spring (Thaw &amp; Quickening)</em>, <em>Summer (High Light &amp; Sounding)</em>,
            and <em>Autumn (Mirk &amp; Reckoning)</em> — each issue gathers twelve rigorously
            attested lost words, commissioned botanical or architectural line plates, primary
            archival excerpts from the Exeter Book to 19th-century provincial glossaries, and a
            companion miniature film study rendered in <strong>Bloodshot</strong>.
          </p>
          <div className="strata-grid">
            <div className="strata-card">
              <div className="strata-span">Issue No. 1 · Winter Specimen</div>
              <h3>Apricity &amp; The Pre-Dawn Vigil</h3>
              <p style={{ margin: 0, fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Featuring <em>apricity</em> (1623, Henry Cockeram), <em>ūhtcearu</em> (The Exeter
                Book), <em>mirk</em>, <em>haar</em>, and <em>sough</em> — paired with an original
                16-second Bloodshot chiaroscuro study of winter sun on stone.
              </p>
            </div>
            <div className="strata-card">
              <div className="strata-span">Physical &amp; Print Editions</div>
              <h3>Sewn Chapbooks &amp; Specimen Cards</h3>
              <p style={{ margin: 0, fontSize: 14, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Every headword in Glimrede exports as a print-ready archival Specimen SVG/PNG.
                Physical editions are planned as numbered risograph and letterpress broadsheets on
                uncoated cotton rag stock, funded by direct patronage and small-run print sales.
              </p>
            </div>
          </div>
        </section>

        <section className="specimen-plate" style={{ maxWidth: "100%" }}>
          <h2 className="section-heading">Epistemic Standards &amp; Provenance</h2>
          <p className="etymology-text" style={{ marginBottom: 14 }}>
            Glimrede maintains a strict boundary between historically attested vocabulary and
            contemporary interpretation. We never fabricate historical quotations, dates, or
            etymologies. Every specimen carries an explicit epistemic classification:
          </p>
          <ul style={{ margin: "0 0 18px", paddingLeft: 20, lineHeight: 1.7, color: "var(--ink-secondary)" }}>
            <li>
              <strong>Attested ({stats.attested})</strong> — Verified directly against open-licensed
              historical dictionaries: <em>Webster’s Revised Unabridged Dictionary (1913)</em>{" "}
              (Public Domain) and <em>Kaikki / Wiktionary Old &amp; Middle English</em> (CC BY-SA
              3.0 / GFDL, cross-referenced to Bosworth-Toller and the Middle English Compendium).
            </li>
            <li>
              <strong>Dialectal / Regional ({stats.dialectal})</strong> — Attested regional British,
              Scots, or provincial vocabulary.
            </li>
            <li>
              <strong>Curated (Secondary) ({stats.curated})</strong> — Preserved from the original
              Glimrede v1 collection (534 entries) where primary-source verification is still in
              progress. Editorial commentary (“What Was Lost”) and modern illustrative sentences are
              clearly separated from primary historical attestations.
            </li>
            <li>
              <strong>Reconstructed Pronunciation</strong> — Old and Middle English IPA forms are
              marked with an asterisk (<code>*</code>) and labeled <em>reconstructed</em>.
            </li>
          </ul>

          <h2 className="section-heading">Open Sources &amp; Licenses</h2>
          <p className="etymology-text" style={{ margin: 0 }}>
            <strong>Webster’s Revised Unabridged Dictionary (1913):</strong> Public Domain.{" "}
            <strong>Kaikki.org / Wiktionary Old English &amp; Middle English:</strong> CC BY-SA 3.0
            / GFDL. <strong>Glimrede Application &amp; Editorial Notes:</strong> Strange Instruments
            (MIT License). Operates 100% offline with zero trackers and zero external API
            dependencies.
          </p>
        </section>
      </div>
    </main>
  );
}
