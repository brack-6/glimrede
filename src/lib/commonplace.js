// Personal Commonplace Book persistence, migration from v1 hoard, and Markdown/JSON export.

const STORAGE_KEY = "glimrede-commonplace-v2";
const LEGACY_HOARD_KEY = "glimrede-saved-words";

export const DEFAULT_HEADINGS = [
  "Unfiled",
  "Weather & Light",
  "Inner States",
  "For Writing",
  "Curiosities",
];

export function loadCommonplace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.entries) return parsed;
    }
    // Migrate legacy v1 hoard if present
    const legacy = localStorage.getItem(LEGACY_HOARD_KEY);
    if (legacy) {
      const words = JSON.parse(legacy);
      if (Array.isArray(words) && words.length > 0) {
        const entries = {};
        for (const w of words) {
          entries[w.toLowerCase()] = {
            word: w,
            heading: "Unfiled",
            note: "",
            savedAt: new Date().toISOString(),
          };
        }
        return { headings: [...DEFAULT_HEADINGS], entries };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { headings: [...DEFAULT_HEADINGS], entries: {} };
}

export function saveCommonplace(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function exportCommonplaceMarkdown(commonplace, corpusByWord) {
  const grouped = {};
  for (const item of Object.values(commonplace.entries)) {
    const h = item.heading || "Unfiled";
    if (!grouped[h]) grouped[h] = [];
    grouped[h].push(item);
  }

  const lines = [
    "# Glimrede — Personal Commonplace Book",
    "",
    `_Exported ${new Date().toISOString().slice(0, 10)} · ${Object.keys(commonplace.entries).length} entries_`,
    "",
  ];

  for (const [heading, items] of Object.entries(grouped)) {
    lines.push(`## ${heading}`, "");
    for (const item of items.sort((a, b) => a.word.localeCompare(b.word))) {
      const entry = corpusByWord.get(item.word.toLowerCase());
      if (!entry) {
        lines.push(`- **${item.word}**`);
        if (item.note) lines.push(`  - _Marginalia:_ ${item.note}`);
        continue;
      }
      const meta = [entry.period, entry.partOfSpeech, entry.attestationStatus].filter(Boolean).join(" · ");
      lines.push(`### ${entry.word}`);
      lines.push(`_${meta}_`);
      lines.push("");
      lines.push(entry.definition);
      if (entry.etymology) {
        lines.push("", `**Etymology:** ${entry.etymology}`);
      }
      if (entry.attestations?.[0]) {
        const a = entry.attestations[0];
        const cite = [a.author, a.work, a.date].filter(Boolean).join(", ");
        lines.push("", `> “${a.quote}”${cite ? ` — ${cite}` : ""}`);
      }
      if (item.note) {
        lines.push("", `**Personal Marginalia:** ${item.note}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}
