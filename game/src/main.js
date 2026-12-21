// The Archivist's Study — main loop and input.
// State machine: playing -> escaped, with one close-up panel at a time.
// Input abstraction: mouse clicks, touch taps and keyboard (digits, H,
// Escape) all funnel into the same actions — examineHotspot, panelAction,
// selectItem — so every route through the room behaves identically.

import {
  DIAL_ANSWER, DIAL_SYMBOLS, ITEMS, KEYPAD_CODE, LOCKS,
  currentObjective, formatClock, freshState, giveItem, hasItem,
  locksOpenCount, nextHint, openLock,
} from "./state.js";
import { HOTSPOTS, renderRoom } from "./room-art.js";
import { renderPanel } from "./panels.js";
import { setSoundEnabled, sfx, soundEnabled } from "./audio.js";

const HINT_STALL_MS = 20000; // a hint only once the room has stalled
let state = freshState();
let toastTimer = null;

const $ = (id) => document.getElementById(id);
const els = {
  scene: $("scene"), hotspots: $("hotspots"), panel: $("panel"), toast: $("toast"),
  objective: $("objective"), lockList: $("lock-list"), log: $("log"),
  inventory: $("inventory"), selectedNote: $("selected-note"),
  time: $("stat-time"), moves: $("stat-moves"), hints: $("stat-hints"),
  hintBtn: $("btn-hint"), soundBtn: $("btn-sound"),
};

function note(text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}

function toast(text) {
  els.toast.textContent = text;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2600);
}

function hotspotDone(id) {
  const f = state.flags;
  return {
    fern: f.fernDug, books: f.booksRead, portrait: f.portraitRevealed,
    vent: f.ventOpen, drawer: f.drawerOpen, clock: f.clockSeen,
    padlock: state.locks.padlock, keypad: state.locks.keypad, dial: state.locks.dial,
  }[id] === true;
}

function itemUsed(id) {
  const f = state.flags;
  return {
    brassKey: f.drawerOpen, uvTorch: f.portraitRevealed,
    screwdriver: f.ventOpen, ironKey: state.locks.padlock,
  }[id] === true;
}

function render() {
  els.scene.innerHTML = renderRoom(state);
  els.hotspots.innerHTML = HOTSPOTS.map((h) => `
    <button type="button" class="hotspot${hotspotDone(h.id) ? " done" : ""}"
      data-hotspot="${h.id}" aria-label="Examine ${h.label.replace(/^\S+\s/, "")}"
      style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%">
      <span class="chip">${h.label}${hotspotDone(h.id) ? " ✓" : ""}</span>
    </button>`).join("");
  els.objective.textContent = currentObjective(state);
  els.lockList.innerHTML = LOCKS.map((lock) => `
    <li class="${state.locks[lock.id] ? "open" : ""}">
      <span class="lock-icon">${state.locks[lock.id] ? "🔓" : lock.icon}</span>
      <span class="lock-name">${lock.name}<small>${lock.hint}</small></span>
      <span class="lock-state">${state.locks[lock.id] ? "✓ OPEN" : "LOCKED"}</span>
    </li>`).join("");
  els.log.innerHTML = state.log.map((line) => `<li>${line}</li>`).join("");
  const slots = Math.max(5, state.inventory.length);
  els.inventory.innerHTML = Array.from({ length: slots }, (_, i) => {
    const id = state.inventory[i];
    if (!id) return `<div class="inv-slot">empty</div>`;
    const item = ITEMS[id];
    return `<button type="button" data-item="${id}"
      class="inv-slot inv-item${state.selected === id ? " selected" : ""}${itemUsed(id) ? " used" : ""}"
      aria-label="${item.name}${itemUsed(id) ? ", already used" : ""}">
      <span class="inv-icon">${item.icon}</span><span>${item.name}</span></button>`;
  }).join("");
  els.selectedNote.textContent = state.selected
    ? `${ITEMS[state.selected].icon} ${ITEMS[state.selected].name} selected — ${ITEMS[state.selected].blurb} Now click where it belongs.`
    : "Nothing selected. Click anything in the room to examine it — the shelf, the fern, the portrait, the vent, each lock.";
  const panelHtml = renderPanel(state);
  els.panel.hidden = !panelHtml;
  els.panel.className = state.panel === "escaped" ? "escaped" : "";
  els.panel.innerHTML = panelHtml;
  els.moves.textContent = state.moves;
  els.hints.textContent = state.hintsUsed;
  renderClock();
}

function hintReady() {
  return state.phase === "playing" && Date.now() - state.lastProgressAt >= HINT_STALL_MS;
}

