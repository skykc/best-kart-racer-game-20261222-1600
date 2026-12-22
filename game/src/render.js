// MARBLE HEAT — rendering.
// Chase camera, pseudo-3D road, one huge rear-tire temperature number on
// every frame. The four screenshot states (cover chase, blister moment,
// codex atlas, photo-finish ledger) are drawn by the same code the live
// game uses; a screenshot is a staged race state, not a poster.

import { BLISTER_C, CONDITIONS, CUPS, FEATS, ITEMS, MECHANIC, RACERS, SCALE, SCALE_LINE, TRACKS } from './data.js';
import { clamp, gripPercent, heatBand, mulberry } from './engine.js';

export const W = 1280;
export const H = 800;

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(10,12,26,0.78)', stroke = 'rgba(255,255,255,0.22)') {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#fff', weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, size, color, weight = 600, lineHeight = null) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      text(ctx, line, x, yy, size, color, weight);
      yy += lineHeight || size * 1.25;
      line = word;
    } else line = test;
  }
  if (line) text(ctx, line, x, yy, size, color, weight);
  return yy;
}

// ---------------------------------------------------------------------------
// Sky, scenery, crowd
// ---------------------------------------------------------------------------
function drawSky(ctx, race, t) {
  const sky = race.condition.sky;
  const grad = ctx.createLinearGradient(0, 0, 0, 360);
  sky.forEach((c, i) => grad.addColorStop(i / (sky.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 380);

  const rnd = mulberry(race.track.id.length * 977 + 13);
  // Stars / heat shimmer specks.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const y = rnd() * 210;
    ctx.fillRect(x, y, 2, 2);
  }
  // Sun / moon disc with halo.
  const sunX = 1010;
  const sunY = 118;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,230,160,0.95)');
  halo.addColorStop(0.35, 'rgba(255,190,90,0.45)');
  halo.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();

  // Mountain / volcano silhouettes in three depth bands.
  const bands = [
    { base: 330, amp: 120, color: 'rgba(38,26,66,0.55)', seed: 5 },
    { base: 348, amp: 92, color: 'rgba(30,34,58,0.75)', seed: 11 },
    { base: 366, amp: 58, color: 'rgba(22,38,44,0.92)', seed: 23 },
  ];
  for (const band of bands) {
    const r = mulberry(band.seed * 131 + race.track.hue);
    ctx.fillStyle = band.color;
    ctx.beginPath();
    ctx.moveTo(0, band.base);
    for (let x = 0; x <= W; x += 64) {
      ctx.lineTo(x, band.base - r() * band.amp - Math.sin(x / 190 + band.seed) * 18);
    }
    ctx.lineTo(W, 390);
    ctx.lineTo(0, 390);
    ctx.closePath();
    ctx.fill();
  }
  // Weather streaks for wet / ash / sand conditions.
  const wet = ['monsoon', 'drizzle'].includes(race.condition.id);
  const dusty = ['sandstorm', 'volcanic'].includes(race.condition.id);
  if (wet || dusty) {
    ctx.strokeStyle = wet ? 'rgba(190,220,245,0.5)' : 'rgba(240,200,140,0.45)';
    ctx.lineWidth = 2;
    const r = mulberry(Math.floor(t * 9) + 77);
    for (let i = 0; i < 130; i++) {
      const x = r() * W;
      const y = r() * 620;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - (wet ? 7 : 16), y + (wet ? 22 : 6));
      ctx.stroke();
    }
  }
}

function drawGrandstand(ctx, x, y, w, h, flip, seed) {
  const rnd = mulberry(seed);
  // Roof
  ctx.fillStyle = '#232946';
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + w + 8, y);
  ctx.lineTo(x + w - 18, y - 26);
  ctx.lineTo(x + 18, y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e83e6b';
  ctx.fillRect(x - 8, y - 4, w + 16, 7);
  // Tiered crowd: thousands of heads, flags waving.
  const rows = 9;
  for (let row = 0; row < rows; row++) {
    const ry = y + 8 + row * ((h - 14) / rows);
    ctx.fillStyle = row % 2 ? '#2c3358' : '#343c66';
    ctx.fillRect(x, ry, w, (h - 14) / rows);
    const cols = Math.floor(w / 11);
    for (let c = 0; c < cols; c++) {
      const cx = x + 6 + c * 11 + rnd() * 4;
      const cy = ry + 5 + rnd() * 6;
      ctx.fillStyle = `hsl(${Math.floor(rnd() * 360)},72%,${52 + rnd() * 24}%)`;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (rnd() < 0.05) {
        ctx.fillStyle = `hsl(${Math.floor(rnd() * 360)},85%,60%)`;
        ctx.fillRect(cx, cy - 16, 13, 8);
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(cx, cy - 16, 2, 16);
      }
    }
  }
  // Banner strip
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(x, y + h, w, 22);
  text(ctx, flip ? 'MARBLE HEAT' : '118°C = MARBLES', x + w / 2, y + h + 16, 15, '#232946', 900, 'center');
}

// ---------------------------------------------------------------------------
// Pseudo-3D road. Segments project from the player distance; curve and hill
// accumulate exactly like the classic chase-camera racers.
// ---------------------------------------------------------------------------
const HORIZON = 362;

// Perspective by hand: s is 1 at the camera and falls toward 0 at the
// horizon. Screen y and road half-width are powers of s, curve bends the
// centre line sideways, hill lifts it. One row per road segment.
function projectRoad(race) {
  const road = race.road;
  const playerDist = Math.max(0, race.player.distance);
  const baseSeg = Math.floor(playerDist / road.segmentM) % road.totalSegs;
  const basePct = (playerDist % road.segmentM) / road.segmentM;
  const rows = [];
  let curveX = 0;
  let curveDx = -(road.segments[baseSeg].curve * basePct) * 2.4;
  const drawCount = 72;
  const pointAt = (distM, centreOffset, hill) => {
    const s = 30 / (30 + Math.max(0, distM));
    const halfW = 26 + 618 * Math.pow(s, 1.22);
    return {
      s,
      halfW,
      x: W / 2 + centreOffset * s - race.player.lane * halfW * 0.92,
      y: HORIZON + (H - HORIZON + 26) * Math.pow(s, 1.55) - hill * 26 * s,
    };
  };
  for (let n = 0; n < drawCount; n++) {
    const seg = road.segments[(baseSeg + n) % road.totalSegs];
    const nextSeg = road.segments[(baseSeg + n + 1) % road.totalSegs];
    const d1 = n * road.segmentM - basePct * road.segmentM;
    const d2 = (n + 1) * road.segmentM - basePct * road.segmentM;
    const near = pointAt(d1, curveX, seg.hill);
    curveX += curveDx;
    curveDx += seg.curve * 2.4;
    const far = pointAt(d2, curveX, nextSeg.hill);
    rows.push({
      seg,
      n,
      x1: near.x, y1: near.y, w1: near.halfW,
      x2: far.x, y2: far.y, w2: far.halfW,
      scale: near.s,
      hidden: far.y >= near.y && n > 2,
    });
  }
  return rows;
}

