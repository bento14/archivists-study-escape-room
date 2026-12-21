// Close-up panels: the bookshelf clue, the portrait under violet light,
// the keypad, the symbol dials, the archivist's note, help and the escape.
// Each panel is plain HTML the main loop drops over the room; buttons carry
// data-panel-action so input stays in one place (main.js).

import { escapeGrade, formatClock, hasItem } from "./state.js";

function shell(title, body, extraClass = "") {
  return `<div class="${extraClass}">
    <button class="panel-close" type="button" data-panel-action="close" aria-label="Close panel">×</button>
    <h3>${title}</h3>${body}</div>`;
}

function booksPanel(state) {
  const books = [
    { n: "7", word: "SEAS", color: "#a33327" },
    { n: "3", word: "MOONS", color: "#2456a6" },
    { n: "9", word: "GATES", color: "#2e7d4f" },
    { n: "1", word: "KEY", color: "#8a5a00" },
  ];
  const spines = books
    .map((b) => `<div class="book-spine" style="background:${b.color}">
      <span class="book-num">${b.n}</span><span class="book-word">${b.word}</span><span>✦</span></div>`)
    .join("");
  return shell("📚 The marked books", `
    <p>Four spines are tied together with a red ribbon, standing among
    a hundred plainer books. Hidden in plain sight, exactly where a
    reader would look first.</p>
    <div class="book-row">${spines}</div>
    <div class="clue">Read the shelf as it stands:<br>SEAS · MOONS · GATES · KEY</div>
    <p>${state.locks.keypad
      ? "The keypad already took these digits. The shelf keeps its secret no longer."
      : "Four books, four numbers, one keypad on the door. The order is the shelf's own."}</p>`);
}

function portraitPanel(state) {
  if (state.flags.portraitRevealed) {
    return shell("🖼️ The portrait confesses", `
      <p>Under violet light, writing blooms across the paint where no
      writing should be — M. Vane's hand, hurried and sure:</p>
      <div class="uv-reveal">
        <div class="uv-symbols">☀ ☾ ★ ⚓</div>
        <p>“first light, then tide, then star, then anchor”</p>
      </div>
      <p>Four symbols, in order. The dials on the door are waiting for exactly this.</p>`);
  }
  const torch = hasItem(state, "uvTorch")
    ? `<button class="panel-action" type="button" data-panel-action="shine-torch">🔦 Shine the violet torch on it</button>`
    : `<p>The paint looks oddly fresh in patches, as if something was
       written over it — or under it. Ordinary light shows nothing more.</p>`;
  return shell("🖼️ M. Vane, Archivist", `
    <p>She stands before a harbour at moonrise, one hand on a brass key
    at her throat, watching you the way portraits do when they know
    something.</p>${torch}`);
}

function keypadPanel(state) {
  const shown = state.keypadEntry.padEnd(4, "–").split("").join("");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]
    .map((k) => `<button type="button" data-panel-action="keypad-key" data-key="${k}">${k}</button>`)
    .join("");
  return shell("🔢 Lock 2 — Brass keypad", `
    <p>${state.flags.booksRead
      ? "Four digits. The marked books are still standing in their order: seas, moons, gates, key."
      : "Four digits, and no label. Somewhere in this room, four numbers stand in a row."}</p>
    <div class="keypad-display">${shown}</div>
    <div class="keypad-grid">${keys}</div>
    <p style="margin-top:8px">Type on your keyboard too. A wrong code buzzes — it does not lock you out.</p>`);
}

function dialPanel(state) {
  const dials = state.dials
    .map((s, i) => `<button class="dial" type="button" data-panel-action="dial-turn" data-dial="${i}"
        aria-label="Turn dial ${i + 1}, now showing ${s}">${s}<small>TURN</small></button>`)
    .join("");
  return shell("☀ Lock 3 — Symbol dials", `
    <p>${state.flags.portraitRevealed
      ? "Set them as the portrait confessed: <strong>sun, moon, star, anchor</strong> — then turn the ring."
      : "Four brass dials, six symbols each: ☀ ☾ ★ ⚓ ⚜ ♆. Guessing is 1,296 tries. The room must know the order."}</p>
    <div class="dial-row">${dials}</div>
    <button class="panel-action" type="button" data-panel-action="dial-submit">⟳ &nbsp;TURN THE RING</button>`);
}

function notePanel() {
  return shell("✉️ The archivist's note", `
    <p style="font-style:italic">“If you are reading this, the door has
    done its work and so must you. I keep nothing here that the room
    itself does not announce.</p>
    <p style="font-style:italic">Violet light makes the portrait confess.
    The shelf reads as it stands. And mind the vent — I screwed my
    spare key where only patience looks.</p>
    <p style="text-align:right">— M. Vane”</p>`);
}

function helpPanel() {
  return shell("How to play", `
    <p><strong>Click anything in the room</strong> to examine it: the
    bookshelf, fern, portrait, vent, clock, desk drawer and each of the
    door's three locks.</p>
    <p>What you find goes into your <strong>inventory</strong> below.
    Click an item to select it, then click where it belongs — or just
    click the place, and you will use the right item yourself.</p>
    <p>The <strong>keypad</strong> takes mouse or keyboard digits.
    The <strong>symbol dials</strong> turn one click at a time.
    A <strong>hint</strong> unlocks once you have been stuck a while —
    the room would rather you noticed things yourself first.</p>
    <p>Open all three locks: padlock, keypad, dials. Then walk out.</p>`);
}

function escapedPanel(state) {
  const { grade, label } = escapeGrade(state);
  const time = formatClock((state.escapedAt ?? Date.now()) - state.startedAt);
  return shell("🚪 YOU ESCAPED!", `
    <p>The third lock sighs open. Rain, harbour air, and the tide bell
    somewhere below — the study keeps its secrets, and you keep yours.</p>
    <div class="grade">${grade}</div>
    <p class="escape-stats"><strong>${label}</strong><br>
    Time ${time} · ${state.moves} moves · ${state.hintsUsed} hints ·
    ${state.failedAttempts} wrong tries</p>
    <button class="panel-action" type="button" data-panel-action="restart">↺ &nbsp;Get locked in again</button>`,
    "escaped-inner");
}

export function renderPanel(state) {
  switch (state.panel) {
    case "books": return booksPanel(state);
    case "portrait": return portraitPanel(state);
    case "keypad": return keypadPanel(state);
    case "dial": return dialPanel(state);
    case "note": return notePanel();
    case "help": return helpPanel();
    case "escaped": return escapedPanel(state);
    default: return "";
  }
}
