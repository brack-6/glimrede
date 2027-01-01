import React, { useEffect, useRef } from "react";
import FolioDialog from "./FolioDialog.jsx";
import { EXAMPLE_INQUIRIES } from "../lib/semanticSearch.js";

export default function SearchDialog({
  open,
  focusFilter,
  query,
  onQueryChange,
  period,
  onPeriodChange,
  periods,
  region,
  onRegionChange,
  regions,
  field,
  onFieldChange,
  fields,
  usageStatus,
  onUsageStatusChange,
  usageStatuses,
  preferLiving,
  onPreferLivingChange,
  onlyQuoted,
  onOnlyQuotedChange,
  pinnedIndex,
  onTogglePinnedIndex,
  results,
  onSelectWord,
  onClose,
}) {
  const inputRef = useRef(null);
  const selectRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    if (focusFilter && selectRef.current) selectRef.current.focus();
    else if (inputRef.current) inputRef.current.focus();
  }, [open, focusFilter]);

  if (!open) return null;

  return (
    <FolioDialog open={open} ariaLabel="Search the Lexicon" onClose={onClose}>
        <div className="dialog-head">
          <h2>Lexicon · {results.length.toLocaleString()}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="notes-pill-btn"
              onClick={() => {
                onTogglePinnedIndex();
                onClose();
              }}
              title="Toggle optional pinned index sidebar for intensive lookup"
            >
              {pinnedIndex ? "Unpin index" : "Pin index"}
            </button>
            <button type="button" className="dialog-close" aria-label="Close" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        <input
          ref={inputRef}
          type="search"
          className="dialog-search-input"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results.length > 0) {
              onSelectWord(results[0].entry);
              onClose();
            } else if (e.key === "Escape") {
              onClose();
            }
          }}
          placeholder="Describe a feeling, sensation, weather, or headword…"
          aria-label="Search lexicon or describe an experience"
        />

        <div className="prompt-chip-bar">
          {EXAMPLE_INQUIRIES.slice(0, 5).map((p) => (
            <button
              key={p}
              type="button"
              className="prompt-chip"
              onClick={() => onQueryChange(p)}
            >
              “{p}”
            </button>
          ))}
        </div>

        <div className="dialog-filter-row">
          <select
            ref={selectRef}
            className="dialog-select"
            value={field}
            onChange={(e) => onFieldChange(e.target.value)}
            aria-label="Filter by subject"
          >
            {fields.map((f) => (
              <option key={f} value={f}>
                {f === "All" ? "All subjects" : f}
              </option>
            ))}
          </select>

          <select
            className="dialog-select"
            value={region}
            onChange={(e) => onRegionChange(e.target.value)}
            aria-label="Filter by region"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "All regions" : r}
              </option>
            ))}
          </select>

          <select
            className="dialog-select"
            value={period}
            onChange={(e) => onPeriodChange(e.target.value)}
            aria-label="Filter by historical period"
          >
            {periods.map((p) => (
              <option key={p} value={p}>
                {p === "All" ? "All periods" : p}
              </option>
            ))}
          </select>

          <select
            className="dialog-select"
            value={usageStatus}
            onChange={(e) => onUsageStatusChange(e.target.value)}
            aria-label="Filter by usage status"
          >
            {usageStatuses.map((u) => (
              <option key={u} value={u}>
                {u === "All" ? "All registers" : u}
              </option>
            ))}
          </select>

          <label style={{ font: "12.5px var(--font-ui)", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <input
              type="checkbox"
              checked={preferLiving}
              onChange={(e) => onPreferLivingChange(e.target.checked)}
            />
            Prefer living English
          </label>

          <label style={{ font: "12.5px var(--font-ui)", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <input
              type="checkbox"
              checked={onlyQuoted}
              onChange={(e) => onOnlyQuotedChange(e.target.checked)}
            />
            Quoted
          </label>
        </div>

        <div>
          {results.length === 0 ? (
            <p style={{ color: "var(--muted)", fontStyle: "italic" }}>
              No match for this enquiry and filter combination.
            </p>
          ) : (
            results.slice(0, 80).map(({ entry, matchedTerms }) => (
              <button
                key={entry.slug}
                type="button"
                className="dialog-hit"
                onClick={() => {
                  onSelectWord(entry);
                  onClose();
                }}
              >
                <span>
                  <span className="dialog-hit-word">{entry.word}</span>
                  <span className="dialog-hit-meta">
                    {entry.region !== "General English" ? entry.region : entry.periodShort}
                  </span>
                  <span className="dialog-hit-def">
                    {entry.definition.length > 110
                      ? entry.definition.slice(0, 110).replace(/\s+\S*$/, "") + "…"
                      : entry.definition}
                  </span>
                  {query.trim() && matchedTerms.length > 0 && (
                    <span className="dialog-hit-meta" style={{ marginLeft: 0 }}>
                      {matchedTerms.slice(0, 3).join(" · ")}
                    </span>
                  )}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            ))
          )}
        </div>
    </FolioDialog>
  );
}
