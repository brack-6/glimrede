import React from "react";

export default function IlluminatedStudy({ word }) {
  const key = (word || "").toLowerCase();

  if (key === "apricity") {
    return (
      <figure className="illuminated-frame" aria-label="Animated Apricity folio study">
        <video
          src="./illuminated/apricity.mp4"
          controls
          autoPlay
          loop
          muted
          playsInline
          style={{
            display: "block",
            width: "100%",
            maxWidth: 420,
            margin: "0 auto",
            borderRadius: 2,
            border: "1px solid var(--rule-strong)",
          }}
        />
        <figcaption className="illuminated-caption">
          Illuminated Folio Study · <em>Apricity</em> (Astra · Animated Portrait Plate, 10.5s)
        </figcaption>
      </figure>
    );
  }

  if (key === "psithurism") {
    return (
      <figure className="illuminated-frame" aria-label="Animated Psithurism engraved botanical study">
        <div className="psithurism-plate">
          <svg
            viewBox="0 0 640 240"
            className="psithurism-svg"
            role="img"
            aria-label="Engraved willow and ash leaves stirring gently in wind"
          >
            <rect x="6" y="6" width="628" height="228" fill="none" stroke="var(--rule-strong)" strokeWidth="1" />
            <rect x="12" y="12" width="616" height="216" fill="none" stroke="var(--rule)" strokeWidth="0.8" />

            {/* Subtle wind contour lines */}
            <path className="wind-line w1" d="M40,86 C150,70 250,104 380,82 C480,66 540,94 600,78" />
            <path className="wind-line w2" d="M36,148 C170,132 280,164 420,142 C510,128 555,152 604,138" />
            <path className="wind-line w3" d="M68,186 C190,174 310,196 450,180 C520,172 560,186 592,178" />

            {/* Swaying engraved branch & leaves */}
            <g className="bough-sway">
              <path
                d="M110,205 C185,150 285,115 495,78"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="1.4"
                strokeOpacity="0.72"
              />
              {[
                [185, 160, -28, 1],
                [235, 138, 18, 0.9],
                [285, 122, -34, 1.05],
                [338, 108, 22, 0.95],
                [392, 96, -26, 0.88],
                [445, 86, 16, 0.82],
                [495, 78, -12, 0.72],
              ].map(([cx, cy, rot, sc], idx) => (
                <g key={idx} transform={`translate(${cx},${cy}) rotate(${rot}) scale(${sc})`}>
                  <path
                    className={`leaf-flutter lf-${(idx % 3) + 1}`}
                    d="M0,0 C12,-14 34,-12 46,0 C34,12 12,14 0,0 Z"
                    fill="var(--verdigris-soft)"
                    stroke="var(--verdigris)"
                    strokeWidth="1.1"
                  />
                  <line x1="0" y1="0" x2="38" y2="0" stroke="var(--verdigris)" strokeWidth="0.7" strokeOpacity="0.65" />
                </g>
              ))}
            </g>

            <text
              x="320"
              y="214"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="10"
              letterSpacing="2.2"
              fill="var(--ink-muted)"
            >
              PSITHURISM · WIND MOVING THROUGH LEAVES &amp; BRANCHES
            </text>
          </svg>
        </div>
        <figcaption className="illuminated-caption">
          Illuminated Folio Study · <em>Psithurism</em> (Engraved Kinetic Plate · Zero External Media)
        </figcaption>
      </figure>
    );
  }

  return null;
}

export function hasIlluminatedStudy(word) {
  const k = (word || "").toLowerCase();
  return k === "apricity" || k === "psithurism";
}
