// The study itself, drawn as one SVG frame: bookshelf with the marked books,
// the portrait, desk, fern, vent, window, clock and the three-lock door.
// renderRoom(state) redraws from puzzle state, so opened locks, the pulled
// drawer, the unscrewed vent and the UV reveal all show in the room.

export const HOTSPOTS = [
  { id: "books", label: "📚 Bookshelf", x: 1.5, y: 6, w: 26, h: 59 },
  { id: "fern", label: "🪴 Fern", x: 2.5, y: 69, w: 18, h: 27 },
  { id: "portrait", label: "🖼️ Portrait", x: 36.5, y: 9, w: 20, h: 40 },
  { id: "vent", label: "▦ Vent", x: 59.5, y: 3, w: 11, h: 12 },
  { id: "clock", label: "🕰️ Clock", x: 59.5, y: 19, w: 11, h: 24 },
  { id: "window", label: "🌧️ Window", x: 70.5, y: 8, w: 12.5, h: 42 },
  { id: "drawer", label: "🗄️ Desk drawer", x: 38, y: 66, w: 24, h: 22 },
  { id: "padlock", label: "🔒 Padlock", x: 81, y: 30, w: 16.5, h: 15 },
  { id: "keypad", label: "🔢 Keypad", x: 81, y: 47, w: 16.5, h: 15 },
  { id: "dial", label: "☀ Symbol dials", x: 81, y: 64, w: 16.5, h: 15 },
];

const BOOK_COLORS = ["#7a2e2e", "#27536b", "#3d5a34", "#6b4a1f", "#4a3268", "#8a5a24", "#5c2e4a", "#2e5a55"];

function bookRow(x, y, count, seed, special) {
  let out = "";
  let cx = x;
  for (let i = 0; i < count; i++) {
    const w = 17 + ((seed + i * 7) % 9);
    const h = 62 + ((seed + i * 11) % 16);
    const color = BOOK_COLORS[(seed + i) % BOOK_COLORS.length];
    out += `<rect x="${cx}" y="${y + 78 - h}" width="${w}" height="${h}" rx="2" fill="${color}" stroke="rgba(0,0,0,.5)"/>`;
    out += `<rect x="${cx + 3}" y="${y + 84 - h}" width="${w - 6}" height="3" fill="rgba(255,217,122,.75)"/>`;
    cx += w + 2;
  }
  if (special) {
    // The four marked books stand out: brighter, numbered, red ribbon below.
    const marks = [
      { n: "7", c: "#a33327" }, { n: "3", c: "#2456a6" },
      { n: "9", c: "#2e7d4f" }, { n: "1", c: "#8a5a00" },
    ];
    marks.forEach((m, i) => {
      const bx = x + 118 + i * 31;
      out += `<rect x="${bx}" y="${y}" width="28" height="78" rx="3" fill="${m.c}" stroke="#ffd97a" stroke-width="2"/>`;
      out += `<text x="${bx + 14}" y="${y + 42}" font-size="30" font-weight="bold" fill="#fff6dd" text-anchor="middle" font-family="Georgia,serif">${m.n}</text>`;
      out += `<rect x="${bx + 4}" y="${y + 56}" width="20" height="3" fill="#ffd97a"/>`;
    });
    out += `<path d="M ${x + 112} ${y + 82} h 132 l -8 12 h -116 z" fill="#c22e2e"/>`;
    out += `<text x="${x + 178}" y="${y + 104}" font-size="12" fill="#ffb3a3" text-anchor="middle" font-style="italic">marked with a red ribbon</text>`;
  }
  return out;
}

function bookshelf() {
  return `
  <g>
    <rect x="18" y="34" width="248" height="386" rx="6" fill="#2c1c0e" stroke="#8a6a2f" stroke-width="3"/>
    <rect x="30" y="46" width="224" height="362" fill="#1d1308"/>
    ${bookRow(38, 56, 9, 3, false)}
    <rect x="30" y="136" width="224" height="8" fill="#4a3010"/>
    ${bookRow(38, 152, 5, 5, true)}
    <rect x="30" y="238" width="224" height="8" fill="#4a3010"/>
    ${bookRow(38, 254, 10, 8, false)}
    <rect x="30" y="340" width="224" height="8" fill="#4a3010"/>
    ${bookRow(38, 356, 7, 1, false)}
    <circle cx="228" cy="392" r="17" fill="#27536b" stroke="#c8b280" stroke-width="2"/>
    <path d="M214 384 q14 -8 28 0 M214 398 q14 8 28 0" stroke="#9fd4e8" fill="none" stroke-width="2"/>
  </g>`;
}

