// Generates archival museum-grade SVG and PNG Word Specimen Plates
// styled after early printed British dictionaries & natural-history plates.

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text, maxChars) {
  if (!text) return [];
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + " " + w).length <= maxChars) {
      current += " " + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildSpecimenSvg(entry) {
  const W = 900;
  const defLines = wrapLines(entry.definition, 64);
  const etyLines = entry.etymology ? wrapLines(entry.etymology, 72).slice(0, 4) : [];
  const firstAtt = entry.attestations && entry.attestations[0];
  const attLines = firstAtt ? wrapLines(`“${firstAtt.quote}”`, 66).slice(0, 4) : [];
  const noteLines = entry.modernNote ? wrapLines(entry.modernNote, 70).slice(0, 4) : [];

  let y = 130;
  const blocks = [];

  // Headword
  blocks.push(
    `<text x="84" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="600" fill="#1b1916">${escapeXml(entry.word)}</text>`
  );
  y += 32;

  // Variants
  if (entry.variants && entry.variants.length > 0) {
    blocks.push(
      `<text x="84" y="${y}" font-family="Georgia, serif" font-style="italic" font-size="18" fill="#6e685e">Forms: ${escapeXml(entry.variants.slice(0, 5).join(", "))}</text>`
    );
    y += 28;
  }

  // Metadata bar
  const pronText = entry.pronunciation?.ipa
    ? `${entry.pronunciation.status === "reconstructed" ? "*" : ""}${entry.pronunciation.ipa}`
    : entry.pronunciation?.respelling
      ? `/${entry.pronunciation.respelling}/`
      : "";
  const metaParts = [
    pronText,
    entry.partOfSpeech,
    entry.period,
    entry.firstAttested ? `first attested ${entry.firstAttested}` : null,
  ].filter(Boolean);

  blocks.push(`<line x1="84" y1="${y}" x2="${W - 84}" y2="${y}" stroke="#1b1916" stroke-opacity="0.2" />`);
  y += 26;
  blocks.push(
    `<text x="84" y="${y}" font-family="'IBM Plex Mono', monospace" font-size="13.5" fill="#3f3b34" letter-spacing="0.5">${escapeXml(metaParts.join("  ·  "))}</text>`
  );
  y += 16;
  blocks.push(`<line x1="84" y1="${y}" x2="${W - 84}" y2="${y}" stroke="#1b1916" stroke-opacity="0.2" />`);
  y += 42;

  // Definition
  blocks.push(
    `<text x="84" y="${y}" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#9b2d1f" letter-spacing="2.2">DEFINITION</text>`
  );
  y += 30;
  for (const line of defLines) {
    blocks.push(
      `<text x="84" y="${y}" font-family="Georgia, serif" font-size="22" fill="#1b1916">${escapeXml(line)}</text>`
    );
    y += 31;
  }

  // Etymology
  if (etyLines.length > 0) {
    y += 18;
    blocks.push(
      `<text x="84" y="${y}" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#9b2d1f" letter-spacing="2.2">ETYMOLOGY</text>`
    );
    y += 26;
    for (const line of etyLines) {
      blocks.push(
        `<text x="84" y="${y}" font-family="Georgia, serif" font-size="17" fill="#3f3b34">${escapeXml(line)}</text>`
      );
      y += 24;
    }
  }

  // Primary attestation
  if (attLines.length > 0) {
    y += 18;
    blocks.push(
      `<text x="84" y="${y}" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#285952" letter-spacing="2.2">HISTORICAL ATTESTATION</text>`
    );
    y += 26;
    for (const line of attLines) {
      blocks.push(
        `<text x="98" y="${y}" font-family="Georgia, serif" font-style="italic" font-size="17.5" fill="#1b1916">${escapeXml(line)}</text>`
      );
      y += 25;
    }
    const cite = [firstAtt.author, firstAtt.work, firstAtt.date, firstAtt.source].filter(Boolean).join(" · ");
    if (cite) {
      blocks.push(
        `<text x="98" y="${y + 2}" font-family="'IBM Plex Mono', monospace" font-size="11.5" fill="#6e685e">— ${escapeXml(cite)}</text>`
      );
      y += 22;
    }
  }

  // Editorial modern note
  if (noteLines.length > 0) {
    y += 18;
    blocks.push(
      `<text x="84" y="${y}" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#6e685e" letter-spacing="2.2">MODERN GLOSS (EDITORIAL INTERPRETATION)</text>`
    );
    y += 26;
    for (const line of noteLines) {
      blocks.push(
        `<text x="98" y="${y}" font-family="Georgia, serif" font-size="16.5" fill="#3f3b34">${escapeXml(line)}</text>`
      );
      y += 24;
    }
  }

  const H = Math.max(720, y + 100);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#f5f0e6" />
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="#faf7f0" stroke="#1b1916" stroke-opacity="0.28" stroke-width="1.2" />
  <rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="#1b1916" stroke-opacity="0.14" stroke-width="1" />

  <text x="84" y="72" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#6e685e" letter-spacing="2.2">GLIMREDE · FOLIO ${escapeXml(entry.folioId || "SPECIMEN")} · ${escapeXml((entry.semanticField || "").toUpperCase())}</text>
  <text x="${W - 84}" y="72" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="11" fill="#285952" letter-spacing="1.6">${escapeXml((entry.attestationStatus || "").toUpperCase())}</text>

  ${blocks.join("\n  ")}

  <line x1="84" y1="${H - 68}" x2="${W - 84}" y2="${H - 68}" stroke="#1b1916" stroke-opacity="0.16" />
  <text x="84" y="${H - 46}" font-family="'IBM Plex Mono', monospace" font-size="10.5" fill="#6e685e" letter-spacing="1.8">GLIMREDE · AN ARCHIVAL LEXICON OF LOST LANGUAGE · STRANGE INSTRUMENTS</text>
  <text x="${W - 84}" y="${H - 46}" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="10.5" fill="#9b2d1f" letter-spacing="1.2">${escapeXml(entry.sourceLabel || "")}</text>
</svg>`;
}

export function downloadSpecimenSvg(entry) {
  const svg = buildSpecimenSvg(entry);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `glimrede-specimen-${entry.slug || entry.word.toLowerCase()}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSpecimenPng(entry) {
  return new Promise((resolve, reject) => {
    const svg = buildSpecimenSvg(entry);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return reject(new Error("PNG render failed"));
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `glimrede-specimen-${entry.slug || entry.word.toLowerCase()}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
        resolve();
      }, "image/png");
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
