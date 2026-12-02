// Skyhold: Verdant Year — input: mouse clicks on beds, tool keys, well refill.
import { bedAt } from './render.js';
import { plantSeed, waterBed, tillBed, fertiliseBed, mulchBed, harvestBed, refillCan } from './crops.js';
import { placeScarecrow } from './pests.js';
import { TOOLS, TOOL_LABEL } from './state.js';
import { sfx } from './audio.js';

export function canvasPos(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (evt.clientX - rect.left) * scaleX, y: (evt.clientY - rect.top) * scaleY };
}

// Apply the current tool to a bed. Returns a message for the status line (or null).
export function applyTool(state, bed) {
  if (!bed) return null;
  let msg = null;
  switch (state.tool) {
    case 'hand':
      msg = harvestBed(state, bed);
      if (!msg) sfx.harvest();
      break;
    case 'can': {
      const before = state.canWater;
      msg = waterBed(state, bed);
      if (!msg && state.canWater < before) sfx.water();
      // A copper/silver can waters neighbours too.
      if (!msg && state.upgrades.can2) {
        const row = bed.greenhouse ? state.beds.slice(14) : state.beds.slice(0, 14);
        const idx = row.indexOf(bed);
        const nb = row[idx + 1];
        if (nb && nb.crop && state.canWater > 0) waterBed(state, nb);
      }
      if (!msg && state.upgrades.can3) {
        const row = bed.greenhouse ? state.beds.slice(14) : state.beds.slice(0, 14);
        for (const b of row) if (b.crop && state.canWater > 0) waterBed(state, b);
      }
      break;
    }
    case 'hoe':
      msg = tillBed(state, bed);
      if (!msg) sfx.plant();
      break;
    case 'seeds':
      msg = plantSeed(state, bed, state.selectedSeed);
      if (!msg) sfx.plant();
      break;
    case 'fertiliser':
      msg = fertiliseBed(state, bed);
      break;
    case 'mulch':
      msg = mulchBed(state, bed);
      break;
    case 'scarecrow':
      msg = placeScarecrow(state, bed);
      break;
    default:
      msg = 'Pick a tool first.';
  }
  if (msg) sfx.error();
  return msg;
}

export function bindInput(canvas, state, hooks) {
  const ui = hooks.ui;
  canvas.addEventListener('mousemove', (evt) => {
    ui.mouse = canvasPos(canvas, evt);
    ui.hoverBed = bedAt(state, ui.mouse.x, ui.mouse.y);
    hooks.onHover();
  });
  canvas.addEventListener('mouseleave', () => { ui.mouse = null; ui.hoverBed = null; });
  canvas.addEventListener('click', (evt) => {
    const pos = canvasPos(canvas, evt);
    // Clicking the well refills the can.
    const dx = pos.x - 800, dy = pos.y - 470;
    if (dx * dx + dy * dy < 900) { refillCan(state); hooks.onAction('Can refilled at the well.'); return; }
    const bed = bedAt(state, pos.x, pos.y);
    const msg = applyTool(state, bed);
    hooks.onAction(msg);
  });
  window.addEventListener('keydown', (evt) => {
    if (evt.target && (evt.target.tagName === 'INPUT' || evt.target.tagName === 'SELECT')) return;
    const k = evt.key.toLowerCase();
    const idx = ['1', '2', '3', '4', '5', '6', '7'].indexOf(k);
    if (idx >= 0 && idx < TOOLS.length) {
      state.tool = TOOLS[idx];
      hooks.onAction(`Tool: ${TOOL_LABEL[state.tool]}`);
    } else if (k === 'r') {
      refillCan(state);
      hooks.onAction('Can refilled at the well.');
    } else if (k === ' ' || k === 'enter') {
      evt.preventDefault();
      hooks.onEndDay();
    } else if (k === 'm') {
      hooks.onMute();
    }
  });
}