function renderClock() {
  const end = state.escapedAt ?? Date.now();
  els.time.textContent = formatClock(end - state.startedAt);
  const ready = hintReady();
  els.hintBtn.disabled = !ready;
  els.hintBtn.classList.toggle("ready", ready);
  if (state.phase !== "playing") els.hintBtn.textContent = "Hint";
  else if (ready) els.hintBtn.textContent = "💡 Hint ready";
  else {
    const wait = Math.ceil((HINT_STALL_MS - (Date.now() - state.lastProgressAt)) / 1000);
    els.hintBtn.textContent = `Hint in ${wait}s`;
  }
}

function progress(text, sound) {
  note(text);
  if (sound) sfx[sound]();
  render();
}

function lockOpened(id, label) {
  openLock(state, id);
  sfx.unlock();
  if (state.phase === "escaped") {
    note("The third lock opens. The door swings wide on harbour air — you are out!");
    toast("🚪 ALL 3 LOCKS OPEN — YOU ESCAPED!");
    setTimeout(() => sfx.door(), 350);
  } else {
    note(`${label} open. ${locksOpenCount(state)} of 3 locks down.`);
    toast(`🔓 ${label} OPEN — ${locksOpenCount(state)}/3 locks`);
  }
  render();
}

function examineHotspot(id) {
  if (state.phase !== "playing") return;
  state.moves += 1;
  const f = state.flags;
  switch (id) {
    case "fern":
      if (!f.fernDug) {
        f.fernDug = true;
        giveItem(state, "brassKey");
        state.selected = "brassKey";
        toast("🗝️ Found in the fern soil: BRASS KEY");
        progress("You dig through the fern's soil and your fingers close on a small brass key, still warm from the lamp.", "pickup");
      } else progress("The fern keeps no second secret. Its soil is thoroughly, guiltily dug.", "examine");
      break;
    case "books":
      state.panel = "books";
      if (!f.booksRead) { f.booksRead = true; state.lastProgressAt = Date.now(); }
      progress("Four books tied with a red ribbon: 7 SEAS, 3 MOONS, 9 GATES, 1 KEY. Hidden in plain sight.", "examine");
      break;
    case "portrait":
      if (state.selected === "uvTorch" && !f.portraitRevealed) return shineTorch();
      state.panel = "portrait";
      progress(f.portraitRevealed
        ? "Violet writing still glows on the paint: sun, moon, star, anchor."
        : "M. Vane watches you from a moonlit harbour. The paint looks freshly worked in patches.", "examine");
      break;
    case "drawer":
      if (f.drawerOpen) {
        state.panel = "note";
        progress("The drawer is empty now, but the archivist's note is worth reading twice.", "examine");
      } else if (hasItem(state, "brassKey")) {
        f.drawerOpen = true;
        giveItem(state, "uvTorch");
        giveItem(state, "screwdriver");
        state.selected = "uvTorch";
        state.panel = "note";
        toast("🔦 Found: VIOLET TORCH + 🪛 SCREWDRIVER");
        progress("The brass key turns like it was oiled yesterday. Inside: a violet torch, a screwdriver, and a note in a hurried hand.", "drawer");
      } else {
        sfx.denied();
        progress("The desk drawer is locked. The keyhole is small, brass, and exactly key-shaped.", null);
      }
      break;
    case "vent":
      if (f.ventOpen) progress("The vent gapes empty. Whatever patience hid there, you already took it.", "examine");
      else if (hasItem(state, "screwdriver")) {
        f.ventOpen = true;
        giveItem(state, "ironKey");
        state.selected = "ironKey";
        toast("🔑 Found inside the vent: IRON KEY");
        progress("Four screws, one held breath. Behind the vent grille, taped to the duct: a heavy iron key.", "screw");
        setTimeout(() => sfx.pickup(), 420);
      } else {
        sfx.denied();
        progress("The vent grille is screwed shut with four flat-head screws. Fingernails will not do it.", null);
      }
      break;
    case "clock":
      f.clockSeen = true;
      progress("The clock stopped at 11:47, but its pendulum still swings — someone wound it for you. A red herring with good manners.", "examine");
      break;
    case "window":
      progress("Rain, harbour lights, a drop you would not survive. The way out is the door, the way it always was.", "examine");
      break;
    case "padlock":
      if (state.locks.padlock) progress("The iron padlock hangs open, defeated and faintly embarrassed.", "examine");
      else if (hasItem(state, "ironKey")) lockOpened("padlock", "LOCK 1 · PADLOCK");
      else {
        sfx.denied();
        progress("An iron padlock, heavy as a brick. It wants a heavy key — the brass one would snap like a biscuit.", null);
      }
      break;
    case "keypad":
      if (state.locks.keypad) progress("The keypad glows green and smug. Four digits, correctly remembered.", "examine");
      else {
        state.panel = "keypad";
        state.keypadEntry = "";
        progress("A brass keypad: four digits, no label. The room must be showing the code somewhere.", "examine");
      }
      break;
    case "dial":
      if (state.locks.dial) progress("The symbol dials rest at sun, moon, star, anchor — the portrait's confession, kept.", "examine");
      else {
        state.panel = "dial";
        progress("Four brass dials, six symbols each. Somewhere, the order is written down.", "examine");
      }
      break;
  }
}