function portrait(state) {
  const uv = state.flags.portraitRevealed
    ? `<rect x="362" y="62" width="176" height="196" fill="rgba(90,40,180,.38)"/>
       <text x="450" y="128" font-size="40" fill="#e2c6ff" text-anchor="middle" letter-spacing="8"
         style="text-shadow:0 0 12px #a05cff">☀ ☾ ★ ⚓</text>
       <text x="450" y="160" font-size="15" fill="#e6d4ff" text-anchor="middle" font-style="italic">first light, then tide,</text>
       <text x="450" y="180" font-size="15" fill="#e6d4ff" text-anchor="middle" font-style="italic">then star, then anchor</text>`
    : "";
  return `
  <g>
    <rect x="350" y="50" width="200" height="220" rx="8" fill="#6b4c16" stroke="#ffd97a" stroke-width="3"/>
    <rect x="362" y="62" width="176" height="196" fill="#22383a"/>
    <circle cx="492" cy="102" r="24" fill="#e8e2c8"/>
    <circle cx="482" cy="96" r="21" fill="#22383a"/>
    <path d="M362 258 L430 150 L478 210 L512 168 L538 258 Z" fill="#16282a"/>
    <ellipse cx="450" cy="140" rx="27" ry="34" fill="#d9b48c"/>
    <path d="M420 138 q4 -44 30 -44 q27 0 30 44 l6 34 q-36 -14 -72 0 z" fill="#2c1c0e"/>
    <path d="M398 258 q10 -62 52 -62 q42 0 52 62 z" fill="#4a1f2e"/>
    <circle cx="450" cy="216" r="8" fill="#ffd97a"/>
    ${uv}
    <rect x="408" y="274" width="84" height="17" rx="3" fill="#8a6a2f"/>
    <text x="450" y="287" font-size="11.5" fill="#241806" text-anchor="middle" font-weight="bold">M. VANE, ARCHIVIST</text>
  </g>`;
}

function ventAndClock(state) {
  const vent = state.flags.ventOpen
    ? `<rect x="578" y="24" width="92" height="52" rx="5" fill="#060d0c" stroke="#8a6a2f" stroke-width="3"/>
       <g transform="rotate(-38 578 76)"><rect x="578" y="24" width="92" height="52" rx="5" fill="#3c4a46" stroke="#8a6a2f" stroke-width="3"/>
       ${[0, 1, 2, 3].map((i) => `<rect x="588" y="${34 + i * 11}" width="72" height="5" fill="#141f1d"/>`).join("")}</g>
       <text x="624" y="56" font-size="13" fill="#8df0a4" text-anchor="middle">vent open</text>`
    : `<rect x="578" y="24" width="92" height="52" rx="5" fill="#3c4a46" stroke="#8a6a2f" stroke-width="3"/>
       ${[0, 1, 2, 3].map((i) => `<rect x="588" y="${34 + i * 11}" width="72" height="5" fill="#141f1d"/>`).join("")}
       ${[[586, 32], [662, 32], [586, 68], [662, 68]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="4" fill="#c8b280"/><path d="M${cx - 3} ${cy} h6" stroke="#4a340c" stroke-width="2"/>`).join("")}`;
  return `
  <g>${vent}
    <rect x="586" y="112" width="76" height="128" rx="34" fill="#2c1c0e" stroke="#8a6a2f" stroke-width="3"/>
    <circle cx="624" cy="150" r="31" fill="#f2e7cf" stroke="#6b4c16" stroke-width="4"/>
    <text x="624" y="130" font-size="13" fill="#2c1f0e" text-anchor="middle" font-weight="bold">12</text>
    <text x="624" y="176" font-size="13" fill="#2c1f0e" text-anchor="middle" font-weight="bold">6</text>
    <path d="M624 150 L612 134 M624 150 L646 160" stroke="#2c1f0e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="624" cy="150" r="4" fill="#6b4c16"/>
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-9 624 196;9 624 196;-9 624 196" dur="2s" repeatCount="indefinite"/>
      <line x1="624" y1="196" x2="624" y2="226" stroke="#c8b280" stroke-width="3"/>
      <circle cx="624" cy="230" r="8" fill="#ffd97a"/>
    </g>
    <text x="624" y="256" font-size="12" fill="#b9c9bd" text-anchor="middle" font-style="italic">stopped at 11:47</text>
  </g>`;
}

function windowRain() {
  let rain = "";
  for (let i = 0; i < 26; i++) {
    const x = 688 + ((i * 37) % 104);
    const y = 56 + ((i * 53) % 190);
    rain += `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 15}" stroke="rgba(170,210,235,.55)" stroke-width="2"/>`;
  }
  return `
  <g>
    <path d="M682 268 V96 a58 58 0 0 1 116 0 V268 Z" fill="#0d2233" stroke="#8a6a2f" stroke-width="4"/>
    <circle cx="762" cy="98" r="19" fill="#e8e2c8"/>
    <circle cx="754" cy="93" r="16" fill="#0d2233"/>
    <g>${rain}<animateTransform attributeName="transform" type="translate" values="0 -14;0 14" dur="0.9s" repeatCount="indefinite"/></g>
    <path d="M740 44 V268 M682 160 H798" stroke="#4a3010" stroke-width="7"/>
    <path d="M682 268 h116 l10 16 H672 z" fill="#2c1c0e"/>
  </g>`;
}

