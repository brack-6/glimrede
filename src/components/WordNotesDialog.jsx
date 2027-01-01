import React from "react";
import FolioDialog from "./FolioDialog.jsx";
import { downloadSpecimenSvg, downloadSpecimenPng } from "../lib/specimenExport.js";

const TIER_DESC = {
  "editorially-reviewed": "Editorially Reviewed — verified against primary historical sources.",
  "source-compared": "Source-Compared — full proofread digital edition with verbatim passage preserved.",
  "machine-validated": "Machine-Validated — passed automated integrity gates; pending manual review.",
};

export default function WordNotesDialog({
  entry,
  savedItem,
  headings,
  onClose,
  onToggleSave,
  onUpdateMarginalia,
  onToast,
}) {
  if (!entry) return null;

  const pronText = entry.pronunciation?.ipa
    ? `${entry.pronunciation.status === "reconstructed" ? "*" : ""}${entry.pronunciation.ipa}${entry.pronunciation.status === "reconstructed" ? " (reconstructed)" : ""}`
    : entry.pronunciation?.respelling
      ? `${entry.pronunciation.status === "reconstructed" ? "*" : ""}/${entry.pronunciation.respelling}/${entry.pronunciation.status === "reconstructed" ? " (reconstructed)" : ""}`
      : null;

  const handleCopyCitation = () => {
    const parts = [
      `${entry.word}${entry.partOfSpeech ? ` (${entry.partOfSpeech})` : ""} — ${entry.period}${entry.region && entry.region !== "General English" ? ` · ${entry.region}` : ""}`,
      entry.definition,
      entry.etymology ? `Etymology: ${entry.etymology}` : null,
      entry.attestations?.[0]
        ? `Attestation: “${entry.attestations[0].quote}” (${[entry.attestations[0].author, entry.attestations[0].work, entry.attestations[0].date].filter(Boolean).join(", ")})`
        : null,
      `Source: ${entry.sourceLabel || "Glimrede"} · Folio ${entry.folioId}`,
    ].filter(Boolean);
    navigator.clipboard?.writeText(parts.join("\n"));
    onToast("Copied scholarly citation");
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}${window.location.pathname}#word/${encodeURIComponent(entry.slug)}`;
    navigator.clipboard?.writeText(url);
    onToast("Copied specimen permalink");
  };

  const handlePng = async () => {
    try {
      await downloadSpecimenPng(entry);
      onToast("Exported archival PNG specimen");
    } catch {
      onToast("PNG export failed — try SVG");
    }
  };

  const correctionUrl = `https://github.com/brack-6/glimrede/issues/new?title=${encodeURIComponent(
    `Editorial correction: ${entry.word} (Folio ${entry.folioId})`
  )}&body=${encodeURIComponent(
    `Headword: ${entry.word}\nFolio: ${entry.folioId}\nSource: ${entry.sourceLabel || "Unknown"}\n\nSuggested correction or historical reference:\n`
  )}`;

  return (
    <FolioDialog open={Boolean(entry)} ariaLabel={`Word notes for ${entry.word}`} onClose={onClose}>
        <div className="dialog-head">
          <h2>Word notes · {entry.word}</h2>
          <button type="button" className="dialog-close" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="cap" style={{ marginBottom: 10 }}>
          Folio {entry.folioId} · {entry.partOfSpeech || "word"} · {entry.period}
          {entry.region && entry.region !== "General English" ? ` · ${entry.region}` : ""}
          {entry.usageStatus ? ` · ${entry.usageStatus}` : ""}
        </p>

        {pronText && (
          <p style={{ margin: "0 0 12px", fontStyle: "italic", color: "var(--muted)" }}>
            Pronunciation: {pronText}
          </p>
        )}

        <p style={{ margin: "0 0 12px", fontSize: 16, color: "var(--muted)" }}>
          <strong>Provenance:</strong> {entry.sourceLabel || "Glimrede"} —{" "}
          {TIER_DESC[entry.verificationTier] || entry.attestationStatus}
        </p>

        {entry.etymology && (
          <div className="notes-block">
            <h3>Etymology &amp; Lineage</h3>
            <p>{entry.etymology}</p>
          </div>
        )}

        {entry.historicalNote && (
          <div className="notes-block">
            <h3>Historical Commentary (Primary Source)</h3>
            <p>{entry.historicalNote}</p>
          </div>
        )}

        {entry.attestations && entry.attestations.length > 0 && (
          <div className="notes-block">
            <h3>Historical Attestations</h3>
            {entry.attestations.map((att, i) => (
              <blockquote key={i} className="notes-quote">
                “{att.quote}”
                <footer>
                  {[att.author, att.work, att.date, att.source].filter(Boolean).join(" · ")}
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        {entry.modernNote && (
          <div className="notes-block">
            <h3>Modern Gloss &amp; Nuance (Editorial Interpretation)</h3>
            <p>{entry.modernNote}</p>
          </div>
        )}

        {entry.secondarySources && entry.secondarySources.length > 0 && (
          <div className="notes-block">
            <h3>Independent Historical &amp; Regional Witnesses ({entry.secondarySources.length})</h3>
            {entry.secondarySources.map((sec, i) => (
              <div key={i} className="notes-quote">
                <footer style={{ marginBottom: 4, marginTop: 0 }}>
                  {sec.source}
                  {sec.region && sec.region !== "General English" ? ` · ${sec.region}` : ""}
                  {sec.partOfSpeech ? ` · ${sec.partOfSpeech}` : ""}
                </footer>
                {sec.definition}
              </div>
            ))}
          </div>
        )}

        {entry.originalPassage &&
          entry.originalPassage.trim().toLowerCase() !==
            (entry.definition || "").trim().toLowerCase() && (
            <div className="notes-block">
              <details key={entry.slug}>
                <summary className="cap" style={{ cursor: "pointer" }}>
                  Original Source Passage (Verbatim) ▾
                </summary>
                <p
                  style={{
                    marginTop: 10,
                    padding: "10px 12px",
                    background: "var(--wash)",
                    fontSize: 16,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {entry.originalPassage}
                </p>
              </details>
            </div>
          )}

        <div className="notes-block">
          <h3>Personal Marginalia</h3>
          {savedItem ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label htmlFor="notes-heading-select" className="cap" style={{ color: "var(--muted)" }}>
                Commonplace heading
              </label>
              <select
                id="notes-heading-select"
                className="dialog-select"
                value={savedItem.heading || "Unfiled"}
                onChange={(e) => onUpdateMarginalia({ heading: e.target.value })}
              >
                {headings.map((h) => (
                  <option key={h} value={h}>
                    Heading: {h}
                  </option>
                ))}
              </select>
              <label htmlFor="notes-marginalia-textarea" className="cap" style={{ color: "var(--muted)", marginTop: 4 }}>
                Personal marginalia
              </label>
              <textarea
                id="notes-marginalia-textarea"
                className="marginalia-textarea"
                placeholder="Record a thought, passage, or personal distinction…"
                value={savedItem.note || ""}
                onChange={(e) => onUpdateMarginalia({ note: e.target.value })}
              />
            </div>
          ) : (
            <button type="button" className="notes-pill-btn" onClick={() => onToggleSave(entry.word)}>
              + Save to Commonplace Book to add marginalia
            </button>
          )}
        </div>

        {entry.references && entry.references.length > 0 && (
          <div className="notes-block">
            <h3>Dictionary &amp; Corpus References</h3>
            <div className="notes-actions-grid">
              {entry.references.map((ref) => (
                <a
                  key={ref.label}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="notes-pill-btn"
                >
                  {ref.label} ↗
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="notes-block">
          <h3>Export, Share &amp; Editorial Corrections</h3>
          <div className="notes-actions-grid">
            <button
              type="button"
              className="notes-pill-btn"
              onClick={() => {
                downloadSpecimenSvg(entry);
                onToast("Exported vector SVG specimen");
              }}
            >
              Specimen SVG
            </button>
            <button type="button" className="notes-pill-btn" onClick={handlePng}>
              Specimen PNG
            </button>
            <button type="button" className="notes-pill-btn" onClick={handleCopyCitation}>
              Copy Citation
            </button>
            <button type="button" className="notes-pill-btn" onClick={handleCopyLink}>
              Copy Permalink
            </button>
            <button type="button" className="notes-pill-btn" onClick={() => window.print()}>
              Print Sheet
            </button>
            <a
              href={correctionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="notes-pill-btn"
            >
              Suggest correction ↗
            </a>
          </div>
        </div>
    </FolioDialog>
  );
}
