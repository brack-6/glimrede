// Glimrede v3 Offline-First Reverse Semantic Discovery Engine
// Combines Unicode diacritic folding, BM25-style IDF weighting, whole-word
// synonym/hypernym bridging for unfamiliar natural-language enquiries,
// experiential concept clusters, and an optional "Recoverable Living English" preference.

const STOP_WORDS = new Set([
  "a", "an", "the", "of", "in", "on", "at", "to", "for", "from", "by", "with",
  "about", "into", "through", "during", "before", "after", "above", "below",
  "between", "under", "again", "further", "then", "once", "here", "there",
  "when", "where", "why", "how", "all", "any", "both", "each", "few", "more",
  "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same",
  "so", "than", "too", "very", "can", "will", "just", "should", "now", "that",
  "this", "these", "those", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "but", "and", "or", "if", "as",
  "until", "while", "what", "which", "who", "whom", "whose", "like",
  "off", "out", "up", "down", "back", "away", "over", "near", "far",
  "something", "someone", "anyone", "person", "people", "thing", "things",
  "feeling", "feel", "feels", "sense", "state", "quality", "word", "kind",
  "way", "one", "you", "your", "it", "its", "their", "them", "they",
  "make", "makes", "making", "get", "getting", "become", "becoming",
]);

// General-purpose lexical synonym & conceptual bridge for unfamiliar natural-language enquiries
// (operates independently of handcrafted clusters)
const SYNONYM_BRIDGE = {
  ward: ["avert", "protect", "guard", "shield", "defend", "charm", "talisman", "apotropaic"],
  warding: ["avert", "protect", "guard", "apotropaic", "evil", "charm"],
  evil: ["malice", "harm", "ill", "misfortune", "wicked", "malevolent", "curse", "baneful"],
  luck: ["fortune", "fate", "chance", "omen", "misfortune", "hap"],
  alley: ["lane", "passage", "footpath", "alleyway", "path", "ginnel", "loke", "snicket", "twitten", "jitty"],
  alleyway: ["lane", "passage", "footpath", "ginnel", "loke", "snicket", "twitten", "jitty"],
  lane: ["alley", "path", "driftway", "loke", "footpath", "way"],
  drizzle: ["mist", "rain", "shower", "mizzle", "smirr", "damp", "fog"],
  rain: ["drizzle", "mist", "shower", "mizzle", "smirr", "wet", "downpour", "soak", "drookit"],
  cold: ["chill", "frost", "shiver", "nesh", "wintry", "bleak", "nip", "icy", "freeze"],
  warmth: ["warm", "sun", "sunlight", "apricity", "glow", "hearth", "cozy", "snug"],
  winter: ["frost", "snow", "cold", "wintry", "ice", "apricity", "bleak", "chill"],
  sunlight: ["sun", "sunshine", "warmth", "ray", "beam", "gleam", "apricity"],
  dusk: ["twilight", "gloaming", "dimpsy", "evening", "half-light", "crepuscular", "sunset"],
  twilight: ["dusk", "gloaming", "dimpsy", "evening", "crepuscular", "owl-light"],
  darkness: ["dark", "mirk", "murk", "gloom", "shadow", "night", "tenebrous", "blackness"],
  embarrass: ["shame", "blush", "awkward", "bashful", "sheepish", "discomfit", "abashed", "fluster"],
  embarrassment: ["shame", "blush", "awkward", "bashful", "discomfit", "abashed"],
  awkward: ["clumsy", "ungainly", "bashful", "gauche", "embarrass", "cack-handed", "gawky"],
  nonsense: ["rubbish", "drivel", "blather", "haver", "codswallop", "balderdash", "twaddle", "foolish"],
  gossip: ["chatter", "tattle", "prattle", "rumour", "talk", "clack", "claver"],
  sulky: ["sullen", "moody", "petulant", "mardy", "pout", "gloomy", "peevish", "morose"],
  sullen: ["sulky", "moody", "mardy", "morose", "gloomy", "peevish", "dour"],
  tired: ["weary", "exhausted", "fatigue", "torpor", "languor", "spent", "jaded", "listless"],
  exhaustion: ["weary", "torpor", "acedia", "adust", "languor", "fatigue", "spent"],
  melancholy: ["sorrow", "grief", "sadness", "gloom", "dole", "weltschmerz", "acedia", "dejection"],
  sorrow: ["grief", "melancholy", "woe", "dole", "lament", "rue", "mourn"],
  disgust: ["revulsion", "scunner", "loathing", "aversion", "distaste", "nausea"],
  tangle: ["knot", "muddle", "fankle", "snarl", "entangle", "perplex", "confusion"],
  wander: ["roam", "stray", "ramble", "stravaig", "stroll", "drift", "errant", "wayfarer"],
  embrace: ["hug", "cuddle", "cwtch", "affection", "warmth", "shelter"],
  child: ["bairn", "boy", "girl", "infant", "youth", "urchin", "mawther", "brat"],
  friend: ["companion", "neighbour", "bor", "mate", "comrade", "fellow", "crony"],
  harvest: ["corn", "grain", "autumn", "supper", "feast", "horkey", "glean", "reap"],
  snail: ["dodman", "shell", "slow", "slug"],
  wind: ["breeze", "gale", "gust", "airt", "sough", "psithurism", "bluster", "draught"],
  leaves: ["foliage", "rustle", "psithurism", "branches", "trees", "whisper"],
  rustling: ["whisper", "murmur", "sough", "susurrus", "psithurism", "leaves"],
  sleepless: ["insomnia", "awake", "vigil", "uhtcearu", "dawn", "restless", "worry"],
  boast: ["brag", "vaunt", "swagger", "pompous", "bluster", "rodomontade"],
  pretentious: ["pompous", "grandiose", "affected", "ultracrepidarian", "pedantic"],
  dither: ["faff", "hesitate", "vacillate", "fuss", "dawdle", "delay", "shilly-shally"],
  pleasure: ["delight", "joy", "mirth", "bliss", "chuffed", "gladness", "relish"],
  scent: ["smell", "aroma", "fragrance", "odour", "petrichor", "earth"],
  pale: ["wan", "sickly", "peely-wally", "pallid", "ashen", "blanched"],
  ageing: ["old", "elderly", "aged", "grey", "wither", "declining", "senescent"],
  craft: ["skill", "handiwork", "loom", "weave", "joinery", "smith", "artisan", "tool"],
  domestic: ["hearth", "kitchen", "household", "home", "cupboard", "ambry", "supper", "fireside"],
};