function shineTorch() {
  state.flags.portraitRevealed = true;
  state.lastProgressAt = Date.now();
  state.panel = "portrait";
  toast("☀ ☾ ★ ⚓ — the portrait confesses!");
  progress("Violet light blooms across the portrait: ☀ ☾ ★ ⚓ — first light, then tide, then star, then anchor.", "reveal");
}

function keypadKey(key) {
  if (key === "C") state.keypadEntry = "";
  else if (key === "⌫") state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (/^\d$/.test(key) && state.keypadEntry.length < 4) state.keypadEntry += key;
  else return;
  sfx.keypadBeep();
  state.moves += 1;
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.panel = null;
      return lockOpened("keypad", "LOCK 2 · KEYPAD");
    }
    state.failedAttempts += 1;
    sfx.denied();
    note(`The keypad buzzes red at ${state.keypadEntry}. Wrong — the shelf order is seas, moons, gates, key.`);
    state.keypadEntry = "";
    render();
    els.panel.classList.add("shake");
    setTimeout(() => els.panel.classList.remove("shake"), 500);
    return;
  }
  render();
}

function dialSubmit() {
  state.moves += 1;
  if (state.dials.every((s, i) => s === DIAL_ANSWER[i])) {
    state.panel = null;
    return lockOpened("dial", "LOCK 3 · SYMBOL DIALS");
  }
  state.failedAttempts += 1;
  sfx.denied();
  note(state.flags.portraitRevealed
    ? "The ring grinds and refuses. The portrait said: sun, moon, star, anchor."
    : "The ring grinds and refuses. Guessing is slow — the room knows the order somewhere.");
  render();
  els.panel.classList.add("shake");
  setTimeout(() => els.panel.classList.remove("shake"), 500);
}

function panelAction(action, target) {
  switch (action) {
    case "close": state.panel = null; sfx.click(); render(); break;
    case "shine-torch": state.moves += 1; shineTorch(); break;
    case "keypad-key": keypadKey(target.dataset.key); break;
    case "dial-turn": {
      const i = Number(target.dataset.dial);
      const next = (DIAL_SYMBOLS.indexOf(state.dials[i]) + 1) % DIAL_SYMBOLS.length;
      state.dials[i] = DIAL_SYMBOLS[next];
      state.moves += 1;
      sfx.dialTurn();
      render();
      break;
    }
    case "dial-submit": dialSubmit(); break;
    case "restart": restart(); break;
  }
}

function selectItem(id) {
  state.selected = state.selected === id ? null : id;
  sfx.click();
  render();
}

function restart() {
  state = freshState();
  toast("🔒 Locked in again. Three locks, one room.");
  render();
}

document.addEventListener("click", (event) => {
  const hotspot = event.target.closest("[data-hotspot]");
  if (hotspot) return examineHotspot(hotspot.dataset.hotspot);
  const panelBtn = event.target.closest("[data-panel-action]");
  if (panelBtn) return panelAction(panelBtn.dataset.panelAction, panelBtn);
  const item = event.target.closest("[data-item]");
  if (item) return selectItem(item.dataset.item);
});

els.hintBtn.addEventListener("click", () => {
  if (!hintReady()) return;
  state.hintsUsed += 1;
  state.lastProgressAt = Date.now(); // next hint must be earned by stalling again
  const hint = nextHint(state);
  note(`💡 Hint: ${hint}`);
  toast("💡 Hint added to your notes");
  sfx.reveal();
  render();
});
els.soundBtn.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled());
  els.soundBtn.textContent = soundEnabled() ? "Sound on" : "Sound off";
  if (soundEnabled()) sfx.click();
});
$("btn-help").addEventListener("click", () => { state.panel = "help"; sfx.examine(); render(); });
$("btn-reset").addEventListener("click", restart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.panel && state.panel !== "escaped") {
    state.panel = null;
    render();
  } else if (state.panel === "keypad" && /^\d$/.test(event.key)) {
    keypadKey(event.key);
  } else if (state.panel === "keypad" && event.key === "Backspace") {
    keypadKey("⌫");
  } else if (event.key.toLowerCase() === "h") {
    els.hintBtn.click();
  }
});

setInterval(renderClock, 250);
render();
