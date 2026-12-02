// Skyhold: Verdant Year — canvas renderer: soil, crops at six stages, glasshouse,
// bees, crows, visitors, festival bunting and the watering can in the player's hand.
import { SEASON_COLORS, ALL_CROPS, seasonOf, dayInSeason, isFestivalDay } from './config.js';
import { cropOf, season } from './state.js';
import { critterPositions } from './pests.js';

export const VIEW = { w: 860, h: 600 };
const OPEN = { x: 24, y: 196, cols: 7, rows: 2, bw: 106, bh: 92, gap: 10 };
const GLASS = { x: 24, y: 56, cols: 6, bw: 106, bh: 76, gap: 10 };

export function bedRect(bed) {
  if (bed.greenhouse) {
    const i = bed.id - 14;
    return { x: GLASS.x + i * (GLASS.bw + GLASS.gap), y: GLASS.y, w: GLASS.bw, h: GLASS.bh };
  }
  const col = bed.id % 7;
  const row = Math.floor(bed.id / 7);
  return {
    x: OPEN.x + col * (OPEN.bw + OPEN.gap),
    y: OPEN.y + row * (OPEN.bh + OPEN.gap),
    w: OPEN.bw, h: OPEN.bh,
  };
}

export function bedAt(state, px, py) {
  for (const bed of state.beds) {
    const r = bedRect(bed);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return bed;
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, bed, cx, cy, s) {
  const crop = cropOf(bed);
  if (!crop) return;
  const stage = bed.stage;
  const col = crop.color;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  ctx.strokeStyle = crop.leaf;
  // Stems grow taller with stage.
  const h = 6 + stage * 7;
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(4, 0, 0, 10 - h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-5, 2, -2, 10 - h * 0.7); ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const [lx, ly, a] of [[-8, 2, -0.6], [8, 0, 0.6], [-6, -8, -0.9], [7, -7, 0.9]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (stage >= 2) {
    // Buds.
    ctx.fillStyle = '#fff8d6';
    for (const [bx, by] of [[-6, -12], [6, -14], [0, -18]]) {
      ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage >= 3) {
    // Fruit / flower heads, sized by stage.
    const r = stage === 3 ? 3.5 : stage === 4 ? 5 : 7;
    ctx.fillStyle = col;
    const spots = crop.id === 'pumpkin' ? [[0, 2]] : crop.id === 'corn' ? [[-5, -14], [5, -16]] : [[-8, -6], [8, -8], [0, -12]];
    for (const [fx, fy] of spots) {
      ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(fx - 2, fy - 2, r * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
    }
    if (crop.flower) {
      ctx.fillStyle = col;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 6, -14 + Math.sin(a) * 6, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffdf3e';
      ctx.beginPath(); ctx.arc(0, -14, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 5) {
    // Ripe glow + star pips.
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -6, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★'.repeat(bed.quality), 0, -26);
  }
  if (bed.aphids > 0) {
    ctx.fillStyle = '#222';
    for (let i = 0; i < bed.aphids; i++) {
      ctx.beginPath(); ctx.arc(-10 + i * 8, 6, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, bed, hover) {
  const r = bedRect(bed);
  const seasonName = season(state);
  ctx.save();
  // Soil.
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = bed.tilled ? (bed.water > 0 ? '#5d3a22' : '#7a4e2d') : '#9c8a6a';
  ctx.fill();
  ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 2; ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i); ctx.stroke();
  }
  if (bed.mulched) {
    ctx.fillStyle = 'rgba(210,170,90,0.5)';
    for (let i = 0; i < 6; i++) ctx.fillRect(r.x + 8 + i * 15, r.y + r.h - 12, 10, 4);
  }
  if (bed.fertilised) {
    ctx.fillStyle = '#8fce5a';
    ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🌿', r.x + 4, r.y + 14);
  }
  if (bed.pollinated) {
    ctx.fillStyle = '#ffe45e';
    ctx.font = '11px sans-serif';
    ctx.fillText('✦', r.x + r.w - 16, r.y + 14);
  }
  if (bed.greenhouse) {
    ctx.fillStyle = 'rgba(180,220,255,0.35)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  }
  if (bed.crop) {
    drawCrop(ctx, bed, r.x + r.w / 2, r.y + r.h - 16, bed.greenhouse ? 0.85 : 1);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ALL_CROPS[bed.crop].name, r.x + r.w / 2, r.y + r.h - 4);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(bed.tilled ? 'tilled — plant!' : 'untilled', r.x + r.w / 2, r.y + r.h / 2 + 4);
  }
  if (hover && hover.id === bed.id) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); ctx.stroke();
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 1.5;
    roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 14); ctx.stroke();
  }
  ctx.restore();
}

function drawCan(ctx, x, y, water) {
  ctx.save();
  ctx.translate(x, y);
  // Watering can in hand: body, spout, handle, falling drops.
  ctx.fillStyle = '#3f8fbf';
  roundRect(ctx, -16, -12, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f6f9f';
  ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(38, -14); ctx.lineTo(38, -8); ctx.lineTo(18, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2f6f9f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-4, -12, 10, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#7ec8ef';
  ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`💧${water}`, 1, 4);
  ctx.fillStyle = '#7ec8ef';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(40 + i * 4, -6 + i * 10, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, state, ui) {
  const t = ui.time || 0;
  const seasonName = season(state);
  const pal = SEASON_COLORS[seasonName];
  const W = VIEW.w, H = VIEW.h;
  // Sky + grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 140);
  sky.addColorStop(0, pal.sky); sky.addColorStop(1, '#fff8e0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 140);
  ctx.fillStyle = pal.grass; ctx.fillRect(0, 140, W, H - 140);
  ctx.fillStyle = pal.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % W, gy = 150 + ((i * 89) % (H - 170));
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Sun / moon and clouds.
  ctx.fillStyle = seasonName === 'Winter' ? '#fff' : '#ffdf3e';
  ctx.beginPath(); ctx.arc(790, 40, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy] of [[120, 34], [420, 56], [620, 26]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 42, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (state.weather === 'Rain' || state.weather === 'Storm') {
    ctx.strokeStyle = 'rgba(120,160,220,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const x = (i * 67 + t * 0.12) % W, y = (i * 41 + t * 0.35) % 140;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
    }
  }
  // Greenhouse frame + label.
  ctx.save();
  roundRect(ctx, GLASS.x - 8, GLASS.y - 26, GLASS.cols * (GLASS.bw + GLASS.gap) + 6, GLASS.bh + 40, 14);
  ctx.fillStyle = 'rgba(200,235,255,0.45)'; ctx.fill();
  ctx.strokeStyle = '#7fb3d5'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#2f5d7a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`🏠 Greenhouse ${state.upgrades.heater ? '• heater on — grows all winter' : '• 6 beds'}`, GLASS.x, GLASS.y - 10);
  ctx.restore();
  // Open-field label.
  ctx.fillStyle = '#2f4d1a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 Open beds — 14', OPEN.x, OPEN.y - 10);
  // Beds.
  for (const bed of state.beds) drawBed(ctx, state, bed, ui.hoverBed);
  // Beehive.
  if (state.upgrades.hive) {
    ctx.save(); ctx.translate(800, 170);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a1a';
    ctx.fillRect(-16, -4, 32, 3); ctx.fillRect(-14, 6, 28, 3);
    ctx.fillStyle = '#2f4d1a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🍯 hive', 0, 34);
    ctx.restore();
  }
  // Scarecrow.
  if (state.scarecrows > 0 || state.upgrades.scarecrow) {
    ctx.save(); ctx.translate(800, 330);
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.moveTo(-18, -32); ctx.lineTo(18, -32); ctx.stroke();
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(0, -50, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5d76e'; ctx.fillRect(-14, -32, 28, 22);
    ctx.restore();
  }
  // Well (refill the can).
  ctx.save(); ctx.translate(800, 470);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-18, -12, 36, 24);
  ctx.fillStyle = '#5d8a9c'; ctx.beginPath(); ctx.ellipse(0, -12, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-14, -30); ctx.moveTo(14, -12); ctx.lineTo(14, -30); ctx.stroke();
  ctx.fillStyle = '#a33'; ctx.beginPath(); ctx.moveTo(-18, -30); ctx.lineTo(18, -30); ctx.lineTo(0, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2f4d1a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('💧 well (R)', 0, 30);
  ctx.restore();
  // Path + visitors.
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(0, 500, W, 34);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < W; x += 46) ctx.fillRect(x, 514, 22, 5);
  state.visitors.forEach((v, i) => {
    const vx = v.x * W;
    const bob = Math.sin(t * 0.004 + i * 2) * 2;
    ctx.save(); ctx.translate(vx, 512 + bob);
    ctx.fillStyle = ['#e23b2e', '#3f8fbf', '#8a5a9c', '#2f7d32'][i % 4];
    ctx.beginPath(); ctx.arc(0, -16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-6, -10, 12, 18);
    ctx.fillStyle = '#222'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(v.name, 0, 22);
    ctx.restore();
  });
  // Critters.
  const crit = critterPositions(state, t);
  for (const b of crit.bees) {
    ctx.save(); ctx.translate(b.x * W, b.y * H);
    ctx.fillStyle = '#ffcf3e'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.fillRect(-1, -4, 2, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(-3, -5, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const l of crit.ladybugs) {
    ctx.save(); ctx.translate(l.x * W, l.y * H);
    ctx.fillStyle = '#d21f1f'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-1, -1, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const c of crit.crows) {
    ctx.save(); ctx.translate(c.x * W, c.y * H);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(18, -3); ctx.lineTo(18, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Festival bunting.
  if (isFestivalDay(state.day) || ui.festival) {
    ctx.save();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(W / 2, 190, W, 150); ctx.stroke();
    const cols = ['#e23b2e', '#ffd23e', '#3f8fbf', '#8fce5a', '#ff5e8a'];
    for (let i = 0; i < 22; i++) {
      const x = (i / 21) * W;
      const y = 150 + Math.sin((i / 21) * Math.PI) * 26;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 14); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#7a2e0e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🎪 SKY FESTIVAL — GARDEN SHOW DAY 🎪', W / 2, 178);
    ctx.restore();
  }
  // Winter snow.
  if (seasonName === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 30; i++) {
      const x = (i * 173 + t * 0.02) % W, y = (i * 97 + t * 0.05) % H;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Tool in hand follows the mouse.
  if (ui.mouse && state.tool === 'can') drawCan(ctx, ui.mouse.x, ui.mouse.y - 8, state.canWater);
  if (ui.mouse && state.tool !== 'can') {
    ctx.save();
    ctx.font = '22px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText({ hand: "🤚", hoe: "⛏", seeds: "🌱", fertiliser: "🌿", mulch: "🍂", scarecrow: "🧑‍🌾" }[state.tool] || "🤚", ui.mouse.x + 8, ui.mouse.y - 8);
    ctx.restore();
  }
  // Hovered bed tooltip.
  if (ui.hoverBed) {
    const bed = ui.hoverBed;
    const r = bedRect(bed);
    ctx.save();
    ctx.fillStyle = 'rgba(20,30,20,0.92)';
    const lines = bed.crop
      ? [`${ALL_CROPS[bed.crop].name} — stage ${bed.stage + 1}/6`, `Water ${'💧'.repeat(bed.water)}${bed.mulched ? ' • mulched' : ''}${bed.fertilised ? ' • fed' : ''}${bed.pollinated ? ' • ✦ pollinated' : ''}`, bed.stage === 5 ? `Ripe! ${'★'.repeat(bed.quality)} — click with the Hand tool to harvest` : `${ALL_CROPS[bed.crop].days - bed.daysPlanted} days to ripe`]
      : [bed.tilled ? 'Tilled bed — plant a seed' : 'Untilled soil — use the hoe'];
    const w = 250, h = lines.length * 18 + 14;
    const tx = Math.min(r.x, W - w - 8), ty = Math.max(8, r.y - h - 8);
    roundRect(ctx, tx, ty, w, h, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left';
    lines.forEach((ln, i) => ctx.fillText(ln, tx + 10, ty + 20 + i * 18));
    ctx.restore();
  }
}