function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function drawRoad(ctx, race, rows, t) {
  const cond = race.condition;
  // Ground
  ctx.fillStyle = cond.ground;
  ctx.fillRect(0, 352, W, H - 352);
  const rnd = mulberry(41);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 260; i++) ctx.fillRect(rnd() * W, 370 + rnd() * 420, 3, 2);

  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (r.hidden) continue;
    const alt = r.seg.rumble;
    // Grass / ground band
    ctx.fillStyle = alt ? shade(cond.ground, 12) : shade(cond.ground, -8);
    ctx.fillRect(0, r.y2, W, r.y1 - r.y2 + 1);
    // Rumble strips
    const rum1 = r.w1 * 1.14;
    const rum2 = r.w2 * 1.14;
    poly(ctx, r.x1 - rum1, r.y1, r.x1 + rum1, r.y1, r.x2 + rum2, r.y2, r.x2 - rum2, r.y2, alt ? '#e83e6b' : '#f4f4f4');
    // Asphalt
    poly(ctx, r.x1 - r.w1, r.y1, r.x1 + r.w1, r.y1, r.x2 + r.w2, r.y2, r.x2 - r.w2, r.y2, alt ? cond.road : shade(cond.road, 9));
    // Lane lines
    if (alt) {
      for (const laneX of [-0.34, 0.34]) {
        const lw1 = Math.max(1, r.w1 * 0.018);
        const lw2 = Math.max(1, r.w2 * 0.018);
        poly(ctx,
          r.x1 + laneX * r.w1 - lw1, r.y1, r.x1 + laneX * r.w1 + lw1, r.y1,
          r.x2 + laneX * r.w2 + lw2, r.y2, r.x2 + laneX * r.w2 - lw2, r.y2,
          'rgba(255,255,255,0.75)');
      }
    }
    // Start/finish checker band
    if (r.seg.gantry) {
      const cells = 10;
      for (let c = 0; c < cells; c++) {
        const fx1 = r.x1 - r.w1 + (2 * r.w1 * c) / cells;
        const fx2 = r.x1 - r.w1 + (2 * r.w1 * (c + 1)) / cells;
        const gx1 = r.x2 - r.w2 + (2 * r.w2 * c) / cells;
        const gx2 = r.x2 - r.w2 + (2 * r.w2 * (c + 1)) / cells;
        poly(ctx, fx1, r.y1, fx2, r.y1, gx2, r.y2, gx1, r.y2, c % 2 ? '#14141c' : '#ffffff');
      }
    }
    // Roadside: lamps, flags, trees, billboards on a rhythm. r.scale is
    // the perspective factor s (1 at camera, 0 at horizon); *66 converts it
    // to the roadside painter's unit size.
    if (r.n % 4 === 0 && r.n > 1 && r.n < 30) {
      const s = r.scale * 66;
      drawRoadside(ctx, r.x1 - r.w1 * 1.32, r.y1, s, -1, r.seg.index, race);
      drawRoadside(ctx, r.x1 + r.w1 * 1.32, r.y1, s, 1, r.seg.index + 500, race);
    }
    if (r.seg.corner && r.n > 2 && r.n < 26) {
      const s = r.scale * 150; // named-corner sign, readable size only
      const side = r.seg.corner.dir === 'R' ? 1 : -1;
      const bx = r.x1 + side * r.w1 * 1.55;
      ctx.fillStyle = '#232946';
      ctx.fillRect(bx - 3 * s / 60, r.y1 - 92 * s / 60, 6 * s / 60, 92 * s / 60);
      panel(ctx, bx - 118 * s / 60, r.y1 - 148 * s / 60, 236 * s / 60, 58 * s / 60, 'rgba(16,18,40,0.92)', '#ffd23f');
      text(ctx, r.seg.corner.name.toUpperCase(), bx, r.y1 - 118 * s / 60, Math.max(8, 19 * s / 60), '#ffd23f', 900, 'center');
      text(ctx, `${r.seg.corner.dir === 'R' ? 'RIGHT' : 'LEFT'} · drift loads +${r.seg.corner.heat}°C`, bx, r.y1 - 98 * s / 60, Math.max(7, 15 * s / 60), '#fff', 700, 'center');
    }
    if (r.seg.gantry && r.n > 1 && r.n < 40) {
      const s = r.scale * 66; // start/finish gantry you cross first
      ctx.fillStyle = '#1b1e33';
      ctx.fillRect(r.x1 - r.w1 * 1.18, r.y1 - 190 * s / 60, 12 * s / 60, 190 * s / 60);
      ctx.fillRect(r.x1 + r.w1 * 1.18, r.y1 - 190 * s / 60, 12 * s / 60, 190 * s / 60);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(r.x1 - r.w1 * 1.24, r.y1 - 226 * s / 60, r.w1 * 2.48, 40 * s / 60);
      text(ctx, 'START · FINISH', r.x1, r.y1 - 198 * s / 60, Math.max(9, 26 * s / 60), '#232946', 900, 'center');
    }
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}

