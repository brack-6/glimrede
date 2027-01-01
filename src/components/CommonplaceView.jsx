import React, { useState } from "react";
import { exportCommonplaceMarkdown } from "../lib/commonplace.js";

export default function CommonplaceView({
  commonplace,
  corpusByWord,
  onPickWord,
  onUpdateEntry,
  onRemoveEntry,
  onAddHeading,
  onToast,
}) {
  const [newHeading, setNewHeading] = useState("");
  const [activeHeading, setActiveHeading] = useState("All");

  const entries = Object.values(commonplace.entries).sort((a, b) =>
    a.word.localeCompare(b.word)
  );
  const visible =
    activeHeading === "All"
      ? entries
      : entries.filter((e) => (e.heading || "Unfiled") === activeHeading);

  const handleDownloadMd = () => {
    const md = exportCommonplaceMarkdown(commonplace, corpusByWord);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `glimrede-commonplace-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast("Exported Commonplace Book as Markdown");
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(commonplace, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `glimrede-commonplace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast("Exported JSON backup");
  };

  return (
    <main className="folio-page">
      <div className="folio-container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 18,
          }}
        >
          <div>
            <h1 className="folio-page-title">Personal Commonplace Book</h1>
            <p className="folio-page-lead" style={{ marginBottom: 0 }}>
              A private folio for gathered headwords, thematic headings, and your own marginalia —
              stored locally in your browser and exportable as Markdown or print.
            </p>
          </div>
          <div className="specimen-actions no-print" style={{ marginTop: 0 }}>
            <button type="button" className="folio-btn primary" onClick={handleDownloadMd}>
              Export Markdown
            </button>
            <button type="button" className="folio-btn" onClick={handleDownloadJson}>
              JSON Backup
            </button>
            <button type="button" className="folio-btn" onClick={() => window.print()}>
              Print Folio
            </button>
          </div>
        </div>

        <div
          className="no-print"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            alignItems: "center",
            padding: "12px 0",
            borderTop: "1px solid var(--rule)",
            borderBottom: "1px solid var(--rule)",
            marginBottom: 22,
          }}
        >
          {["All", ...commonplace.headings].map((h) => (
            <button
              key={h}
              type="button"
              className={`nav-pill ${activeHeading === h ? "active" : ""}`}
              onClick={() => setActiveHeading(h)}
            >
              {h}
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newHeading.trim()) return;
              onAddHeading(newHeading.trim());
              setNewHeading("");
            }}
            style={{ marginLeft: "auto", display: "flex", gap: 6 }}
          >
            <input
              value={newHeading}
              onChange={(e) => setNewHeading(e.target.value)}
              placeholder="New heading…"
              className="inquiry-select"
              style={{ width: 150 }}
            />
            <button type="submit" className="folio-btn">
              + Heading
            </button>
          </form>
        </div>

        {visible.length === 0 ? (
          <div className="specimen-plate">
            <p className="definition-text" style={{ fontSize: 18, color: "var(--ink-muted)" }}>
              Your Commonplace Book has no entries under “{activeHeading}” yet. Return to the
              Lexicon and mark any specimen with <strong>+ Commonplace Book</strong>.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {visible.map((item) => {
              const entry = corpusByWord.get(item.word.toLowerCase());
              return (
                <article key={item.word} className="strata-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => entry && onPickWord(entry)}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          fontFamily: "var(--font-display)",
                          fontSize: 28,
                          fontWeight: 600,
                          color: "var(--ink)",
                        }}
                      >
                        {item.word}
                      </button>
                      {entry && (
                        <span
                          style={{
                            marginLeft: 10,
                            fontFamily: "var(--font-mono)",
                            fontSize: 11,
                            color: "var(--ink-muted)",
                          }}
                        >
                          {entry.period} · {entry.attestationStatus}
                        </span>
                      )}
                    </div>
                    <div className="no-print" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select
                        className="inquiry-select"
                        value={item.heading || "Unfiled"}
                        onChange={(e) =>
                          onUpdateEntry(item.word, { heading: e.target.value })
                        }
                      >
                        {commonplace.headings.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="folio-btn"
                        onClick={() => onRemoveEntry(item.word)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  {entry && (
                    <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55 }}>
                      {entry.definition}
                    </p>
                  )}
                  <textarea
                    className="marginalia-textarea"
                    placeholder="Add personal marginalia, literary context, or where you encountered this word…"
                    value={item.note || ""}
                    onChange={(e) => onUpdateEntry(item.word, { note: e.target.value })}
                  />
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