export const EXAMPLE_INQUIRIES = [
  "warmth of the sun in winter",
  "warding off evil or bad luck",
  "wind rustling through leaves",
  "narrow lane or alley between walls",
  "sensitive to cold weather",
  "fine mist-like rain that soaks",
  "dithering and fussing before starting",
  "talking pompous nonsense",
];

export function foldDiacritics(str = "") {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "ae")
    .replace(/þ/g, "th")
    .replace(/ð/g, "d")
    .replace(/œ/g, "oe");
}

export function normalizeToken(raw) {
  let t = foldDiacritics(raw).toLowerCase().replace(/[^a-z'-]/g, "").replace(/^'+|'+$/g, "");
  if (t.length <= 3) return t;
  // Careful English suffix normalization — never reduce a noun like "offing" to preposition "off"
  if (t.endsWith("iness") && t.length > 7) t = t.slice(0, -5) + "y";
  else if (t.endsWith("ing") && t.length > 6) t = t.slice(0, -3);
  else if (t.endsWith("ied") && t.length > 5) t = t.slice(0, -3) + "y";
  else if (t.endsWith("ed") && t.length > 5) t = t.slice(0, -2);
  else if (t.endsWith("ies") && t.length > 5) t = t.slice(0, -3) + "y";
  else if (t.endsWith("es") && t.length > 5 && !t.endsWith("ses")) t = t.slice(0, -2);
  else if (t.endsWith("s") && t.length > 4 && !t.endsWith("ss") && !t.endsWith("us")) t = t.slice(0, -1);
  else if (t.endsWith("ly") && t.length > 5 && t !== "lightly") t = t.slice(0, -2);
  return t;
}

export function tokenize(text) {
  if (!text) return [];
  const folded = foldDiacritics(text).toLowerCase();
  const raw = folded.split(/[\s,.;:!?()[\]"“”‘’/—–-]+/);
  const out = [];
  for (const r of raw) {
    const clean = r.replace(/[^a-z'-]/g, "");
    if (!clean || clean.length < 2 || STOP_WORDS.has(clean)) continue;
    out.push(clean);
    const stem = normalizeToken(clean);
    if (stem && stem !== clean && stem.length >= 3 && !STOP_WORDS.has(stem)) {
      out.push(stem);
    }
  }
  return out;
}

export function buildSearchIndex(corpus) {
  const docFreq = new Map();
  const docs = corpus.map((entry, idx) => {
    const wordTokens = new Set(tokenize(entry.word + " " + (entry.variants || []).join(" ")));
    const defTokens = new Set(tokenize(entry.definition));
    const noteTokens = new Set(tokenize(entry.modernNote || ""));
    const etyTokens = new Set(tokenize(entry.etymology || ""));
    const tagTokens = new Set(
      tokenize(
        (entry.semanticTags || []).join(" ") +
          " " +
          (entry.semanticField || "") +
          " " +
          (entry.region || "")
      )
    );
    const quoteTokens = new Set(
      tokenize(
        (entry.attestations || []).map((a) => a.quote).join(" ") +
          " " +
          (entry.editorialUsage || "")
      )
    );

    const allTokens = new Set([
      ...wordTokens,
      ...defTokens,
      ...noteTokens,
      ...etyTokens,
      ...tagTokens,
      ...quoteTokens,
    ]);

    for (const tok of allTokens) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }

    return {
      idx,
      wordLower: foldDiacritics(entry.word).toLowerCase(),
      defLower: foldDiacritics(entry.definition || "").toLowerCase(),
      noteLower: foldDiacritics(entry.modernNote || "").toLowerCase(),
      wordTokens,
      defTokens,
      noteTokens,
      etyTokens,
      tagTokens,
      quoteTokens,
      allTokens,
    };
  });

  return { docs, docFreq, totalDocs: corpus.length };
}

export function searchLexicon(corpus, index, query, filters = {}) {
  const {
    period = "All",
    region = "All",
    field = "All",
    usageStatus = "All",
    preferLiving = false,
    onlyQuoted = false,
  } = filters;

  const passesFilters = (w) => {
    if (period !== "All" && w.period !== period) return false;
    if (region !== "All" && w.region !== region) return false;
    if (field !== "All") {
      const fields = w.semanticFields || [w.semanticField];
      if (!fields.includes(field)) return false;
    }
    if (usageStatus !== "All" && w.usageStatus !== usageStatus) return false;
    if (onlyQuoted && (!w.attestations || w.attestations.length === 0)) return false;
    return true;
  };

  const qRaw = (query || "").trim();
  if (!qRaw) {
    let list = corpus.filter(passesFilters);
    if (preferLiving) {
      const rank = { high: 0, medium: 1, archival: 2 };
      list = [...list].sort(
        (a, b) =>
          (rank[a.recoverability] ?? 1) - (rank[b.recoverability] ?? 1) ||
          a.word.localeCompare(b.word)
      );
    }
    return list.map((entry) => ({ entry, score: 0, matchedTerms: [] }));
  }

  const qLower = foldDiacritics(qRaw).toLowerCase();
  const qWords = qLower.split(/[^a-z0-9'-]+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const directTokens = [...new Set(tokenize(qRaw))];

  // Build general-purpose synonym expansion from query words (whole-word lookup only!)
  const synWeights = new Map();
  for (const qw of qWords) {
    const stem = normalizeToken(qw);
    const syns = SYNONYM_BRIDGE[qw] || SYNONYM_BRIDGE[stem] || [];
    for (const s of syns) {
      const fs = foldDiacritics(s).toLowerCase();
      synWeights.set(fs, Math.max(synWeights.get(fs) || 0, 1.0));
      const sn = normalizeToken(fs);
      if (sn && sn.length >= 3 && !STOP_WORDS.has(sn)) {
        synWeights.set(sn, Math.max(synWeights.get(sn) || 0, 0.8));
      }
    }
  }

  // Extract content bigrams for phrase precision (e.g. "bad luck", "winter sun", "cold weather")
  const bigrams = [];
  for (let k = 0; k < qWords.length - 1; k++) {
    bigrams.push(`${qWords[k]} ${qWords[k + 1]}`);
  }

  const N = Math.max(1, index.totalDocs);
  const idf = (tok) => Math.log(1 + N / ((index.docFreq.get(tok) || 0) + 1));

  const results = [];
  for (let i = 0; i < corpus.length; i++) {
    const entry = corpus[i];
    if (!passesFilters(entry)) continue;

    const doc = index.docs[i];
    let score = 0;
    const matchedTerms = new Set();

    // Direct headword match
    if (doc.wordLower === qLower) {
      score += 60;
      matchedTerms.add(entry.word);
    } else if (doc.wordLower.startsWith(qLower) && qLower.length >= 3) {
      score += 26;
      matchedTerms.add(entry.word);
    } else if (qLower.length >= 4 && doc.wordLower.includes(qLower)) {
      score += 14;
      matchedTerms.add(entry.word);
    }

    // Exact full-phrase or bigram matches in definition / modern note
    if (qLower.length >= 5) {
      if (doc.defLower.includes(qLower)) score += 22;
      if (doc.noteLower.includes(qLower)) score += 14;
    }
    for (const bg of bigrams) {
      if (doc.defLower.includes(bg)) score += 9;
      else if (doc.noteLower.includes(bg)) score += 5;
    }

    // Direct query token scoring (BM25-like IDF)
    let directHits = 0;
    for (const tok of directTokens) {
      const wIdf = idf(tok);
      let hit = false;
      if (doc.wordTokens.has(tok)) {
        score += 11 * wIdf;
        hit = true;
      }
      if (doc.defTokens.has(tok)) {
        score += 6.2 * wIdf;
        hit = true;
      }
      if (doc.noteTokens.has(tok)) {
        score += 3.8 * wIdf;
        hit = true;
      }
      if (doc.tagTokens.has(tok)) {
        score += 3.0 * wIdf;
        hit = true;
      }
      if (doc.etyTokens.has(tok)) {
        score += 2.2 * wIdf;
        hit = true;
      }
      if (doc.quoteTokens.has(tok)) {
        score += 1.5 * wIdf;
        hit = true;
      }
      if (hit) {
        directHits += 1;
        matchedTerms.add(tok);
      }
    }

    // Synonym / conceptual bridge scoring
    let synHits = 0;
    for (const [synTok, weight] of synWeights.entries()) {
      if (doc.wordLower === synTok) {
        score += 22 * weight;
        matchedTerms.add(synTok);
        synHits += 1;
      } else if (doc.defTokens.has(synTok)) {
        score += 2.6 * weight * idf(synTok);
        matchedTerms.add(synTok);
        synHits += 1;
      } else if (doc.noteTokens.has(synTok)) {
        score += 1.6 * weight * idf(synTok);
        synHits += 1;
      }
    }

    // Multi-concept coverage multiplier (rewards entries matching several distinct aspects of an enquiry)
    const distinctCoverage = directHits + Math.min(2, synHits * 0.5);
    if (distinctCoverage >= 2) {
      score *= 1 + Math.min(1.1, distinctCoverage * 0.22);
    }

    // Optional Recoverable Living English preference
    if (score > 0 && preferLiving) {
      if (entry.recoverability === "high") score *= 1.32;
      else if (entry.recoverability === "archival") score *= 0.68;
    }

    // Require meaningful threshold (prevents stray single-common-word noise)
    const minScore = directTokens.length >= 3 ? 6.5 : 3.2;
    if (score >= minScore) {
      results.push({
        entry,
        score,
        matchedTerms: [...matchedTerms].slice(0, 4),
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.entry.word.localeCompare(b.entry.word));
  return results;
}