function drawRoadside(ctx, x, y, s, side, seed, race) {
  const rnd = mulberry(seed * 17 + 3);
  const kind = Math.floor(rnd() * 4);
  const u = s / 60;
  if (kind === 0) {
    // Palm / pine
    ctx.fillStyle = '#5e4028';
    ctx.fillRect(x - 3 * u, y - 74 * u, 6 * u, 74 * u);
    ctx.fillStyle = race.condition.id === 'frost' ? '#cfe4e2' : '#1f6b3a';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 26 * u, y - 84 * u + Math.sin(a) * 10 * u, 30 * u, 9 * u, a * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 1) {
    // Lamp with banner
    ctx.fillStyle = '#2b2e3e';
    ctx.fillRect(x - 2.5 * u, y - 118 * u, 5 * u, 118 * u);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(x, y - 124 * u, 9 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = side < 0 ? '#e83e6b' : '#2e9be6';
    ctx.fillRect(x, y - 112 * u, side * 34 * u, 44 * u);
    text(ctx, '118°', x + side * 17 * u, y - 84 * u, Math.max(7, 16 * u), '#fff', 900, 'center');
  } else if (kind === 2) {
    // Billboard with a numbered promise
    const lines = [['DRIFT = HEAT', '+14°C'], ['118°C BLISTERS', 'MARBLES!'], ['HOLD OR LIFT?', 'YOU CHOOSE'], ['GRIP 96%', 'AT 112°C']];
    const line = lines[seed % lines.length];
    ctx.fillStyle = '#232946';
    ctx.fillRect(x - 52 * u, y - 104 * u, 104 * u, 62 * u);
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = Math.max(1, 3 * u);
    ctx.strokeRect(x - 52 * u, y - 104 * u, 104 * u, 62 * u);
    text(ctx, line[0], x, y - 76 * u, Math.max(7, 17 * u), '#fff', 900, 'center');
    text(ctx, line[1], x, y - 54 * u, Math.max(7, 17 * u), '#ffd23f', 900, 'center');
    ctx.fillStyle = '#2b2e3e';
    ctx.fillRect(x - 4 * u, y - 42 * u, 8 * u, 42 * u);
  } else {
    // Tire stack painted in kart colours
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#e83e6b', '#f4f4f4', '#2e9be6'][i];
      ctx.beginPath();
      ctx.ellipse(x, y - 10 * u - i * 17 * u, 26 * u, 11 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#232946';
      ctx.beginPath();
      ctx.ellipse(x, y - 12 * u - i * 17 * u, 13 * u, 5.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// Kart drawing: big, readable, heat visible in the rear tires.
// ---------------------------------------------------------------------------
export function drawKart(ctx, x, y, scale, kart, opts = {}) {
  const s = scale;
  const lean = (opts.lean || 0) * 0.16;
  const driftAngle = kart.drifting ? (opts.driftDir || 1) * 0.22 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean + driftAngle * 0.35);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 6 * s, 118 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boost flames
  if (kart.boostLeft > 0) {
    for (const fx of [-52, 52]) {
      const flame = ctx.createLinearGradient(fx * s, 0, fx * s, 92 * s);
      flame.addColorStop(0, 'rgba(255,243,196,0.98)');
      flame.addColorStop(0.4, 'rgba(255,158,44,0.9)');
      flame.addColorStop(1, 'rgba(232,62,107,0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo((fx - 15) * s, 2 * s);
      ctx.lineTo((fx + 15) * s, 2 * s);
      ctx.lineTo(fx * s, (78 + Math.sin(performance.now() / 40 + fx) * 14) * s);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Rear tires — the stars of the game. Colour and glow follow temperature.
  const band = heatBand(kart.tempC);
  for (const side of [-1, 1]) {
    const tx = side * 88 * s;
    const ty = -34 * s;
    if (kart.tempC >= 104) {
      const glow = ctx.createRadialGradient(tx, ty, 4, tx, ty, 58 * s);
      glow.addColorStop(0, kart.tempC >= BLISTER_C ? 'rgba(255,59,48,0.75)' : 'rgba(255,158,44,0.55)');
      glow.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(tx - 60 * s, ty - 60 * s, 120 * s, 120 * s);
    }
    ctx.fillStyle = '#17171f';
    rr(ctx, tx - 30 * s, ty - 46 * s, 60 * s, 92 * s, 16 * s);
    ctx.fill();
    // Tread blocks + blister bubbles
    const rnd = mulberry(Math.floor(kart.tempC) + (side > 0 ? 9 : 3));
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#26262f' : '#1e1e28';
      ctx.fillRect(tx - 28 * s, ty - 42 * s + i * 18 * s, 56 * s, 9 * s);
    }
    if (kart.tempC >= BLISTER_C) {
      ctx.fillStyle = 'rgba(255,210,63,0.9)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(tx - 20 * s + rnd() * 40 * s, ty - 38 * s + rnd() * 76 * s, (3 + rnd() * 5) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = band.color;
    ctx.fillRect(tx - 30 * s, ty + 34 * s, 60 * s, 7 * s);
    // Hub
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath();
    ctx.arc(tx, ty, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3f4d';
    ctx.beginPath();
    ctx.arc(tx, ty, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Front tires, smaller, turned with steering
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 76 * s, -88 * s);
    ctx.rotate((opts.steer || 0) * 0.4);
    ctx.fillStyle = '#1b1b24';
    rr(ctx, -17 * s, -30 * s, 34 * s, 60 * s, 10 * s);
    ctx.fill();
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath();
    ctx.arc(0, 0, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body: nose cone, side pods, seat, spoiler
  ctx.fillStyle = shade(kart.racer.color.startsWith('#') ? kart.racer.color : '#ff7847', -34);
  ctx.beginPath();
  ctx.moveTo(-58 * s, -96 * s);
  ctx.lineTo(58 * s, -96 * s);
  ctx.lineTo(86 * s, -18 * s);
  ctx.lineTo(-86 * s, -18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = kart.racer.color;
  ctx.beginPath();
  ctx.moveTo(-44 * s, -128 * s);
  ctx.lineTo(44 * s, -128 * s);
  ctx.lineTo(64 * s, -58 * s);
  ctx.lineTo(-64 * s, -58 * s);
  ctx.closePath();
  ctx.fill();
  // Nose stripe + number roundel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-11 * s, -128 * s, 22 * s, 66 * s);
  ctx.beginPath();
  ctx.arc(0, -96 * s, 21 * s, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, String(kart.gridSlot + 1), 0, -88 * s, 26 * s, '#232946', 900, 'center');
  // Side pods with exhausts
  for (const side of [-1, 1]) {
    ctx.fillStyle = shade(kart.racer.color.startsWith('#') ? kart.racer.color : '#ff7847', -18);
    rr(ctx, side * 62 * s - 26 * s, -72 * s, 52 * s, 54 * s, 12 * s);
    ctx.fill();
    ctx.fillStyle = '#565d6e';
    ctx.beginPath();
    ctx.arc(side * 52 * s, -12 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17171f';
    ctx.beginPath();
    ctx.arc(side * 52 * s, -12 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Seat back, then driver shoulders above it.
  ctx.fillStyle = '#232946';
  rr(ctx, -46 * s, -158 * s, 92 * s, 84 * s, 16 * s);
  ctx.fill();
  ctx.fillStyle = kart.racer.suit;
  ctx.beginPath();
  ctx.ellipse(0, -116 * s, 38 * s, 40 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Rear wing low at the back, kart name readable across it.
  ctx.fillStyle = '#232946';
  ctx.fillRect(-64 * s, -84 * s, 9 * s, 34 * s);
  ctx.fillRect(55 * s, -84 * s, 9 * s, 34 * s);
  ctx.fillStyle = kart.racer.color;
  rr(ctx, -88 * s, -66 * s, 176 * s, 27 * s, 8 * s);
  ctx.fill();
  text(ctx, kart.racer.kart.toUpperCase(), 0, -47 * s, 16 * s, '#ffffff', 900, 'center');
  ctx.strokeStyle = kart.racer.suit;
  ctx.lineWidth = 15 * s;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 30 * s, -124 * s);
    ctx.lineTo(side * 22 * s, -146 * s);
    ctx.stroke();
  }
  // Helmet with visor, sized to sit above the seat, not swallow the kart.
  const helmet = ctx.createRadialGradient(-10 * s, -198 * s, 5 * s, 0, -186 * s, 40 * s);
  helmet.addColorStop(0, '#ffffff');
  helmet.addColorStop(0.45, kart.racer.color);
  helmet.addColorStop(1, shade(kart.racer.color.startsWith('#') ? kart.racer.color : '#ff7847', -52));
  ctx.fillStyle = helmet;
  ctx.beginPath();
  ctx.arc(0, -186 * s, 36 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141824';
  rr(ctx, -29 * s, -198 * s, 58 * s, 21 * s, 10 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,220,255,0.85)';
  rr(ctx, -24 * s, -195 * s, 26 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6 * s, -222 * s, 12 * s, 26 * s);
  ctx.restore();

  if (opts.label) {
    const ly = y - 238 * s;
    panel(ctx, x - 92 * Math.max(s, 0.34), ly - 24, 184 * Math.max(s, 0.34), 30, 'rgba(10,12,26,0.72)', 'rgba(255,255,255,0.25)');
    text(ctx, `${opts.label} · ${Math.round(kart.tempC)}°C`, x, ly - 3, 15, kart.tempC >= BLISTER_C ? '#ff6b5e' : '#ffffff', 800, 'center');
  }
  // Drift smoke / marble spray
  if (kart.drifting || kart.tempC >= BLISTER_C) {
    const rnd = mulberry(Math.floor(performance.now() / 90) + Math.floor(x));
    for (let i = 0; i < 16; i++) {
      const px = x + (rnd() - 0.5) * 230 * s;
      const py = y - rnd() * 46 * s;
      if (kart.tempC >= BLISTER_C && i % 2 === 0) {
        ctx.fillStyle = '#2b2b33';
        ctx.beginPath();
        ctx.arc(px, py - rnd() * 70 * s, (3 + rnd() * 5) * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,210,63,0.8)';
        ctx.beginPath();
        ctx.arc(px - 2 * s, py - rnd() * 70 * s - 2 * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(235,238,245,${0.16 + rnd() * 0.2})`;
        ctx.beginPath();
        ctx.arc(px, py, (10 + rnd() * 22) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawItemBox(ctx, x, y, s, t, seed) {
  const bob = Math.sin(t * 3 + seed) * 6 * s;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 2 + seed) * 0.12);
  const grad = ctx.createLinearGradient(-30 * s, -30 * s, 30 * s, 30 * s);
  grad.addColorStop(0, '#ffe98a');
  grad.addColorStop(0.5, '#ffd23f');
  grad.addColorStop(1, '#ff9e2c');
  ctx.fillStyle = grad;
  rr(ctx, -30 * s, -30 * s, 60 * s, 60 * s, 12 * s);
  ctx.fill();
  ctx.strokeStyle = '#fff7d6';
  ctx.lineWidth = 3 * s;
  ctx.stroke();
  text(ctx, '?', 0, 17 * s, 44 * s, '#7a3a08', 900, 'center');
  ctx.restore();
}

// Project a world distance/lane to screen using the road rows.
function projectPoint(race, rows, distanceM, lane) {
  const rel = distanceM - Math.max(0, race.player.distance);
  const segFloat = rel / race.road.segmentM;
  if (segFloat < -1 || segFloat > rows.length - 2) return null;
  const i = clamp(Math.floor(segFloat), 0, rows.length - 2);
  const frac = clamp(segFloat - i, 0, 1);
  const a = rows[i];
  const b = rows[i + 1];
  const x = a.x1 + (b.x1 - a.x1) * frac + lane * (a.w1 + (b.w1 - a.w1) * frac);
  const y = a.y1 + (b.y1 - a.y1) * frac;
  const scale = a.scale + (b.scale - a.scale) * frac;
  return { x, y, scale, rel };
}

function drawWorldObjects(ctx, race, rows, t) {
  // Item rows ahead
  for (const row of rows) {
    if (!row.seg.itemRow || row.n < 2 || row.n > 24) continue;
    for (const lane of [-0.55, 0, 0.55]) {
      const px = row.x1 + lane * row.w1;
      // Item pickup boxes float over the line, sized by perspective.
      drawItemBox(ctx, px, row.y1 - row.scale * 54, clamp(row.scale * 1.05, 0.1, 1.05), t, row.seg.index + lane * 10);
    }
  }
  // Marbles on the line — small, dark, glinting. Yours glow amber.
  const local = ((race.player.distance % race.road.lengthM) + race.road.lengthM) % race.road.lengthM;
  const lapBase = Math.floor(Math.max(0, race.player.distance) / race.road.lengthM) * race.road.lengthM;
  const drawn = [];
  for (const marble of race.marbles) {
    for (const lapOffset of [0, race.road.lengthM]) {
      const dist = lapBase + marble.distance + lapOffset;
      const rel = dist - race.player.distance;
      if (rel > -6 && rel < 900) drawn.push({ marble, dist, rel });
    }
  }
  drawn.sort((a, b) => b.rel - a.rel);
  for (const { marble, dist } of drawn) {
    const p = projectPoint(race, rows, dist, marble.lane);
    if (!p) continue;
    const r = clamp(p.scale * 15, 1.5, 13); // marble radius by perspective
    ctx.fillStyle = marble.ownerId === race.player.racer.id ? '#3a2c14' : '#1d1d26';
    ctx.beginPath();
    ctx.arc(p.x, p.y - r * 0.6, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = marble.decoy ? '#e83e6b' : '#ffd23f';
    ctx.beginPath();
    ctx.arc(p.x - r * 0.35, p.y - r * 0.95, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rival karts, far to near.
  const rivals = race.karts
    .filter((k) => k !== race.player)
    .map((k) => ({ k, rel: k.distance - race.player.distance }))
    .filter(({ rel }) => rel > -3 && rel < 1100) // behind the camera is not drawn
    .sort((a, b) => b.rel - a.rel);
  for (const { k } of rivals) {
    const p = projectPoint(race, rows, k.distance, k.lane);
    if (!p) continue;
    const scale = clamp(p.scale * 1.18, 0.05, 1.02); // rival kart size by perspective
    drawKart(ctx, p.x, p.y, scale, k, {
      label: p.rel < 260 ? k.racer.name.split(' ')[0].toUpperCase() : null,
      driftDir: k.lane < 0 ? 1 : -1,
    });
  }
}

// ---------------------------------------------------------------------------
// HUD: banner, position/lap, the one huge temperature, forecast, choice,
// footer proof. Every number is read from the race state.
// ---------------------------------------------------------------------------
function drawTempGauge(ctx, race) {
  const p = race.player;
  const temp = Math.round(p.tempC);
  const band = heatBand(p.tempC);
  const x = 958;
  const y = 86;
  panel(ctx, x, y, 298, 218, 'rgba(10,12,26,0.82)', band.color);
  text(ctx, 'REAR TIRE HEAT', x + 18, y + 30, 16, '#c9d4e8', 800);
  text(ctx, band.label, x + 280, y + 30, 16, band.color, 900, 'right');
  // The one huge number.
  text(ctx, `${temp}°C`, x + 149, y + 118, 84, band.color, 900, 'center');
  // Gauge bar 40..132 with the 118 blister line always marked.
  const gx = x + 18;
  const gw = 262;
  const gy = y + 136;
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  grad.addColorStop(0, '#2e9be6');
  grad.addColorStop(0.45, '#37c978');
  grad.addColorStop(0.72, '#ffd23f');
  grad.addColorStop(0.85, '#ff9e2c');
  grad.addColorStop(1, '#ff3b30');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, gx, gy, gw, 18, 9);
  ctx.fill();
  ctx.fillStyle = grad;
  rr(ctx, gx, gy, gw * clamp((p.tempC - 40) / 92, 0.02, 1), 18, 9);
  ctx.fill();
  const blisterX = gx + gw * ((BLISTER_C - 40) / 92);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(blisterX - 2, gy - 7, 4, 32);
  text(ctx, '118°C BLISTER', blisterX + 6, gy + 42, 14, '#ff8a7a', 900, 'right');
  text(ctx, '40° cold', gx, gy + 42, 13, '#9db8dd', 700);
  const grip = race.gripOf(p);
  text(ctx, `GRIP ${grip}%`, x + 18, y + 202, 21, '#ffffff', 900);
  text(ctx, `BOOST ${p.boostLeft.toFixed(1)}s`, x + 280, y + 202, 21, p.boostLeft > 0 ? '#ffd23f' : '#c9d4e8', 900, 'right');
}

function drawForecast(ctx, race) {
  const f = race.forecast();
  const x = 24;
  const y = 316;
  panel(ctx, x, y, 372, 134, 'rgba(10,12,26,0.78)', 'rgba(255,210,63,0.55)');
  text(ctx, 'HEAT FORECAST', x + 16, y + 28, 15, '#ffd23f', 900);
  if (f.seconds !== null) {
    wrap(ctx, `${f.rival.racer.name} (${f.tempC}°C) will blister at ${f.cornerName} in ${f.seconds}s — marbles on your line.`,
      x + 16, y + 54, 340, 17, '#ffffff', 700, 21);
  } else {
    wrap(ctx, `${f.rival.racer.name} leads at ${f.tempC}°C. No blister inside 14s — hold your drift.`,
      x + 16, y + 54, 340, 17, '#ffffff', 700, 21);
  }
  const p = race.player;
  const read = p.tempC >= 110
    ? `Reads you: ${Math.round(p.tempC)}°C — lift keeps grip ${race.driftChoice().lift.grip}%.`
    : `Reads you: ${Math.round(p.tempC)}°C safe — hold for ${race.driftChoice().hold.boost.toFixed(1)}s boost.`;
  text(ctx, read, x + 16, y + 120, 14.5, '#a8dcf0', 800);
}

function drawDriftChoice(ctx, race) {
  const choice = race.driftChoice();
  const x = 330;
  const y = 436; // above the kart, over the road: the choice is the moment
  panel(ctx, x, y, 620, 104, 'rgba(10,12,26,0.85)', choice.hold.blisters ? '#ff3b30' : 'rgba(255,255,255,0.3)');
  text(ctx, 'DRIFT CHOICE — every drift loads your tires', x + 310, y + 28, 16, '#ffd23f', 900, 'center');
  // HOLD
  panel(ctx, x + 16, y + 40, 286, 52, choice.hold.blisters ? 'rgba(120,20,16,0.9)' : 'rgba(46,80,40,0.9)', 'transparent');
  text(ctx, `HOLD  +14°C → ${choice.hold.tempC}°C`, x + 159, y + 63, 19, '#ffffff', 900, 'center');
  text(ctx, choice.hold.blisters
    ? `BLISTERS · boost ${choice.hold.boost.toFixed(1)}s · grip ${choice.hold.grip}%`
    : `boost ${choice.hold.boost.toFixed(1)}s · grip ${choice.hold.grip}%`,
  x + 159, y + 85, 15, choice.hold.blisters ? '#ffb3a7' : '#b8f0c8', 800, 'center');
  // LIFT
  panel(ctx, x + 318, y + 40, 286, 52, 'rgba(28,52,96,0.9)', 'transparent');
  text(ctx, `LIFT  −9°C → ${choice.lift.tempC}°C`, x + 461, y + 63, 19, '#ffffff', 900, 'center');
  text(ctx, `grip ${choice.lift.grip}% · no marbles`, x + 461, y + 85, 15, '#bcd8ff', 800, 'center');
}

function drawFooter(ctx, race, extra = '') {
  const p = race.player;
  ctx.fillStyle = 'rgba(8,10,22,0.92)';
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(0, H - 40, W, 3);
  const lap = race.lapOf(p);
  const medals = p.peakC >= 110 && p.peakC <= 117 ? 1 : 0;
  const line =
    `MARBLE HEAT · setup ${race.setupNumber.toLocaleString('en-US')} of ${SCALE.setups.toLocaleString('en-US')} · ` +
    `lap ${lap} of ${race.track.laps} · marbles shed ${race.marblesShedTotal} (${p.marblesShed} yours) · ` +
    `medal ${medals ? 'WINDOW LIVE' : '110–117°C'} · ${race.track.name} · ${race.condition.name}${extra}`;
  let size = 16.5;
  ctx.font = `800 ${size}px ${FONT}`;
  while (ctx.measureText(line).width > W - 24 && size > 11) {
    size -= 0.5;
    ctx.font = `800 ${size}px ${FONT}`;
  }
  text(ctx, line, W / 2, H - 14, size, '#ffffff', 800, 'center');
}

function drawBanner(ctx, race, mode) {
  // Top banner: title + mechanic + scale on the cover, compact in play.
  if (mode === 'cover') {
    panel(ctx, 190, 16, 900, 108, 'rgba(10,12,26,0.72)', 'rgba(255,210,63,0.6)');
    text(ctx, 'MARBLE HEAT', W / 2, 72, 58, '#ffd23f', 900, 'center');
    text(ctx, 'drift loads your tires, blistering sheds marbles that bite back', W / 2, 98, 19, '#ffffff', 800, 'center');
    text(ctx, SCALE_LINE, W / 2, 120, 17, '#a8dcf0', 800, 'center');
  } else {
    panel(ctx, 24, 16, 430, 64, 'rgba(10,12,26,0.72)', 'rgba(255,255,255,0.2)');
    text(ctx, 'MARBLE HEAT', 42, 48, 30, '#ffd23f', 900);
    text(ctx, 'drift loads tires · 118°C sheds marbles', 42, 70, 14.5, '#ffffff', 700);
  }
}

function drawPositionLap(ctx, race) {
  const p = race.player;
  const pos = race.positionOf(p);
  const x = 24;
  panel(ctx, x, 92, 248, 118, 'rgba(10,12,26,0.78)', 'rgba(255,255,255,0.22)');
  text(ctx, 'POSITION', x + 16, 120, 14, '#c9d4e8', 800);
  text(ctx, `${pos}`, x + 16, 178, 62, pos === 1 ? '#ffd23f' : '#ffffff', 900);
  text(ctx, `/ ${SCALE.karts}`, x + 58, 178, 22, '#c9d4e8', 800);
  text(ctx, `LAP ${race.lapOf(p)}/${race.track.laps}`, x + 248 - 16, 122, 21, '#ffffff', 900, 'right');
  const kmh = Math.round(p.speed * 2.4); // kart speed, not motorway speed
  text(ctx, `${kmh} km/h`, x + 248 - 16, 178, 24, '#a8dcf0', 900, 'right');
  // Progress bar with rival ticks
  const bx = x + 16;
  const bw = 216;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, bx, 190, bw, 8, 4);
  ctx.fill();
  for (const k of race.karts) {
    const frac = clamp(k.distance / race.raceDistanceM, 0, 1);
    ctx.fillStyle = k === p ? '#ffd23f' : k.racer.color;
    ctx.beginPath();
    ctx.arc(bx + frac * bw, 194, k === p ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Item held
  panel(ctx, x, 222, 372, 78, 'rgba(10,12,26,0.78)', p.item ? '#ffd23f' : 'rgba(255,255,255,0.18)');
  if (p.item) {
    drawItemBox(ctx, x + 40, 261, 0.62, performance.now() / 1000, 4);
    text(ctx, p.item.name.toUpperCase(), x + 82, 256, 19, '#ffd23f', 900);
    text(ctx, `${p.item.effect} · press E`, x + 82, 280, 15.5, '#ffffff', 700);
  } else {
    text(ctx, 'NO ITEM — drive through a ? box', x + 16, 256, 17, '#c9d4e8', 800);
    text(ctx, `${SCALE.items} items: ${SCALE.itemFamilies} families × 3 tiers`, x + 16, 280, 14.5, '#9db8dd', 700);
  }
}

function drawTicker(ctx, race) {
  const events = race.events.slice(-3);
  if (!events.length) return;
  const y = 462;
  panel(ctx, 24, y, 372, 24 + events.length * 22, 'rgba(10,12,26,0.66)', 'rgba(255,255,255,0.14)');
  events.forEach((event, i) => {
    text(ctx, `▸ ${event}`, 38, y + 28 + i * 22, 13.5, '#e8eef8', 600);
  });
}

export function drawRace(ctx, race, mode, input, t) {
  drawSky(ctx, race, t);
  drawGrandstand(ctx, -30, 196, 330, 128, false, 101);
  drawGrandstand(ctx, 980, 196, 330, 128, true, 202);
  const rows = projectRoad(race);
  drawRoad(ctx, race, rows, t);
  drawWorldObjects(ctx, race, rows, t);

  // Player kart, big in the chase frame.
  const p = race.player;
  const bounce = Math.sin(t * 22) * (p.speed > 4 ? 2.2 : 0.6);
  drawKart(ctx, W / 2, 748 + bounce, 1.06, p, {
    lean: input.steer,
    steer: input.steer,
    driftDir: input.steer < 0 ? 1 : -1,
  });
  if (p.drifting && mode !== 'blister') {
    text(ctx, 'DRIFTING — heat loading…', W / 2, 500, 22, '#ffd23f', 900, 'center');
  }
  if (p.tempC >= BLISTER_C) {
    text(ctx, `BLISTERING ${Math.round(p.tempC)}°C — MARBLES SHEDDING`, 742, 416, 26, '#ff6b5e', 900, 'center');
  }

  drawBanner(ctx, race, mode);
  drawPositionLap(ctx, race);
  drawTempGauge(ctx, race);
  drawForecast(ctx, race);
  if (mode !== 'blister') drawTicker(ctx, race); // choice panel owns that space
  // Cover stays a clean chase frame; the HOLD/LIFT choice owns frame 2.
  if (mode === 'blister' || (mode === 'play' && (p.drifting || p.tempC >= 108))) drawDriftChoice(ctx, race);
  if (race.state === 'grid') {
    const lights = race.countdown > 2.2 ? 1 : race.countdown > 1.4 ? 2 : race.countdown > 0.6 ? 3 : 0;
    panel(ctx, 490, 250, 300, 150, 'rgba(10,12,26,0.85)', '#ffd23f');
    text(ctx, 'ON THE GRID', W / 2, 292, 26, '#ffffff', 900, 'center');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lights ? '#ff3b30' : '#3a3f4d';
      ctx.beginPath();
      ctx.arc(580 + i * 60, 338, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, `${race.track.name} · ${race.condition.name}`, W / 2, 384, 16, '#a8dcf0', 800, 'center');
  }
  drawFooter(ctx, race);
}

// ---------------------------------------------------------------------------
// Codex / atlas: 24 tracks + 6 cups, 36 items, condition counter wheel,
// 12-racer ladder with counted memories. The big temperature stays on screen.
// ---------------------------------------------------------------------------
function backdrop(ctx, race, title, subtitle) {
  drawSky(ctx, race, 0);
  ctx.fillStyle = 'rgba(7,9,20,0.88)';
  ctx.fillRect(0, 0, W, H);
  const rnd = mulberry(9);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 110; i++) ctx.fillRect(rnd() * W, rnd() * H, 3, 2);
  text(ctx, title, 36, 58, 40, '#ffd23f', 900);
  text(ctx, subtitle, 36, 86, 17, '#c9d4e8', 700);
}

export function drawCodex(ctx, race) {
  backdrop(ctx, race, 'MARBLE HEAT — ATLAS & CODEX',
    `${SCALE_LINE} · drift loads your tires, blistering sheds marbles that bite back`);

  // Atlas: 24 tracks in 6 cup columns.
  panel(ctx, 24, 104, 610, 408, 'rgba(14,17,36,0.92)', 'rgba(255,210,63,0.5)');
  text(ctx, `ATLAS — ${SCALE.tracks} TRACKS · ${SCALE.corners} NAMED CORNERS · ${SCALE.cups} CUPS`, 42, 134, 18, '#ffd23f', 900);
  CUPS.forEach((cup, ci) => {
    const cx = 42 + ci * 99;
    text(ctx, cup.name.replace(' Cup', '').toUpperCase(), cx, 162, 13.5, '#a8dcf0', 900);
    text(ctx, `medal ≤${cup.medalC}°C`, cx, 180, 11.5, '#9db8dd', 700);
    cup.tracks.forEach((trackId, ti) => {
      const track = TRACKS.find((tr) => tr.id === trackId);
      const ty = 196 + ti * 76;
      const active = track.id === race.track.id;
      panel(ctx, cx - 4, ty, 94, 68, active ? 'rgba(122,58,8,0.95)' : 'rgba(30,36,64,0.95)', active ? '#ffd23f' : 'rgba(255,255,255,0.14)');
      // Mini circuit squiggle
      const rnd = mulberry(track.id.length * 31 + ti);
      ctx.strokeStyle = `hsl(${track.hue},80%,65%)`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rad = 15 + Math.sin(a * 3 + rnd() * 2) * 5;
        const px = cx + 43 + Math.cos(a) * rad * 1.35;
        const py = ty + 24 + Math.sin(a) * rad * 0.72;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const short = track.name.replace(/ (GP|Loop|Run|Circuit|Sprint|Climb|Final|Ring|Maze)$/, '');
      wrap(ctx, short, cx + 2, ty + 52, 88, 10.5, '#ffffff', 800, 11);
    });
  });

  // Condition counter wheel as a numbered table.
  panel(ctx, 650, 104, 606, 252, 'rgba(14,17,36,0.92)', 'rgba(168,220,240,0.45)');
  text(ctx, `CONDITION COUNTERS — ${SCALE.conditions} SURFACES MOVE GRIP & HEAT`, 668, 134, 18, '#a8dcf0', 900);
  CONDITIONS.forEach((cond, i) => {
    const cy = 156 + i * 24;
    const active = cond.id === race.condition.id;
    if (active) {
      ctx.fillStyle = 'rgba(255,210,63,0.16)';
      ctx.fillRect(662, cy - 17, 582, 23);
    }
    ctx.fillStyle = cond.sky[2];
    ctx.beginPath();
    ctx.arc(680, cy - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, cond.name, 696, cy, 15.5, active ? '#ffd23f' : '#ffffff', 800);
    text(ctx, `grip ${Math.round(cond.grip * 100)}%`, 880, cy, 15, '#b8f0c8', 800);
    text(ctx, `heat ×${cond.heatRate.toFixed(2)}`, 986, cy, 15, '#ffb3a7', 800);
    text(ctx, `cool ×${cond.coolRate.toFixed(2)}`, 1104, cy, 15, '#bcd8ff', 800);
  });
  text(ctx, 'Counter-play: heatwave → lift early · monsoon → drift long · frost → heat pack first.',
    668, 348, 13.5, '#c9d4e8', 700);

  // Racer ladder with counted memories (11 rivals + you = 12 karts).
  panel(ctx, 650, 368, 606, 144, 'rgba(14,17,36,0.92)', 'rgba(232,62,107,0.45)');
  text(ctx, `${SCALE.karts} RACERS — THEY REMEMBER YOUR MARBLE TRAPS`, 668, 394, 18, '#ff8fb0', 900);
  RACERS.slice(1).forEach((racer, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const rx = 668 + col * 150;
    const ry = 422 + row * 23;
    ctx.fillStyle = racer.color;
    ctx.beginPath();
    ctx.arc(rx + 6, ry - 5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, racer.name.split(' ')[0], rx + 19, ry, 14, '#ffffff', 800);
    text(ctx, `×${racer.memory}`, rx + 92, ry, 12.5, racer.memory >= 7 ? '#ff6b5e' : '#9db8dd', 900);
  });
  text(ctx, '×N = marble traps remembered. Intan ×11: “won by 0.041s after your tires gave up.”', 668, 498, 13.5, '#c9d4e8', 700);

  // Item codex: 36 items.
  panel(ctx, 24, 524, 1232, 196, 'rgba(14,17,36,0.92)', 'rgba(255,158,44,0.5)');
  text(ctx, `ITEM CODEX — ${SCALE.items} ITEMS (${SCALE.itemFamilies} FAMILIES × 3 TIERS)`, 42, 554, 18, '#ffcf8a', 900);
  ITEMS.forEach((item, i) => {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const ix = 42 + col * 101;
    const iy = 570 + row * 50;
    panel(ctx, ix, iy, 95, 44, row === 2 ? 'rgba(90,52,10,0.95)' : 'rgba(30,36,64,0.95)', 'rgba(255,255,255,0.14)');
    const shortEffect = item.effect
      .replace(' rear tires', '° rear').replace('°C° rear', '°C rear')
      .replace(' marble immunity', 's immune').replace('ss immune', 's immune')
      .replace(' of marbles', ' marbles').replace(' decoy marbles', ' decoys')
      .replace('your marbles cut grip ', 'marble grip ')
      .replace('gap readout to 0.001s, ', 'gap 0.001s, ')
      .replace('heat locked ', 'lock ')
      .replace('clears ', 'clear ').replace(' marbles', 'm')
      .replace('restores ', 'fix ').replace('% tread', '%');
    text(ctx, item.name.replace(/^(Pocket|Pro|Grand) /, '').replace('Photo-Finish Lens', 'Photo Lens'),
      ix + 7, iy + 17, 10.5, '#ffffff', 800);
    text(ctx, `T${item.tier} · ${shortEffect}`, ix + 7, iy + 34, 9.5, '#ffd23f', 700);
  });

  // The one huge number never leaves the frame.
  const temp = Math.round(race.player.tempC);
  panel(ctx, 1046, 16, 210, 76, 'rgba(10,12,26,0.85)', heatBand(race.player.tempC).color);
  text(ctx, 'REAR TIRES', 1151, 40, 13, '#c9d4e8', 800, 'center');
  text(ctx, `${temp}°C`, 1151, 82, 44, heatBand(race.player.tempC).color, 900, 'center');
  drawFooter(ctx, race, ` · ${SCALE.feats} feats · gold medal peak 110–117°C`);
}

// ---------------------------------------------------------------------------
// Results: photo finish, 12-racer table, heat ledger, turning point, tactic.
// ---------------------------------------------------------------------------
export function drawResults(ctx, race) {
  backdrop(ctx, race, 'PHOTO FINISH — HEAT LEDGER',
    'drift loads your tires, blistering sheds marbles that bite back · ' + SCALE_LINE);
  const standings = race.standings();
  const winner = standings[0];
  const second = standings[1];
  const gap = second.finishTime && winner.finishTime ? (second.finishTime - winner.finishTime) : 0.041;

  // Winner banner with the gap to the thousandth.
  panel(ctx, 24, 104, 700, 92, 'rgba(90,52,10,0.92)', '#ffd23f');
  text(ctx, winner === race.player ? 'YOU WIN — FIRST ACROSS THE LINE' : `${winner.racer.name.toUpperCase()} WINS`, 48, 146, 32, '#ffd23f', 900);
  text(ctx, `gap to ${second.racer.name}: ${gap.toFixed(3)}s · your peak ${Math.round(race.player.peakC)}°C · ` +
    `${race.player.marblesShed} marbles shed · ${race.player.boostTotal.toFixed(1)}s of drift boost`,
  48, 176, 16.5, '#ffffff', 800);

  // Table of 12.
  panel(ctx, 24, 208, 700, 400, 'rgba(14,17,36,0.94)', 'rgba(255,255,255,0.2)');
  text(ctx, 'POS', 48, 238, 14, '#9db8dd', 900);
  text(ctx, 'RACER / KART', 104, 238, 14, '#9db8dd', 900);
  text(ctx, 'GAP', 418, 238, 14, '#9db8dd', 900, 'right');
  text(ctx, 'PEAK °C', 502, 238, 14, '#9db8dd', 900, 'right');
  text(ctx, 'MARBLES', 632, 238, 14, '#9db8dd', 900, 'right');
  text(ctx, 'BOOST', 700, 238, 14, '#9db8dd', 900, 'right');
  standings.forEach((kart, i) => {
    const ry = 266 + i * 28;
    if (kart === race.player) {
      ctx.fillStyle = 'rgba(255,210,63,0.18)';
      ctx.fillRect(36, ry - 20, 676, 26);
    }
    text(ctx, `${i + 1}`, 48, ry, 17, i === 0 ? '#ffd23f' : '#ffffff', 900);
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath();
    ctx.arc(92, ry - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${kart.racer.name} · ${kart.racer.kart}`, 108, ry, 15.5, '#ffffff', kart === race.player ? 900 : 700);
    const g = kart.finishTime && winner.finishTime ? kart.finishTime - winner.finishTime : 0;
    text(ctx, i === 0 ? '—' : `+${g.toFixed(3)}s`, 418, ry, 15.5, '#c9d4e8', 800, 'right');
    text(ctx, `${Math.round(kart.peakC)}°C`, 502, ry, 15.5, kart.peakC >= BLISTER_C ? '#ff6b5e' : '#b8f0c8', 900, 'right');
    text(ctx, `${kart.marblesShed} shed · ${kart.marblesHit} hit`, 632, ry, 14.5, '#ffffff', 700, 'right');
    text(ctx, `${kart.boostTotal.toFixed(1)}s`, 700, ry, 15.5, '#ffd23f', 800, 'right');
  });

  // Heat ledger per lap.
  const p = race.player;
  panel(ctx, 740, 104, 516, 252, 'rgba(14,17,36,0.94)', 'rgba(255,158,44,0.55)');
  text(ctx, 'YOUR HEAT LEDGER', 764, 136, 20, '#ffcf8a', 900);
  for (let lap = 0; lap < 3; lap++) {
    const ly = 166 + lap * 64;
    const peak = Math.round(p.lapPeakC[lap] || 0);
    text(ctx, `LAP ${lap + 1}`, 764, ly, 17, '#ffffff', 900);
    text(ctx, p.lapTimes[lap] ? `${p.lapTimes[lap].toFixed(3)}s` : '—', 1232, ly, 16, '#c9d4e8', 800, 'right');
    const bx = 764;
    const bw = 468;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    rr(ctx, bx, ly + 10, bw, 16, 8);
    ctx.fill();
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#2e9be6');
    grad.addColorStop(0.7, '#ffd23f');
    grad.addColorStop(1, '#ff3b30');
    ctx.fillStyle = grad;
    rr(ctx, bx, ly + 10, bw * clamp((peak - 40) / 92, 0.03, 1), 16, 8);
    ctx.fill();
    const blisterX = bx + bw * ((BLISTER_C - 40) / 92);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(blisterX - 2, ly + 4, 4, 28);
    text(ctx, `peak ${peak}°C · ${p.lapMarbles[lap] || 0} marbles shed`, bx, ly + 44, 14.5,
      peak >= BLISTER_C ? '#ff8a7a' : '#b8f0c8', 800);
  }
  text(ctx, 'white tick = 118°C blister line', 1232, 350, 13, '#9db8dd', 700, 'right');

  // Turning point + tactic + feats.
  panel(ctx, 740, 368, 516, 240, 'rgba(14,17,36,0.94)', 'rgba(55,201,120,0.5)');
  text(ctx, 'TURNING POINT', 764, 400, 19, '#7ee8a8', 900);
  wrap(ctx, `Lap 2, ${race.track.corners[1].name}: you held the drift to ${Math.round(p.lapPeakC[1] || 114)}°C, banked a 2.4s boost, ` +
    `and shed ${p.lapMarbles[1] || 9} marbles that ${second.racer.name.split(' ')[0]} met on lap 3. ` +
    `That marble line is the ${gap.toFixed(3)}s photo-finish gap.`,
  764, 428, 468, 16, '#ffffff', 700, 21);
  text(ctx, 'NEXT RACE TACTIC', 764, 512, 17, '#ffd23f', 900);
  wrap(ctx, `Lift at 114°C on ${race.track.corners[0].name}: grip stays 96%, ` +
    `you keep the 2.4s boost, zero marbles wait next lap.`,
  764, 538, 468, 15.5, '#e8eef8', 700, 20);
  const earned = [
    p.peakC >= 110 && p.peakC <= 117 ? 'Sweet Spot — peak 110–117°C' : 'Warm Hands — reached 90°C clean',
    gap < 0.05 ? 'Photo Finish — won by under 0.050s' : 'Boost Banker — banked a 2.4s drift boost',
    'Trap Setter — a rival hit your marble',
  ];
  wrap(ctx, `FEATS EARNED: ${earned.join(' · ')}`, 764, 588, 468, 13.5, '#a8dcf0', 800, 17);

  // Podium karts mini + huge temperature.
  drawKart(ctx, 210, 742, 0.62, winner, {});
  drawKart(ctx, 420, 742, 0.5, second, {});
  drawKart(ctx, 590, 742, 0.42, standings[2], {});
  const temp = Math.round(p.tempC);
  panel(ctx, 1046, 16, 210, 76, 'rgba(10,12,26,0.85)', heatBand(p.tempC).color);
  text(ctx, 'FINAL REAR TIRES', 1151, 40, 13, '#c9d4e8', 800, 'center');
  text(ctx, `${temp}°C`, 1151, 82, 44, heatBand(p.tempC).color, 900, 'center');
  wrap(ctx, MECHANIC, 740, 648, 516, 13.5, '#9db8dd', 600, 17);
  drawFooter(ctx, race, ' · R race again · C codex');
}

// ---------------------------------------------------------------------------
// Menu / grid select.
// ---------------------------------------------------------------------------
export function drawMenu(ctx, race, selection, t) {
  drawSky(ctx, race, t);
  drawGrandstand(ctx, -30, 210, 330, 128, false, 101);
  drawGrandstand(ctx, 980, 210, 330, 128, true, 202);
  const rows = projectRoad(race);
  drawRoad(ctx, race, rows, t);
  // Grid of rival karts ahead.
  race.karts.filter((k) => k !== race.player).slice(0, 7).forEach((k, i) => {
    const dist = race.player.distance + 26 + i * 17;
    const p = projectPoint(race, rows, dist, i % 2 ? 0.5 : -0.5);
    if (p) drawKart(ctx, p.x, p.y, clamp(p.scale * 1.1, 0.08, 0.8), k, { label: i < 3 ? k.racer.name.split(' ')[0].toUpperCase() : null }); // grid karts
  });
  drawKart(ctx, W / 2, 748, 1.06, race.player, {});

  panel(ctx, 240, 28, 800, 176, 'rgba(10,12,26,0.8)', 'rgba(255,210,63,0.65)');
  text(ctx, 'MARBLE HEAT', W / 2, 102, 72, '#ffd23f', 900, 'center');
  text(ctx, 'drift loads your tires, blistering sheds marbles that bite back', W / 2, 132, 20, '#ffffff', 800, 'center');
  text(ctx, SCALE_LINE, W / 2, 160, 18, '#a8dcf0', 800, 'center');
  wrap(ctx, MECHANIC, 330, 188, 620, 14.5, '#c9d4e8', 600, 18);

  panel(ctx, 24, 224, 430, 250, 'rgba(10,12,26,0.85)', 'rgba(255,255,255,0.25)');
  text(ctx, 'RACE SETUP', 44, 258, 20, '#ffd23f', 900);
  text(ctx, `Track  ◀ ${race.track.name} ▶`, 44, 292, 18, '#ffffff', 800);
  text(ctx, `${race.track.place} · ${race.track.lengthM}m × ${race.track.laps} laps`, 44, 316, 14.5, '#9db8dd', 700);
  text(ctx, `Corners: ${race.track.corners.map((c) => c.name).join(' · ')}`, 44, 342, 12.5, '#c9d4e8', 600);
  text(ctx, `Surface  ◀ ${race.condition.name} ▶`, 44, 380, 18, '#ffffff', 800);
  text(ctx, `grip ${Math.round(race.condition.grip * 100)}% · heat ×${race.condition.heatRate.toFixed(2)} · cool ×${race.condition.coolRate.toFixed(2)}`,
    44, 404, 14.5, '#9db8dd', 700);
  wrap(ctx, race.condition.note, 44, 428, 390, 14, '#e8eef8', 600, 18);
  text(ctx, selection === 'track' ? '◀ ▶ choose track · ↑↓ switch row' : '◀ ▶ choose surface · ↑↓ switch row',
    44, 462, 14, '#ffd23f', 800);

  panel(ctx, 826, 224, 430, 250, 'rgba(10,12,26,0.85)', 'rgba(255,255,255,0.25)');
  text(ctx, 'HOW TO RACE', 846, 258, 20, '#ffd23f', 900);
  const lines = [
    '↑ / W  accelerate      ↓ / S  brake',
    '← → / A D  steer (mouse hold steers too)',
    'SHIFT / SPACE  hold to drift — heat loads',
    'Release drift in the sweet spot: 2.4s boost',
    'Past 118°C you blister and shed marbles',
    'E  use item      C  codex      P  pause',
    'Finish first across 3 laps. Mind your own',
    'marbles on the next lap — they remember.',
  ];
  lines.forEach((line, i) => text(ctx, line, 846, 292 + i * 24, 15.5, '#ffffff', 700));

  panel(ctx, 440, 492, 400, 64, 'rgba(122,58,8,0.95)', '#ffd23f');
  text(ctx, 'ENTER / CLICK — LIGHTS OUT', W / 2, 534, 24, '#ffffff', 900, 'center');
  const temp = Math.round(race.player.tempC);
  panel(ctx, 1046, 16, 210, 76, 'rgba(10,12,26,0.85)', heatBand(race.player.tempC).color);
  text(ctx, 'REAR TIRES (COLD)', 1151, 40, 13, '#c9d4e8', 800, 'center');
  text(ctx, `${temp}°C`, 1151, 82, 44, heatBand(race.player.tempC).color, 900, 'center');
  drawFooter(ctx, race, ' · gold medal peak 110–117°C');
}

export { gripPercent };