function deskAndFern(state) {
  const drawer = state.flags.drawerOpen
    ? `<rect x="398" y="438" width="150" height="44" rx="4" fill="#170e04" stroke="#ffd97a" stroke-width="2"/>
       <rect x="388" y="478" width="170" height="16" rx="4" fill="#5a3c16" stroke="#8a6a2f"/>
       <text x="473" y="466" font-size="14" fill="#8df0a4" text-anchor="middle">drawer open — empty now</text>`
    : `<rect x="398" y="438" width="150" height="52" rx="4" fill="#4a3010" stroke="#8a6a2f" stroke-width="2"/>
       <circle cx="473" cy="458" r="9" fill="#c8b280"/><rect x="470" y="458" width="6" height="13" fill="#2c1f0e"/>
       <text x="473" y="486" font-size="12.5" fill="#ffd97a" text-anchor="middle">locked drawer</text>`;
  let leaves = "";
  for (let i = 0; i < 9; i++) {
    const a = -70 + i * 17;
    leaves += `<path d="M112 470 q ${a * 0.9} ${-58 - (i % 3) * 16} ${a * 1.25} ${-96 - (i % 4) * 13}" stroke="#2e7d4f" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  const soil = state.flags.fernDug
    ? `<ellipse cx="112" cy="474" rx="40" ry="10" fill="#170e04"/><text x="112" y="540" font-size="12.5" fill="#9fe8b1" text-anchor="middle">soil dug — key found</text>`
    : `<ellipse cx="112" cy="474" rx="40" ry="10" fill="#3a2410"/><circle cx="132" cy="470" r="4" fill="#ffd97a"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>`;
  return `
  <g>
    ${leaves}
    <path d="M72 472 h80 l-10 62 H82 z" fill="#7a3b24" stroke="#4a2112" stroke-width="3"/>
    <rect x="66" y="462" width="92" height="16" rx="4" fill="#8f4a2c"/>
    ${soil}
    <rect x="330" y="402" width="330" height="22" rx="5" fill="#5a3c16" stroke="#8a6a2f" stroke-width="2"/>
    <rect x="346" y="424" width="298" height="86" fill="#3a2610"/>
    ${drawer}
    <rect x="352" y="368" width="74" height="34" rx="3" fill="#f2e7cf" transform="rotate(-5 389 385)"/>
    <path d="M362 378 h54 M362 388 h44" stroke="#8a7a55" stroke-width="3"/>
    <path d="M596 402 v-52" stroke="#c8b280" stroke-width="6"/>
    <path d="M566 352 h60 l-10 -30 h-40 z" fill="#27536b" stroke="#ffd97a" stroke-width="2"/>
    <circle cx="596" cy="372" r="42" fill="rgba(255,205,110,.20)"/>
    <ellipse cx="640" cy="392" rx="17" ry="12" fill="#8a8f96"/><path d="M654 388 q16 -4 10 10" stroke="#8a8f96" fill="none" stroke-width="4"/>
  </g>`;
}

function door(state) {
  const open = state.phase === "escaped";
  const pad = state.locks.padlock;
  const key = state.locks.keypad;
  const dial = state.locks.dial;
  const light = open
    ? `<path d="M786 40 L960 90 L960 560 L700 560 L786 500 Z" fill="rgba(255,240,190,.34)"/>
       <text x="872" y="120" font-size="30" fill="#fff3d6" text-anchor="middle" font-weight="bold">OPEN</text>`
    : "";
  const shackle = pad
    ? `<path d="M846 196 v-16 a20 20 0 0 1 40 0" fill="none" stroke="#c8ccd2" stroke-width="9"/>`
    : `<path d="M846 198 v-18 a20 20 0 0 1 40 0 v18" fill="none" stroke="#c8ccd2" stroke-width="9"/>`;
  const dots = key ? "●●●●" : state.keypadEntry.padEnd(4, "○").split("").join("");
  return `
  <g>
    ${light}
    <path d="M786 540 V92 a86 86 0 0 1 172 0 V540 Z" fill="${open ? "#4a3a20" : "#33200e"}" stroke="#8a6a2f" stroke-width="5"/>
    <path d="M806 520 V110 a66 66 0 0 1 132 0 V520" fill="none" stroke="rgba(255,217,122,.35)" stroke-width="3"/>
    <rect x="816" y="58" width="112" height="30" rx="6" fill="#170e04" stroke="#ffd97a" stroke-width="2"/>
    <text x="872" y="79" font-size="17" fill="#ffd97a" text-anchor="middle" font-weight="bold" letter-spacing="2">3 LOCKS</text>
    ${shackle}
    <rect x="832" y="196" width="80" height="58" rx="10" fill="${pad ? "#2e7d4f" : "#5a4632"}" stroke="#ffd97a" stroke-width="3"/>
    <circle cx="872" cy="220" r="10" fill="#170e04"/><rect x="868" y="220" width="8" height="18" fill="#170e04"/>
    <text x="872" y="272" font-size="14" fill="${pad ? "#8df0a4" : "#ffe9b0"}" text-anchor="middle" font-weight="bold">1 · PADLOCK ${pad ? "✓ OPEN" : "🔒"}</text>
    <rect x="826" y="288" width="92" height="66" rx="10" fill="${key ? "#2e7d4f" : "#22383a"}" stroke="#ffd97a" stroke-width="3"/>
    <rect x="834" y="296" width="76" height="30" rx="4" fill="#101d16"/>
    <text x="874" y="319" font-size="19" letter-spacing="4" fill="#8df0a4" text-anchor="middle" font-family="monospace">${dots}</text>
    <text x="872" y="344" font-size="12" fill="#ffe9b0" text-anchor="middle">1 2 3 · 4 5 6 · 7 8 9 · 0</text>
    <text x="872" y="372" font-size="14" fill="${key ? "#8df0a4" : "#ffe9b0"}" text-anchor="middle" font-weight="bold">2 · KEYPAD ${key ? "✓ OPEN" : "🔒"}</text>
    <rect x="812" y="388" width="120" height="58" rx="10" fill="${dial ? "#2e7d4f" : "#2c1f0e"}" stroke="#ffd97a" stroke-width="3"/>
    ${state.dials.map((s, i) => `<circle cx="${834 + i * 26}" cy="417" r="12" fill="#170e04" stroke="#a07c33"/><text x="${834 + i * 26}" y="424" font-size="16" fill="#ffd97a" text-anchor="middle">${s}</text>`).join("")}
    <text x="872" y="464" font-size="14" fill="${dial ? "#8df0a4" : "#ffe9b0"}" text-anchor="middle" font-weight="bold">3 · SYMBOL DIALS ${dial ? "✓ OPEN" : "🔒"}</text>
    <circle cx="806" cy="486" r="11" fill="#c8b280" stroke="#6b4c16" stroke-width="3"/>
  </g>`;
}

export function renderRoom(state) {
  let planks = "";
  for (let i = 0; i < 9; i++) {
    planks += `<path d="M${i * 120 - 60} 560 L${430 + i * 22} 428" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`;
  }
  let motes = "";
  for (let i = 0; i < 14; i++) {
    motes += `<circle cx="${120 + ((i * 67) % 720)}" cy="${90 + ((i * 43) % 320)}" r="2.2" fill="rgba(255,233,176,.5)"><animate attributeName="opacity" values=".15;.7;.15" dur="${2.4 + (i % 4)}s" repeatCount="indefinite"/></circle>`;
  }
  return `
  <svg viewBox="0 0 960 560" preserveAspectRatio="none" role="img"
       aria-label="One locked study: bookshelf, portrait, desk, fern, vent and a door with three locks">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1d3a38"/><stop offset=".72" stop-color="#14302e"/>
        <stop offset="1" stop-color="#0e2422"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx=".62" cy=".62" r=".55">
        <stop offset="0" stop-color="rgba(255,205,110,.34)"/><stop offset="1" stop-color="rgba(255,205,110,0)"/>
      </radialGradient>
    </defs>
    <rect width="960" height="560" fill="url(#wall)"/>
    ${[286, 566].map((x) => `<rect x="${x}" y="26" width="252" height="392" fill="none" stroke="rgba(200,178,128,.20)" stroke-width="3"/>`).join("")}
    <rect y="418" width="960" height="142" fill="#2e1d0e"/>
    ${planks}
    <ellipse cx="500" cy="516" rx="300" ry="40" fill="#5c1f24"/>
    <ellipse cx="500" cy="516" rx="262" ry="31" fill="none" stroke="#c8b280" stroke-width="3"/>
    <ellipse cx="500" cy="516" rx="190" ry="21" fill="none" stroke="rgba(200,178,128,.6)" stroke-width="2"/>
    ${bookshelf()}
    ${portrait(state)}
    ${ventAndClock(state)}
    ${windowRain()}
    ${deskAndFern(state)}
    ${door(state)}
    <rect width="960" height="560" fill="url(#lampGlow)" pointer-events="none"/>
    ${motes}
  </svg>`;
}
