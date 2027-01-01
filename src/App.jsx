import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import SpecimenPlate from "./components/SpecimenPlate.jsx";
import FolioDialog from "./components/FolioDialog.jsx";
import SearchDialog from "./components/SearchDialog.jsx";
import WordNotesDialog from "./components/WordNotesDialog.jsx";
import StrataView from "./components/StrataView.jsx";
import DialectMapView from "./components/DialectMapView.jsx";
import WorthBringingBackView from "./components/WorthBringingBackView.jsx";
import CommonplaceView from "./components/CommonplaceView.jsx";
import AlmanacColophonView from "./components/AlmanacColophonView.jsx";
import { buildSearchIndex, searchLexicon } from "./lib/semanticSearch.js";
import { loadCommonplace, saveCommonplace } from "./lib/commonplace.js";

const PERIODS = [
  "All",
  "Early Modern English",
  "Late Modern English",
  "Victorian & Edwardian",
  "Twentieth Century",
  "Middle English",
  "Old English",
];

const USAGE_STATUSES = [
  "All",
  "still-living",
  "regional",
  "literary",
  "archaic",
  "rare",
  "historical",
  "obsolete",
];

function BrandSunburst() {
  const rays = [];
  for (let i = 0; i < 28; i++) {
    rays.push(
      <path
        key={i}
        transform={`rotate(${(i * 360) / 28})`}
        d={`M0 -13V${i % 2 ? -17.5 : -20.5}`}
      />
    );
  }
  return (
    <svg viewBox="-22 -22 44 44" aria-hidden="true">
      {rays}
      <circle r="10.5" />
      <circle r="4.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function App() {
  const [corpus, setCorpus] = useState([]);
  const [illuminatedMap, setIlluminatedMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [tab, setTab] = useState("lexicon"); // lexicon | bringing-back | dialect | strata | commonplace | almanac
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("glimrede-theme");
      if (saved === "night" || saved === "study") return "night";
      return "day";
    } catch {
      return "day";
    }
  });

  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("All");
  const [region, setRegion] = useState("All");
  const [field, setField] = useState("All");
  const [usageStatus, setUsageStatus] = useState("All");
  const [preferLiving, setPreferLiving] = useState(true);
  const [onlyQuoted, setOnlyQuoted] = useState(false);

  const [selected, setSelected] = useState(null);
  const [wanderTrail, setWanderTrail] = useState([]);
  const [commonplace, setCommonplace] = useState(() => loadCommonplace());
  const [toast, setToast] = useState(null);

  // Progressive disclosure modals & optional pinned index
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocusFilter, setSearchFocusFilter] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [filmsOpen, setFilmsOpen] = useState(false);
  const [activeFilm, setActiveFilm] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [pinnedIndex, setPinnedIndex] = useState(false);

  const browseDetailsRef = useRef(null);
  const videoRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__glimredeToastTimer);
    window.__glimredeToastTimer = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    const isNight = theme === "night";
    document.body.classList.toggle("night", isNight);
    document.documentElement.setAttribute("data-theme", isNight ? "night" : "day");
    try {
      localStorage.setItem("glimrede-theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    saveCommonplace(commonplace);
  }, [commonplace]);

  // Load corpus + extensible illuminated folio manifest
  useEffect(() => {
    Promise.all([
      fetch("./lexicon.json").then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
      fetch("./illuminated/manifest.json")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([data, manifest]) => {
        setCorpus(data);
        if (manifest?.specimens) {
          setIlluminatedMap(manifest.specimens);
        }
        const hash = window.location.hash || "";
        const m = hash.match(/^#word\/(.+)$/);
        if (m) {
          const slug = decodeURIComponent(m[1]).toLowerCase();
          const found = data.find(
            (w) => w.slug === slug || w.word.toLowerCase() === slug
          );
          if (found) {
            setSelected(found);
            setWanderTrail([{ slug: found.slug, word: found.word }]);
            setLoading(false);
            return;
          }
        }
        const iconic =
          data.find((w) => w.word.toLowerCase() === "psithurism") ||
          data.find((w) => w.word.toLowerCase() === "apricity") ||
          data.find((w) => w.recoverability === "high") ||
          data[0];
        setSelected(iconic || null);
        if (iconic) setWanderTrail([{ slug: iconic.slug, word: iconic.word }]);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const m = (window.location.hash || "").match(/^#word\/(.+)$/);
      if (m && corpus.length) {
        const slug = decodeURIComponent(m[1]).toLowerCase();
        const found = corpus.find(
          (w) => w.slug === slug || w.word.toLowerCase() === slug
        );
        if (found) {
          setSelected(found);
          setTab("lexicon");
          setWanderTrail((prev) =>
            prev.length > 0 && prev[prev.length - 1].slug === found.slug
              ? prev
              : [...prev.slice(-11), { slug: found.slug, word: found.word }]
          );
        }
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [corpus]);

  // Global keyboard shortcuts: '/' opens search, 'Escape' closes modals
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "/" && !inInput && !searchOpen && !notesOpen && !filmsOpen && !activeFilm && !aboutOpen) {
        e.preventDefault();
        setSearchFocusFilter(false);
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        if (activeFilm) setActiveFilm(null);
        else if (notesOpen) setNotesOpen(false);
        else if (searchOpen) setSearchOpen(false);
        else if (filmsOpen) setFilmsOpen(false);
        else if (aboutOpen) setAboutOpen(false);
        if (browseDetailsRef.current) browseDetailsRef.current.open = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, notesOpen, filmsOpen, activeFilm, aboutOpen]);

  const closeBrowseMenu = useCallback(() => {
    if (browseDetailsRef.current) browseDetailsRef.current.open = false;
  }, []);

  const selectWord = useCallback((entry) => {
    setSelected(entry);
    setTab("lexicon");
    setNotesOpen(false);
    if (entry?.slug) {
      window.history.replaceState(null, "", `#word/${encodeURIComponent(entry.slug)}`);
      setWanderTrail((prev) => {
        if (prev.length > 0 && prev[prev.length - 1].slug === entry.slug) return prev;
        return [...prev.slice(-11), { slug: entry.slug, word: entry.word }];
      });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const corpusByWord = useMemo(() => {
    const m = new Map();
    for (const w of corpus) m.set(w.word.toLowerCase(), w);
    return m;
  }, [corpus]);

  const corpusBySlug = useMemo(() => {
    const m = new Map();
    for (const w of corpus) m.set(w.slug, w);
    return m;
  }, [corpus]);

  const regions = useMemo(() => {
    const s = new Set(corpus.map((w) => w.region).filter(Boolean));
    const ordered = [
      "All",
      "East Anglia & Essex",
      "Scots",
      "Northern England",
      "London & South-East",
      "West Country & Cornwall",
      "Yorkshire",
      "Lancashire & North-West",
      "Midlands",
      "Wales & Marches",
      "Ireland (Hiberno-English)",
      "Maritime / Coastal",
      "Provincial England (Unspecified)",
      "General English",
    ];
    return ordered.filter((r) => r === "All" || s.has(r));
  }, [corpus]);

  const semanticFields = useMemo(() => {
    const s = new Set(corpus.map((w) => w.semanticField).filter(Boolean));
    return ["All", ...[...s].sort()];
  }, [corpus]);

  const searchIndex = useMemo(() => buildSearchIndex(corpus), [corpus]);

  const results = useMemo(
    () =>
      searchLexicon(corpus, searchIndex, query, {
        period,
        region,
        field,
        usageStatus,
        preferLiving,
        onlyQuoted,
      }),
    [corpus, searchIndex, query, period, region, field, usageStatus, preferLiving, onlyQuoted]
  );

  const stats = useMemo(() => {
    let attested = 0;
    let dialectal = 0;
    let curated = 0;
    let regional = 0;
    let witnesses = 0;
    for (const w of corpus) {
      if (w.attestationStatus === "Attested") attested += 1;
      else if (w.attestationStatus === "Dialectal / Regional") dialectal += 1;
      else curated += 1;
      if (w.region && w.region !== "General English") regional += 1;
      if (w.secondaryWitnesses?.length) witnesses += w.secondaryWitnesses.length;
    }
    return { total: corpus.length, attested, dialectal, curated, regional, witnesses };
  }, [corpus]);

  const illuminatedList = useMemo(
    () => Object.values(illuminatedMap || {}),
    [illuminatedMap]
  );

  // Balanced stratified Random Folio across periods and regions
  const encounterRandom = useCallback(() => {
    if (!corpus.length) return;
    const basePool = preferLiving
      ? corpus.filter((w) => w.slug !== selected?.slug && w.recoverability === "high")
      : corpus.filter((w) => w.slug !== selected?.slug);
    const pool = basePool.length > 20 ? basePool : corpus;
    const buckets = new Map();
    for (const w of pool) {
      const k = w.region !== "General English" ? `R:${w.region}` : `P:${w.period}`;
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(w);
    }
    const keys = [...buckets.keys()];
    const chosenBucket = buckets.get(keys[Math.floor(Math.random() * keys.length)]);
    const pick = chosenBucket[Math.floor(Math.random() * chosenBucket.length)];
    if (pick) selectWord(pick);
  }, [corpus, selected, preferLiving, selectWord]);

  const toggleSave = useCallback(
    (word) => {
      const key = word.toLowerCase();
      setCommonplace((prev) => {
        const nextEntries = { ...prev.entries };
        if (nextEntries[key]) {
          delete nextEntries[key];
          showToast(`Removed “${word}” from Commonplace Book`);
        } else {
          nextEntries[key] = {
            word,
            heading: "Unfiled",
            note: "",
            savedAt: new Date().toISOString(),
          };
          showToast(`Saved “${word}” to Commonplace Book`);
        }
        return { ...prev, entries: nextEntries };
      });
    },
    [showToast]
  );

  const updateCommonplaceEntry = useCallback((word, patch) => {
    const key = word.toLowerCase();
    setCommonplace((prev) => {
      const existing = prev.entries[key] || {
        word,
        heading: "Unfiled",
        note: "",
        savedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        entries: { ...prev.entries, [key]: { ...existing, ...patch } },
      };
    });
  }, []);

  const removeCommonplaceEntry = useCallback((word) => {
    const key = word.toLowerCase();
    setCommonplace((prev) => {
      const next = { ...prev.entries };
      delete next[key];
      return { ...prev, entries: next };
    });
  }, []);

  const addCommonplaceHeading = useCallback((heading) => {
    setCommonplace((prev) => {
      if (prev.headings.includes(heading)) return prev;
      return { ...prev, headings: [...prev.headings, heading] };
    });
  }, []);

  const savedKey = selected ? selected.word.toLowerCase() : null;
  const savedItem = savedKey ? commonplace.entries[savedKey] : null;
  const commonplaceCount = Object.keys(commonplace.entries).length;

  const currentIlluminated = selected
    ? illuminatedMap[selected.word.toLowerCase()] || illuminatedMap[selected.slug] || null
    : null;

  const neighbours = useMemo(() => {
    if (!selected?.related?.length) return [];
    return selected.related
      .map((rel) => {
        const entry =
          corpusBySlug.get(rel.slug) || corpusByWord.get(rel.word?.toLowerCase());
        return entry ? { entry, reason: rel.reason } : null;
      })
      .filter(Boolean)
      .slice(0, 3);
  }, [selected, corpusBySlug, corpusByWord]);

  const activeFilterCount =
    (period !== "All" ? 1 : 0) +
    (region !== "All" ? 1 : 0) +
    (field !== "All" ? 1 : 0) +
    (usageStatus !== "All" ? 1 : 0) +
    (onlyQuoted ? 1 : 0);

  const openFilmPlayer = useCallback((spec) => {
    setFilmsOpen(false);
    setActiveFilm(spec);
  }, []);

  if (loading) {
    return (
      <div className="folio-wrap" style={{ paddingBlock: "22vh", textAlign: "center" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 40, letterSpacing: "-1px" }}>
          Glimrede
        </div>
        <div className="cap" style={{ marginTop: 10 }}>
          Opening archival folio…
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="folio-wrap" style={{ paddingBlock: "20vh", textAlign: "center" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 34 }}>Glimrede</div>
        <p style={{ color: "var(--rust)", fontSize: 20 }}>
          Could not open the archival lexicon: {loadError}
        </p>
      </div>
    );
  }

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  return (
    <div className={pinnedIndex && tab === "lexicon" ? "folio-wrap with-pinned" : "folio-wrap"}>
      {/* Optional Pinned Index Sidebar (only when reader opts in via Search Dialog) */}
      {pinnedIndex && tab === "lexicon" && (
        <aside className="pinned-index" aria-label="Pinned lexicon index">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="cap">Index · {results.length.toLocaleString()}</span>
            <button
              type="button"
              className="notes-pill-btn"
              onClick={() => setPinnedIndex(false)}
            >
              Unpin
            </button>
          </div>
          <input
            type="search"
            className="dialog-search-input"
            style={{ fontSize: 19, padding: "8px 0", margin: "8px 0 4px" }}
            placeholder="Filter words…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter pinned lexicon index"
          />
          <div className="pinned-list">
            {results.slice(0, 120).map((item) => (
              <button
                key={item.slug}
                type="button"
                className={`pinned-item ${selected?.slug === item.slug ? "active" : ""}`}
                onClick={() => selectWord(item)}
              >
                <span>{item.word}</span>
                <span style={{ font: "italic 14px var(--font-display)", color: "var(--muted)" }}>
                  {item.partOfSpeech}
                </span>
              </button>
            ))}
          </div>
        </aside>
      )}

      <div style={{ minWidth: 0 }}>
        {/* ── Astra 100px Double-Rule Masthead ──────────────────────────────── */}
        <header className="folio-header">
          <button
            type="button"
            className="folio-brand"
            onClick={() => {
              setTab("lexicon");
              closeBrowseMenu();
            }}
            aria-label="Glimrede home"
          >
            <BrandSunburst />
            <span>Glimrede</span>
          </button>

          <nav className="folio-nav" aria-label="Primary">
            <button
              type="button"
              className={tab === "lexicon" ? "active" : ""}
              onClick={() => {
                closeBrowseMenu();
                if (tab !== "lexicon") {
                  setTab("lexicon");
                } else {
                  setSearchFocusFilter(false);
                  setSearchOpen(true);
                }
              }}
            >
              Lexicon
            </button>

            <details className="browse-menu" ref={browseDetailsRef}>
              <summary
                className={
                  tab === "bringing-back" || tab === "dialect" || tab === "strata" || tab === "almanac"
                    ? "active"
                    : ""
                }
              >
                <span>Browse</span>
                <svg className="icon-svg" viewBox="0 0 24 24" style={{ width: 14, height: 14 }}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="browse-popover">
                <button
                  type="button"
                  onClick={() => {
                    setTab("bringing-back");
                    closeBrowseMenu();
                  }}
                >
                  <span>Worth Bringing Back</span>
                  <small>Curated</small>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("dialect");
                    closeBrowseMenu();
                  }}
                >
                  <span>Dialect Atlas</span>
                  <small>{stats.regional.toLocaleString()}</small>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("strata");
                    closeBrowseMenu();
                  }}
                >
                  <span>Historical Strata</span>
                  <small>{stats.total.toLocaleString()}</small>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("almanac");
                    closeBrowseMenu();
                  }}
                >
                  <span>Almanac &amp; Provenance</span>
                  <small>Edition</small>
                </button>
              </div>
            </details>

            <button
              type="button"
              onClick={() => {
                closeBrowseMenu();
                setFilmsOpen(true);
              }}
            >
              Illuminated folios
            </button>

            <button
              type="button"
              className={tab === "commonplace" ? "active" : ""}
              onClick={() => {
                closeBrowseMenu();
                setTab("commonplace");
              }}
            >
              <span>Commonplace</span>
              {commonplaceCount > 0 && <em>{commonplaceCount}</em>}
            </button>

            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme((t) => (t === "night" ? "day" : "night"))}
              aria-label={theme === "night" ? "Switch to daylight paper" : "Switch to night reading"}
              title={theme === "night" ? "Daylight paper" : "Night reading"}
            >
              {theme === "night" ? (
                <svg className="icon-svg" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              ) : (
                <svg className="icon-svg" viewBox="0 0 24 24">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                </svg>
              )}
            </button>
          </nav>
        </header>

        {/* ── Search Strip (.folio-bar) ─────────────────────────────────────── */}
        {tab === "lexicon" && (
          <div className="folio-bar">
            <button
              type="button"
              className="bar-search-btn"
              onClick={() => {
                setSearchFocusFilter(false);
                setSearchOpen(true);
              }}
            >
              <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span>
                {query
                  ? `Showing “${query}” (${results.length.toLocaleString()})`
                  : "Find a word or describe a feeling…"}
              </span>
              <kbd className="bar-kbd">/</kbd>
            </button>

            <div className="bar-tools">
              <button
                type="button"
                onClick={() => {
                  setSearchFocusFilter(true);
                  setSearchOpen(true);
                }}
              >
                <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                <span>
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </button>

              <button type="button" onClick={encounterRandom}>
                <svg className="icon-svg" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
                <span>Surprise me</span>
              </button>
            </div>
          </div>
        )}

        {/* ── Primary Lexicon Reading Spread ────────────────────────────────── */}
        {tab === "lexicon" && selected && (
          <>
            <SpecimenPlate
              entry={selected}
              illuminatedSpec={currentIlluminated}
              isSaved={Boolean(savedItem)}
              onToggleSave={() => toggleSave(selected.word)}
              onOpenNotes={() => setNotesOpen(true)}
              onPlayFilm={() => currentIlluminated && openFilmPlayer(currentIlluminated)}
              onExploreFilms={() => setFilmsOpen(true)}
              onFilterField={(sf) => {
                setField(sf);
                setPeriod("All");
                setRegion("All");
                setQuery("");
                setSearchFocusFilter(false);
                setSearchOpen(true);
              }}
              onFilterPeriod={(p) => {
                setPeriod(p);
                setField("All");
                setRegion("All");
                setQuery("");
                setSearchFocusFilter(false);
                setSearchOpen(true);
              }}
              onFilterRegion={(r) => {
                setRegion(r);
                setPeriod("All");
                setField("All");
                setQuery("");
                setSearchFocusFilter(false);
                setSearchOpen(true);
              }}
            />

            {/* Subtle Wander Trail */}
            {wanderTrail.length > 1 && (
              <nav className="wander-strip" aria-label="Wander trail">
                <span>Wander:</span>
                {wanderTrail.map((step, idx) => (
                  <React.Fragment key={`${step.slug}-${idx}`}>
                    {idx > 0 && <span aria-hidden="true">→</span>}
                    {idx === wanderTrail.length - 1 ? (
                      <span className="wander-cur">{step.word}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const entry = corpusBySlug.get(step.slug);
                          if (entry) selectWord(entry);
                        }}
                      >
                        {step.word}
                      </button>
                    )}
                  </React.Fragment>
                ))}
                <button
                  type="button"
                  className="wander-clear"
                  onClick={() =>
                    setWanderTrail([{ slug: selected.slug, word: selected.word }])
                  }
                >
                  Clear
                </button>
              </nav>
            )}

            {/* Further Wanderings (Astra 3-Column Strip) */}
            <section aria-label="Further wanderings">
              <div className="wanderings-heading">
                <span className="cap">Further wanderings</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchFocusFilter(false);
                    setSearchOpen(true);
                  }}
                >
                  Browse all →
                </button>
              </div>
              {neighbours.length > 0 ? (
                <div className="wanderings-grid">
                  {neighbours.map(({ entry, reason }) => (
                    <button
                      key={entry.slug}
                      type="button"
                      className="wandering-card"
                      onClick={() => selectWord(entry)}
                    >
                      <strong>{entry.word}</strong>
                      <span className="wandering-arrow" aria-hidden="true">
                        →
                      </span>
                      {reason && <span className="wandering-reason">{reason}</span>}
                      <span className="wandering-gloss">
                        {entry.definition.length > 96
                          ? entry.definition.slice(0, 96).replace(/\s+\S*$/, "") + "…"
                          : entry.definition}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p style={{ padding: "20px 0", font: "italic 19px var(--font-display)", color: "var(--muted)" }}>
                  No close lexical neighbours recorded for this specimen. Try{" "}
                  <button
                    type="button"
                    onClick={encounterRandom}
                    style={{ textDecoration: "underline", color: "var(--rust)" }}
                  >
                    wandering to another folio
                  </button>
                  .
                </p>
              )}
            </section>
          </>
        )}

        {/* ── Progressive Sub-Views (Preserving Complete Production Features) ── */}
        {tab !== "lexicon" && (
          <div className="folio-subpage">
            {selected && (
              <button
                type="button"
                className="subpage-return"
                onClick={() => setTab("lexicon")}
              >
                ← Return to “{selected.word}”
              </button>
            )}

            {tab === "bringing-back" && (
              <WorthBringingBackView
                onOpenInLexicon={(word) => {
                  const found = corpusByWord.get(word.toLowerCase());
                  if (found) selectWord(found);
                  else {
                    setQuery(word);
                    setTab("lexicon");
                    setSearchOpen(true);
                  }
                }}
              />
            )}

            {tab === "dialect" && (
              <DialectMapView
                corpus={corpus}
                onPickWord={selectWord}
                onOpenRegion={(r) => {
                  setRegion(r);
                  setPeriod("All");
                  setField("All");
                  setQuery("");
                  setTab("lexicon");
                  setSearchFocusFilter(false);
                  setSearchOpen(true);
                }}
              />
            )}

            {tab === "strata" && (
              <StrataView
                corpus={corpus}
                onPickWord={selectWord}
                onFilterPeriod={(p) => {
                  setPeriod(p);
                  setRegion("All");
                  setField("All");
                  setQuery("");
                  setTab("lexicon");
                  setSearchFocusFilter(false);
                  setSearchOpen(true);
                }}
                onFilterField={(f) => {
                  setField(f);
                  setPeriod("All");
                  setRegion("All");
                  setQuery("");
                  setTab("lexicon");
                  setSearchFocusFilter(false);
                  setSearchOpen(true);
                }}
              />
            )}

            {tab === "commonplace" && (
              <CommonplaceView
                commonplace={commonplace}
                corpusByWord={corpusByWord}
                onPickWord={selectWord}
                onUpdateEntry={updateCommonplaceEntry}
                onRemoveEntry={removeCommonplaceEntry}
                onAddHeading={addCommonplaceHeading}
                onToast={showToast}
              />
            )}

            {tab === "almanac" && <AlmanacColophonView stats={stats} />}
          </div>
        )}

        {/* ── Discreet Strange Instruments Press Footer ─────────────────────── */}
        <footer className="folio-footer">
          <div>
            Glimrede · {stats.total.toLocaleString()} verified specimens ·{" "}
            <a
              href="https://strangeinstruments.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
            >
              Strange Instruments Press
            </a>
          </div>
          <div className="footer-links">
            <a
              href="https://strangeinstruments.github.io/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Public Exhibition
            </a>
            <a
              href="https://ko-fi.com/brack6"
              target="_blank"
              rel="noopener noreferrer"
            >
              Support on Ko-fi
            </a>
            <a
              href="https://github.com/brack-6/glimrede/issues/new?title=Editorial%20correction%20%2F%20suggestion"
              target="_blank"
              rel="noopener noreferrer"
            >
              Suggest a correction
            </a>
            <button type="button" onClick={() => setAboutOpen(true)}>
              About this edition
            </button>
          </div>
        </footer>
      </div>

      {/* ── Search & Filter Modal ─────────────────────────────────────────── */}
      <SearchDialog
        open={searchOpen}
        focusFilter={searchFocusFilter}
        query={query}
        onQueryChange={setQuery}
        period={period}
        onPeriodChange={setPeriod}
        periods={PERIODS}
        region={region}
        onRegionChange={setRegion}
        regions={regions}
        field={field}
        onFieldChange={setField}
        fields={semanticFields}
        usageStatus={usageStatus}
        onUsageStatusChange={setUsageStatus}
        usageStatuses={USAGE_STATUSES}
        preferLiving={preferLiving}
        onPreferLivingChange={setPreferLiving}
        onlyQuoted={onlyQuoted}
        onOnlyQuotedChange={setOnlyQuoted}
        pinnedIndex={pinnedIndex}
        onTogglePinnedIndex={() => setPinnedIndex((p) => !p)}
        results={results}
        onSelectWord={selectWord}
        onClose={() => setSearchOpen(false)}
      />

      {/* ── Word Notes / Scholarly Apparatus Modal ────────────────────────── */}
      {notesOpen && selected && (
        <WordNotesDialog
          entry={selected}
          savedItem={savedItem}
          headings={commonplace.headings}
          onClose={() => setNotesOpen(false)}
          onToggleSave={() => toggleSave(selected.word)}
          onUpdateMarginalia={(patch) => updateCommonplaceEntry(selected.word, patch)}
          onToast={showToast}
        />
      )}

      {/* ── Illuminated Folios Gallery Modal ──────────────────────────────── */}
      <FolioDialog
        open={filmsOpen}
        ariaLabel="Illuminated folios"
        onClose={() => setFilmsOpen(false)}
      >
        <div className="dialog-head">
          <h2>Illuminated folios</h2>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close"
            onClick={() => setFilmsOpen(false)}
          >
            ✕
          </button>
        </div>
        <p style={{ marginTop: 0, font: "italic 20px/1.4 var(--font-display)", color: "var(--muted)" }}>
          Original animated miniature folios with sound, by Astra. Audio plays only upon your interaction.
        </p>
        <div style={{ display: "grid", gap: 16, marginTop: 18 }}>
          {illuminatedList.map((spec) => (
            <div
              key={spec.word}
              style={{
                display: "flex",
                gap: 18,
                alignItems: "center",
                paddingTop: 16,
                borderTop: "1px solid var(--rule)",
                flexWrap: "wrap",
              }}
            >
              <img
                src={spec.poster}
                alt={spec.alt || spec.word}
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  objectFit: "cover",
                  boxShadow: "0 0 0 1px var(--ink)",
                }}
              />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="cap">{spec.folioLabel}</div>
                <div style={{ font: "400 32px/1.05 var(--font-display)", marginTop: 2 }}>
                  {spec.word}
                </div>
                <div style={{ font: "italic 17px/1.3 var(--font-display)", color: "var(--muted)" }}>
                  {spec.caption}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn-save-book"
                  style={{ padding: "9px 14px" }}
                  onClick={() => openFilmPlayer(spec)}
                >
                  Play film
                </button>
                <button
                  type="button"
                  className="notes-pill-btn"
                  onClick={() => {
                    const found = corpusByWord.get(spec.word.toLowerCase());
                    if (found) selectWord(found);
                    setFilmsOpen(false);
                  }}
                >
                  Open folio
                </button>
              </div>
            </div>
          ))}
        </div>
      </FolioDialog>

      {/* ── Illuminated Film Player Modal ─────────────────────────────────── */}
      <FolioDialog
        open={Boolean(activeFilm)}
        ariaLabel={activeFilm ? `Illuminated film for ${activeFilm.word}` : "Illuminated film"}
        className="film-dialog"
        onClose={() => setActiveFilm(null)}
      >
        {activeFilm && (
          <>
            <div className="dialog-head">
              <div>
                <div className="cap">{activeFilm.folioLabel}</div>
                <h2>{activeFilm.word}</h2>
              </div>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close"
                onClick={() => setActiveFilm(null)}
              >
                ✕
              </button>
            </div>
            <video
              ref={videoRef}
              key={activeFilm.video}
              src={activeFilm.video}
              poster={activeFilm.poster}
              className="film-player-video"
              controls
              playsInline
              autoPlay={!prefersReducedMotion}
              muted={false}
            />
            <p
              style={{
                margin: "12px 0 0",
                font: "italic 18px/1.35 var(--font-display)",
                color: "var(--muted)",
              }}
            >
              {activeFilm.caption}
              {prefersReducedMotion &&
                " (Reduced motion detected — press play when ready.)"}
            </p>
          </>
        )}
      </FolioDialog>

      {/* ── About / Colophon Modal ────────────────────────────────────────── */}
      <FolioDialog
        open={aboutOpen}
        ariaLabel="About Glimrede"
        onClose={() => setAboutOpen(false)}
      >
        <div className="dialog-head">
          <h2>About Glimrede</h2>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close"
            onClick={() => setAboutOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="notes-block" style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
          <p>
            <strong>Glimrede</strong> is an offline-first illustrated dictionary of{" "}
            {stats.total.toLocaleString()} forgotten, regional, and recoverable English
            words — including {stats.regional.toLocaleString()} regionally attested
            specimens and {stats.witnesses.toLocaleString()} cross-dictionary historical
            witnesses — published by <strong>Strange Instruments Press</strong>.
          </p>
          <p>
            Every entry preserves its original source passage and verification tier
            independently of modern editorial notes. No historical attestation is
            fabricated; entries failing integrity checks remain quarantined.
          </p>
          <p>
            Visual design and animated illuminated folios by Astra. Set in self-hosted{" "}
            <a
              href="./fonts/OFL.txt"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--rust)" }}
            >
              Cormorant Garamond (SIL Open Font License)
            </a>
            .
          </p>
        </div>
        <div className="notes-actions-grid">
          <button
            type="button"
            className="notes-pill-btn"
            onClick={() => {
              setAboutOpen(false);
              setTab("almanac");
            }}
          >
            Read full Almanac &amp; Provenance
          </button>
          <a
            className="notes-pill-btn"
            href="https://github.com/brack-6/glimrede"
            target="_blank"
            rel="noopener noreferrer"
          >
            Source on GitHub ↗
          </a>
        </div>
      </FolioDialog>

      {toast && (
        <div className="folio-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
