import React from "react";

function SunburstRays({ count, inner, outer, alternateShort = 0 }) {
  const paths = [];
  for (let j = 0; j < count; j++) {
    const rOut = alternateShort && j % 2 ? outer - alternateShort : outer;
    paths.push(
      <path
        key={j}
        transform={`rotate(${(j * 360) / count})`}
        d={`M0 ${-inner}V${-rOut}`}
      />
    );
  }
  return <>{paths}</>;
}

const TIER_SHORT = {
  "editorially-reviewed": "Editorially reviewed",
  "source-compared": "Source-compared",
  "machine-validated": "Machine-validated",
};

export default function SpecimenPlate({
  entry,
  illuminatedSpec,
  isSaved,
  onToggleSave,
  onOpenNotes,
  onPlayFilm,
  onExploreFilms,
  onFilterField,
  onFilterPeriod,
  onFilterRegion,
}) {
  if (!entry) return null;

  const wordLen = entry.word.length;
  const h1Class =
    wordLen >= 18 ? "specimen-h1 xlong" : wordLen >= 13 ? "specimen-h1 long" : "specimen-h1";

  // Distinguish primary historical attestation vs. contemporary editorial illustration
  const primaryQuote = entry.attestations?.[0];
  const usageText = primaryQuote
    ? primaryQuote.quote
    : entry.editorialUsage || entry.modernNote || null;
  const usageCite = primaryQuote
    ? [primaryQuote.author, primaryQuote.work, primaryQuote.date].filter(Boolean).join(" · ")
    : entry.editorialUsage
      ? "Contemporary editorial illustration"
      : entry.modernNote
        ? "Editorial nuance"
        : null;

  const initialChar = [...entry.word][0] || "G";
  const fields = entry.semanticFields?.length ? entry.semanticFields : [entry.semanticField];
  const tierLabel = TIER_SHORT[entry.verificationTier] || null;

  return (
    <main className="specimen-main" aria-label={`Specimen for ${entry.word}`}>
      <article className="specimen-article">
        <div className="cap over">
          <span className="over-rule" aria-hidden="true" />
          {fields.slice(0, 2).map((sf, idx) => (
            <React.Fragment key={sf}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                className="over-link"
                onClick={() => onFilterField(sf)}
              >
                {sf}
              </button>
            </React.Fragment>
          ))}
        </div>

        <div className="specimen-nameblock">
          <h1 className={h1Class}>{entry.word}</h1>
          <div className="specimen-meta-line">
            <span>{entry.partOfSpeech || "word"}</span>
            <span className="meta-dot">·</span>
            <button
              type="button"
              className="meta-btn"
              onClick={() => onFilterPeriod(entry.period)}
            >
              {entry.period}
            </button>
            {entry.region && entry.region !== "General English" && (
              <>
                <span className="meta-dot">·</span>
                <button
                  type="button"
                  className="meta-btn"
                  onClick={() => onFilterRegion(entry.region)}
                >
                  {entry.region}
                </button>
              </>
            )}
            {illuminatedSpec?.folioLabel && (
              <>
                <span className="meta-dot">·</span>
                <span>{illuminatedSpec.folioLabel}</span>
              </>
            )}
            {!illuminatedSpec && tierLabel && (
              <>
                <span className="meta-dot">·</span>
                <span>{tierLabel}</span>
              </>
            )}
          </div>
        </div>

        <p className="specimen-meaning">{entry.definition}</p>

        {usageText && (
          <p className="specimen-usage">
            “{usageText}”
            {usageCite && <span className="specimen-usage-cite">{usageCite}</span>}
          </p>
        )}

        <div className="specimen-actions-row no-print">
          <button
            type="button"
            className={`btn-save-book ${isSaved ? "saved" : ""}`}
            onClick={() => onToggleSave(entry.word)}
          >
            <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3h12v18l-6-5-6 5Z" />
            </svg>
            {isSaved ? "Saved to book ✓" : "Save to book"}
          </button>

          <button type="button" onClick={onOpenNotes}>
            <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5Q17 2 12 6v14" />
            </svg>
            Word notes
          </button>
        </div>
      </article>

      <figure className="specimen-figure">
        <button
          type="button"
          className="picture-medallion"
          onClick={illuminatedSpec ? () => onPlayFilm(illuminatedSpec) : onExploreFilms}
          aria-label={
            illuminatedSpec
              ? `Play illuminated folio for ${entry.word}`
              : "Explore illuminated folios"
          }
        >
          {illuminatedSpec && (
            <img src={illuminatedSpec.poster} alt={illuminatedSpec.alt || entry.word} />
          )}
          <svg viewBox="-200 -200 400 400" aria-hidden="true">
            <g strokeWidth="0.7">
              <circle r="187" />
              <circle r="196" />
              <SunburstRays count={180} inner={188} outer={195} />
            </g>
            {!illuminatedSpec && (
              <>
                <g strokeWidth="0.6" style={{ color: "var(--rust)" }}>
                  <SunburstRays count={96} inner={105} outer={171} />
                </g>
                <text
                  y="48"
                  fill="currentColor"
                  stroke="none"
                  textAnchor="middle"
                  fontSize="158"
                  fontStyle="italic"
                  fontFamily="var(--font-display)"
                >
                  {initialChar}
                </text>
              </>
            )}
          </svg>
        </button>

        <button
          type="button"
          className="medallion-play no-print"
          onClick={illuminatedSpec ? () => onPlayFilm(illuminatedSpec) : onExploreFilms}
        >
          {illuminatedSpec ? (
            <>
              <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M10 8v8l6-4z" fill="currentColor" />
              </svg>
              Play illuminated folio
            </>
          ) : (
            <>Explore illuminated folios →</>
          )}
        </button>
      </figure>
    </main>
  );
}
