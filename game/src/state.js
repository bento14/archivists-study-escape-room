// Puzzle state for The Archivist's Study: items, the three locks, the clue
// chain, objectives and contextual hints. Pure data + rules, no DOM here,
// so the chain can be read (and tested) without the renderer.

export const KEYPAD_CODE = "7391"; // the four marked books, read as they stand
export const DIAL_SYMBOLS = ["☀", "☾", "★", "⚓", "⚜", "♆"];
export const DIAL_ANSWER = ["☀", "☾", "★", "⚓"]; // what violet light shows
export const DIAL_START = ["⚜", "♆", "☀", "☾"]; // scrambled, none in place

export const ITEMS = {
  brassKey: { id: "brassKey", icon: "🗝️", name: "Brass key", blurb: "Small, warm from the fern soil. It smells of earth." },
  uvTorch: { id: "uvTorch", icon: "🔦", name: "Violet torch", blurb: "Its beam is almost invisible — until it finds writing." },
  screwdriver: { id: "screwdriver", icon: "🪛", name: "Screwdriver", blurb: "Flat head, well worn. Something in here is screwed shut." },
  ironKey: { id: "ironKey", icon: "🔑", name: "Iron key", blurb: "Heavy and cold. This one was hidden on purpose." },
};

export const LOCKS = [
  { id: "padlock", icon: "🔒", name: "Lock 1 — Iron padlock", hint: "wants a heavy key" },
  { id: "keypad", icon: "🔢", name: "Lock 2 — Brass keypad", hint: "wants four digits" },
  { id: "dial", icon: "☀", name: "Lock 3 — Symbol dials", hint: "wants four symbols in order" },
];

export function freshState() {
  return {
    phase: "playing", // playing | escaped
    panel: null, // null | books | portrait | keypad | dial | drawer | note | help | escaped
    inventory: [], // item ids, in the order found
    selected: null, // selected item id or null
    flags: {
      fernDug: false,
      drawerOpen: false,
      noteRead: false,
      portraitRevealed: false,
      booksRead: false,
      ventOpen: false,
      clockSeen: false,
    },
    locks: { padlock: false, keypad: false, dial: false },
    keypadEntry: "",
    dials: [...DIAL_START],
    moves: 0,
    hintsUsed: 0,
    failedAttempts: 0,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    escapedAt: null,
    log: [
      "The door clicked shut behind you. Three locks, all different.",
      "Rain on the window. A lamp still burning. Someone left in a hurry — or meant you to stay.",
    ],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.lastProgressAt = Date.now();
}

export function openLock(state, id) {
  state.locks[id] = true;
  state.lastProgressAt = Date.now();
  if (LOCKS.every((lock) => state.locks[lock.id])) {
    state.phase = "escaped";
    state.escapedAt = Date.now();
    state.panel = "escaped";
  }
}

export function locksOpenCount(state) {
  return LOCKS.filter((lock) => state.locks[lock.id]).length;
}

// The objective line always names the next reachable step of the chain,
// without giving the answer away.
export function currentObjective(state) {
  if (state.phase === "escaped") return "You are out. The tide bell can ring without you.";
  const f = state.flags;
  if (!f.fernDug) return "Search the study. Something small is hidden where a plant would keep it.";
  if (!f.drawerOpen) return "A brass key, and a locked desk drawer. Those two belong together.";
  if (!f.portraitRevealed && !f.booksRead)
    return "A violet torch and a screwdriver. The note mentions the portrait — and the shelf looks deliberate.";
  if (!state.locks.keypad && f.booksRead && !f.portraitRevealed)
    return "The marked books gave you digits. The portrait still keeps its secret from ordinary light.";
  if (!f.ventOpen) return "Four symbols for the dials. Now: what in this room is screwed shut?";
  if (!state.locks.padlock) return "An iron key for an iron padlock. Then the door is down to digits and symbols.";
  if (!state.locks.keypad) return "Padlock open. The keypad wants the four digits the shelf was showing you.";
  if (!state.locks.dial) return "One lock left: set the symbol dials the way the portrait confessed them.";
  return "All three locks are open.";
}

// Hints are earned by stalling (see main.js): each names the next step
// plainly, in chain order, so a hint is never wasted on a solved step.
export function nextHint(state) {
  const f = state.flags;
  if (!f.fernDug) return "Dig in the fern's soil, bottom left. Gardeners hide keys there; so do archivists.";
  if (!f.drawerOpen) return "Select the brass key, then click the desk drawer. (Or just click the drawer — you are carrying the key.)";
  if (!f.booksRead) return "Examine the bookshelf. Four spines are marked with a red ribbon — read their numbers left to right.";
  if (!f.portraitRevealed) return "Select the violet torch, then click the portrait. Ordinary light shows a lady; violet light shows her writing.";
  if (!f.ventOpen) return "The vent above the portrait is screwed shut. Select the screwdriver and click it.";
  if (!state.locks.padlock) return "Click the padlock on the door — the iron key from the vent fits it.";
  if (!state.locks.keypad) return "Click the keypad and type the four book numbers in shelf order: seas, moons, gates, key.";
  if (!state.locks.dial) return "Click the symbol dials and turn each one to the portrait's order: sun, moon, star, anchor. Then press TURN.";
  return "The door is open. Walk out.";
}

export function escapeGrade(state) {
  const seconds = Math.round(((state.escapedAt ?? Date.now()) - state.startedAt) / 1000);
  const score = seconds + state.hintsUsed * 90 + state.failedAttempts * 20;
  if (score <= 240) return { grade: "S", label: "Master Archivist" };
  if (score <= 420) return { grade: "A", label: "Sharp-Eyed Guest" };
  if (score <= 720) return { grade: "B", label: "Careful Searcher" };
  return { grade: "C", label: "Out, Eventually" };
}

export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
