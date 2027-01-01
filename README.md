# Glimrede — An Archival Lexicon of Lost Language

> *An offline-first lexicographical instrument for recovering lost vocabulary, forgotten distinctions in human experience, historical etymologies, and primary-source attestations.*  
> **A Strange Instruments Release (v2.0 · The Folio Edition)**

## What Glimrede Is

Glimrede v2 resurrects and substantially expands the original Glimrede thesaurus (recovered from GitHub, Brack-Hive, and Brack-Base; see [docs/PROVENANCE.md](docs/PROVENANCE.md)) into an enduring, offline-first archival instrument:

- **1,133 Historically Curated Specimens** — preserving all 534 original Glimrede v1 entries and expanding them with Public Domain Old English entries from **Bosworth–Toller (*An Anglo-Saxon Dictionary*, 1898)** (including *Exeter Book* and *Beowulf* vocabulary) and verified `[Obs.]` / `[Archaic]` entries with authentic literary quotations from **Webster's Revised Unabridged Dictionary (1913)**.
- **Rigorous Epistemic Boundaries** — every specimen explicitly distinguishes **Attested** vocabulary, **Dialectal / Regional** usage, and **Curated (Secondary)** entries, marks reconstructed Old/Middle English pronunciations (`*`), and strictly separates primary historical quotations from modern editorial commentary (*Modern Gloss & Nuance*) and contemporary illustrative sentences.
- **Offline-First Reverse Semantic Inquiry** — describe a feeling, weather, sensation, or situation (e.g., *"warmth of the sun in winter"*, *"wind rustling through leaves"*, *"lying awake before dawn with worry"*) using a zero-API, client-side BM25 + experiential concept-cluster engine.
- **Semantic Neighbourhoods & Historical Strata** — wander between related headwords by shared semantic field and conceptual proximity, or browse chronologically across six historical strata (*Old English* through *Regional & Dialectal*).
- **Personal Commonplace Book** — gather headwords under custom headings, write personal marginalia, and export as Markdown, JSON backup, or print-ready monograph.
- **Individually Shareable Archival Specimens** — every headword has a permalink (`#word/<slug>`) and exports as a museum-grade **Vector SVG** or **High-DPI PNG** Specimen Plate.

## Running Locally

```bash
npm install
npm run dev
```

To rebuild the verified lexicon from the open-licensed historical datasets:

```bash
npm run build:lexicon
```

To build the static, 100% offline-capable production bundle:

```bash
npm run build
```

## Companion Publishing & Cinema

- **The Glimrede Almanac:** Seasonal print chapbooks, specimen card sets, and archival plates — see [docs/GLIMREDE_ALMANAC.md](docs/GLIMREDE_ALMANAC.md).
- **Bloodshot Word-Film Studies:** Independent deterministic miniature films rendered in Bloodshot (beginning with `apricity`) — see [docs/BLOODSHOT_STUDY.md](docs/BLOODSHOT_STUDY.md).
- **Data Provenance & Licenses:** [LICENSES-DATA.md](LICENSES-DATA.md).
